import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const defaultKeyFromMap = (variableName: string): string | undefined => {
      const raw = Deno.env.get(variableName);
      if (!raw) return undefined;
      try {
        const keys = JSON.parse(raw);
        return typeof keys?.default === "string" ? keys.default : undefined;
      } catch {
        return undefined;
      }
    };
    const secretKey = Deno.env.get("SUPABASE_SECRET_KEY")
      ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
      ?? defaultKeyFromMap("SUPABASE_SECRET_KEYS");
    const publicKey = Deno.env.get("SUPABASE_PUBLISHABLE_KEY")
      ?? Deno.env.get("SUPABASE_ANON_KEY")
      ?? defaultKeyFromMap("SUPABASE_PUBLISHABLE_KEYS");

    if (!supabaseUrl || !secretKey || !publicKey) {
      console.error("Required Supabase function environment variables are missing.");
      return jsonResponse({ error: "Login service is not configured." }, 500);
    }

    const body = await request.json().catch(() => null);
    const username = typeof body?.username === "string" ? body.username.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!/^[a-zA-Z0-9_]{3,32}$/.test(username) || password.length < 1 || password.length > 128) {
      return jsonResponse({ error: "Invalid username or password." }, 401);
    }

    // This privileged client is used only inside the Edge Function. Its secret key
    // is never sent to the browser or included in the website ZIP.
    const admin = createClient(supabaseUrl, secretKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const authClient = createClient(supabaseUrl, publicKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Match the exact username stored in profiles; do not return its email to the caller.
    const { data: profile, error: profileError } = await admin
      .from("profiles")
      .select("id")
      .eq("username", username)
      .maybeSingle();

    if (profileError) {
      console.error("Username lookup failed:", profileError.message);
      return jsonResponse({ error: "Unable to sign in right now." }, 500);
    }
    if (!profile?.id) {
      return jsonResponse({ error: "Invalid username or password." }, 401);
    }

    const { data: userResult, error: userError } = await admin.auth.admin.getUserById(profile.id);
    const email = userResult?.user?.email;
    if (userError || !email) {
      console.error("Auth account lookup failed:", userError?.message ?? "No email on account.");
      return jsonResponse({ error: "Invalid username or password." }, 401);
    }

    // Supabase Auth verifies the real password and applies its normal auth protections.
    const { data: signInResult, error: signInError } = await authClient.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError || !signInResult.session) {
      return jsonResponse({ error: "Invalid username or password." }, 401);
    }

    // Only the session tokens needed by the browser are returned. The email is not.
    return jsonResponse({
      access_token: signInResult.session.access_token,
      refresh_token: signInResult.session.refresh_token,
    });
  } catch (error) {
    console.error("Username login function error:", error);
    return jsonResponse({ error: "Unable to sign in right now." }, 500);
  }
});
