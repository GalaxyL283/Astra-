import { createClient } from "npm:@supabase/supabase-js@2";
import { APPROVED_LESSONS } from "./approved-sources.ts";

const BASE_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "Vary": "Origin",
};

function defaultKeyFromMap(variableName: string): string | undefined {
  const raw = Deno.env.get(variableName);
  if (!raw) return undefined;
  try {
    const keys = JSON.parse(raw);
    return typeof keys?.default === "string" ? keys.default : undefined;
  } catch {
    return undefined;
  }
}

function allowedOrigins(): Set<string> {
  const configured = Deno.env.get("ASTRA_ALLOWED_ORIGINS")
    ?? "https://galaxyl283.github.io";
  return new Set(configured.split(",").map((value) => value.trim()).filter(Boolean));
}

function corsFor(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return { allowed: true, headers: BASE_HEADERS };
  if (!allowedOrigins().has(origin)) return { allowed: false, headers: BASE_HEADERS };
  return {
    allowed: true,
    headers: {
      ...BASE_HEADERS,
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-api-version",
    },
  };
}

function jsonResponse(body: Record<string, unknown>, status: number, headers: HeadersInit) {
  return new Response(JSON.stringify(body), { status, headers });
}

const narrativeSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    title: { type: "string" },
    opening: { type: "string" },
    explanation: { type: "string" },
    diagramConnection: { type: "string" },
    stages: {
      type: "array",
      minItems: 4,
      maxItems: 6,
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          label: { type: "string" },
          narration: { type: "string" },
        },
        required: ["label", "narration"],
      },
    },
    workedExample: {
      type: "object",
      additionalProperties: false,
      properties: {
        title: { type: "string" },
        question: { type: "string" },
        working: { type: "array", minItems: 2, maxItems: 5, items: { type: "string" } },
        answer: { type: "string" },
      },
      required: ["title", "question", "working", "answer"],
    },
    misconception: {
      type: "object",
      additionalProperties: false,
      properties: {
        incorrectIdea: { type: "string" },
        correction: { type: "string" },
      },
      required: ["incorrectIdea", "correction"],
    },
    keyIdeas: { type: "array", minItems: 3, maxItems: 5, items: { type: "string" } },
    practiceQuestions: { type: "array", minItems: 3, maxItems: 3, items: { type: "string" } },
  },
  required: [
    "title", "opening", "explanation", "diagramConnection", "stages",
    "workedExample", "misconception", "keyIdeas", "practiceQuestions",
  ],
};

function outputText(response: any): string | null {
  if (typeof response?.output_text === "string" && response.output_text.trim()) {
    return response.output_text;
  }
  for (const item of response?.output ?? []) {
    for (const part of item?.content ?? []) {
      if (part?.type === "output_text" && typeof part.text === "string") return part.text;
    }
  }
  return null;
}

function hasNarrativeShape(value: any): boolean {
  return !!value
    && typeof value.title === "string"
    && typeof value.opening === "string"
    && typeof value.explanation === "string"
    && typeof value.diagramConnection === "string"
    && Array.isArray(value.stages) && value.stages.length >= 4 && value.stages.length <= 6
    && value.stages.every((step: any) => typeof step?.label === "string" && typeof step?.narration === "string")
    && typeof value.workedExample?.title === "string"
    && typeof value.workedExample?.question === "string"
    && Array.isArray(value.workedExample?.working)
    && typeof value.workedExample?.answer === "string"
    && typeof value.misconception?.incorrectIdea === "string"
    && typeof value.misconception?.correction === "string"
    && Array.isArray(value.keyIdeas) && value.keyIdeas.length >= 3 && value.keyIdeas.length <= 5
    && Array.isArray(value.practiceQuestions) && value.practiceQuestions.length === 3;
}

Deno.serve(async (request: Request) => {
  const cors = corsFor(request);
  if (!cors.allowed) {
    return jsonResponse({ error: "This website origin is not allowed to call the learning service." }, 403, BASE_HEADERS);
  }
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: cors.headers });
  }
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405, cors.headers);
  }

  const requestId = crypto.randomUUID();

  try {
    const contentLength = Number(request.headers.get("content-length") || 0);
    if (contentLength > 4096) {
      return jsonResponse({ error: "The request is too large." }, 413, cors.headers);
    }

    const authorization = request.headers.get("authorization") || "";
    const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
    const accessToken = tokenMatch?.[1];
    if (!accessToken) {
      return jsonResponse({ error: "A signed-in ASTRA account is required." }, 401, cors.headers);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const publishableKey = Deno.env.get("SUPABASE_PUBLISHABLE_KEY")
      ?? Deno.env.get("SUPABASE_ANON_KEY")
      ?? defaultKeyFromMap("SUPABASE_PUBLISHABLE_KEYS");
    const secretKey = Deno.env.get("SUPABASE_SECRET_KEY")
      ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
      ?? defaultKeyFromMap("SUPABASE_SECRET_KEYS");

    if (!supabaseUrl || !publishableKey || !secretKey) {
      return jsonResponse({ error: "The ASTRA learning service is not fully configured." }, 503, cors.headers);
    }

    const userClient = createClient(supabaseUrl, publishableKey, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
      global: { headers: { Authorization: "Bearer " + accessToken } },
    });
    const { data: userResult, error: userError } = await userClient.auth.getUser(accessToken);
    if (userError || !userResult?.user) {
      return jsonResponse({ error: "Your ASTRA session is invalid or has expired. Sign in again." }, 401, cors.headers);
    }

    const rawBody = await request.text();
    if (rawBody.length > 4096) {
      return jsonResponse({ error: "The request is too large." }, 413, cors.headers);
    }

    let body: any;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return jsonResponse({ error: "The request body must be valid JSON." }, 400, cors.headers);
    }

    const topicId = typeof body?.topicId === "string" ? body.topicId : "";
    const sectionId = typeof body?.sectionId === "string" ? body.sectionId : "";
    const difficulty = ["foundation", "standard", "advanced"].includes(body?.difficulty)
      ? body.difficulty
      : "standard";

    const lesson = APPROVED_LESSONS[topicId as keyof typeof APPROVED_LESSONS];
    const section = lesson?.sections?.[sectionId as keyof typeof lesson.sections];
    if (!lesson || !section) {
      return jsonResponse({ error: "That lesson is not yet available for AI adaptation." }, 404, cors.headers);
    }

    const { data: profile, error: profileError } = await userClient
      .from("profiles")
      .select("class_name, role")
      .eq("id", userResult.user.id)
      .maybeSingle();

    if (profileError || !profile) {
      return jsonResponse({ error: "ASTRA could not verify your learning profile." }, 403, cors.headers);
    }

    const role = String(profile.role || "").toLowerCase();
    const classMatch = String(profile.class_name || "").match(/^\s*(7|8|9|10|11|12)/);
    const requestedGrade = String(body?.grade || "");
    const grade = classMatch?.[1]
      ?? (["teacher", "admin"].includes(role) && ["7", "8", "9", "10", "11", "12"].includes(requestedGrade) ? requestedGrade : null);

    if (role === "student" && !grade) {
      return jsonResponse({ error: "Your class grade is not configured in your ASTRA profile." }, 403, cors.headers);
    }
    if (!["student", "teacher", "admin"].includes(role)) {
      return jsonResponse({ error: "This account does not have access to learning narratives." }, 403, cors.headers);
    }
    if (!grade || !lesson.gradeBands.includes(grade)) {
      return jsonResponse({ error: "This reviewed lesson is currently mapped to Grades 9 and 10." }, 400, cors.headers);
    }

    const apiKey = Deno.env.get("OPENAI_API_KEY");
    const model = Deno.env.get("OPENAI_MODEL") || "gpt-6.3-astra";
    if (!apiKey) {
      return jsonResponse({ error: "The AI provider key has not been configured on the secure server." }, 503, cors.headers);
    }

    const adminClient = createClient(supabaseUrl, secretKey, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    });
    const { data: quotaAllowed, error: quotaError } = await adminClient.rpc(
      "consume_astra_ai_narrative_quota",
      { p_user_id: userResult.user.id },
    );
    if (quotaError) {
      console.error("ASTRA narrative quota check failed:", requestId, quotaError.code || "database_error");
      return jsonResponse({ error: "AI usage controls are not configured. Apply MK_IV_AI_NARRATIVE_MIGRATION.sql first." }, 503, cors.headers);
    }
    if (quotaAllowed !== true) {
      return jsonResponse({ error: "You have reached the ASTRA learning-assistant limit. Please try again later." }, 429, cors.headers);
    }

    const systemPrompt = [
      "You are ASTRA NØVA, a careful, highly skilled school-level Physics teacher.",
      "Create an educational supplementary explanation for the selected grade and difficulty.",
      "Use only the supplied approved source material as the factual boundary.",
      "You may reorganise, clarify and create a simple illustrative example that follows directly from the supplied principles.",
      "Do not introduce advanced claims, invented citations, fabricated textbook references, or unsupported numerical facts.",
      "Preserve every scientific distinction and all directions, units and equations accurately.",
      "Use a mature, warm, precise teaching voice. Avoid robotic greetings, filler, excessive excitement and repeated conclusions.",
      "Explain the physical meaning before using an equation. Use readable spoken wording for symbols.",
      "For the diagram connection, describe how a simple labelled diagram should illustrate the supplied concept; do not claim the diagram has been rendered.",
      "Practice questions should test understanding and must not include their answers.",
      "Return only the JSON object required by the response schema.",
    ].join(" ");

    const userPrompt = JSON.stringify({
      grade,
      difficulty,
      subject: lesson.subject,
      topic: lesson.title,
      section: section.title,
      approvedSource: {
        sourceId: lesson.sourceId,
        status: lesson.sourceStatus,
        canonical: section.canonical,
        concepts: section.concepts,
        boundaries: section.boundaries,
        validatedExample: section.validatedExample ?? null,
      },
      difficultyGuidance: {
        foundation: "Use short sentences, define terms, use a concrete everyday analogy and explain one idea at a time.",
        standard: "Give a complete curriculum-level explanation, connect the diagram and include a clear worked example.",
        advanced: "Add deeper reasoning and a more demanding application, but stay within the approved source boundary and grade.",
      }[difficulty],
    });

    const modelResponse = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        store: false,
        input: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        text: {
          format: {
            type: "json_schema",
            name: "astra_lesson_narrative",
            strict: true,
            schema: narrativeSchema,
          },
        },
        max_output_tokens: 1800,
      }),
      signal: AbortSignal.timeout(25000),
    });

    if (!modelResponse.ok) {
      console.error("ASTRA narrative provider request failed:", requestId, modelResponse.status);
      return jsonResponse({ error: "The AI explanation could not be generated right now. Your curated lesson remains available." }, 502, cors.headers);
    }

    const providerResult = await modelResponse.json();
    if (providerResult?.status !== "completed") {
      return jsonResponse({ error: "The AI response was incomplete. Your curated lesson remains available." }, 502, cors.headers);
    }

    const parts = (providerResult.output || []).flatMap((item: any) => item?.content || []);
    if (parts.some((part: any) => part?.type === "refusal")) {
      return jsonResponse({ error: "The AI service declined that request. The curated lesson remains available." }, 422, cors.headers);
    }

    const rawText = outputText(providerResult);
    if (!rawText) {
      return jsonResponse({ error: "The AI service returned no lesson content." }, 502, cors.headers);
    }

    let narrative: any;
    try {
      narrative = JSON.parse(rawText);
    } catch {
      return jsonResponse({ error: "The AI response could not be validated. The curated lesson remains available." }, 502, cors.headers);
    }

    if (!hasNarrativeShape(narrative)) {
      return jsonResponse({ error: "The AI response did not pass ASTRA's lesson validation." }, 502, cors.headers);
    }

    return jsonResponse({
      narrative,
      metadata: {
        contentStatus: "ai_supplement_unreviewed",
        sourceId: lesson.sourceId,
        sourceStatus: lesson.sourceStatus,
        grade,
        difficulty,
        model,
        generatedAt: new Date().toISOString(),
        teacherReviewed: false,
      },
    }, 200, cors.headers);
  } catch (error) {
    const name = error instanceof Error ? error.name : "unknown_error";
    console.error("ASTRA narrative function failed:", requestId, name);
    return jsonResponse({ error: "The ASTRA learning service encountered an error. Your curated lesson remains available." }, 500, cors.headers);
  }
});
