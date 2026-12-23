/* Server-side approved source material for the ASTRA narrative pilot.
   Keep this as the source boundary; the browser supplies identifiers only.
   Content status means curated reference material, not teacher approval. */
export const APPROVED_LESSONS = {
  "newtons-laws": {
    sourceId: "astra-physics-newton-laws-reference-v1",
    title: "Newton’s three laws of motion",
    subject: "Physics",
    gradeBands: ["9", "10"],
    sourceStatus: "curated_reference",
    sections: {
      "first-law": {
        title: "First law — law of inertia",
        canonical: "An object remains at rest or continues in uniform straight-line motion unless acted on by a non-zero resultant external force.",
        concepts: [
          "Inertia is an object's tendency to resist a change in its state of motion.",
          "Mass is a measure of inertia: greater mass means greater resistance to acceleration.",
          "Zero resultant external force means velocity remains constant; the object may be at rest or moving.",
          "Balanced forces can act on an object while its resultant force is zero.",
          "A seat belt supplies force that changes a passenger's motion when a vehicle slows down."
        ],
        boundaries: [
          "Do not say that a force is required to maintain constant velocity.",
          "Do not confuse zero resultant force with no forces acting.",
          "Distinguish velocity from speed: velocity includes direction."
        ]
      },
      "second-law": {
        title: "Second law — force and acceleration",
        canonical: "The resultant external force equals the rate of change of momentum. For constant mass, F_net = m × a.",
        concepts: [
          "Acceleration is the rate of change of velocity.",
          "The acceleration is in the direction of the resultant external force.",
          "For a fixed mass, doubling the resultant force doubles the acceleration.",
          "For a fixed resultant force, doubling the mass halves the acceleration.",
          "SI units: force in newtons, mass in kilograms, acceleration in metres per second squared.",
          "One newton is the resultant force needed to give a one kilogram mass an acceleration of one metre per second squared."
        ],
        boundaries: [
          "Use resultant force, not a single applied force, when other forces act.",
          "Do not confuse force with velocity.",
          "For F = ma, state the constant-mass condition."
        ],
        validatedExample: {
          title: "A trolley with an opposing force",
          facts: [
            "A trolley has mass 2 kg.",
            "An 8 N push acts forwards.",
            "A 2 N resistive force acts backwards.",
            "The resultant force is 8 N − 2 N = 6 N forwards.",
            "Acceleration is 6 N ÷ 2 kg = 3 m s⁻² forwards."
          ],
          result: "3 m s⁻² forwards"
        }
      },
      "third-law": {
        title: "Third law — action and reaction",
        canonical: "If body A exerts a force on body B, body B simultaneously exerts a force of equal magnitude and opposite direction on body A.",
        concepts: [
          "The two forces are part of one interaction and act simultaneously.",
          "The forces act on different bodies.",
          "They do not cancel on the free-body diagram of one body because only one force of the pair acts on that body.",
          "Examples include walking, swimming and rocket propulsion."
        ],
        boundaries: [
          "Do not describe action and reaction as a sequence in which one happens first.",
          "Do not say the pair cancels on one object's free-body diagram.",
          "Identify the body on which each force acts."
        ]
      }
    }
  }
};
