/* ASTRA NØVA · Curated lesson narration
   This is reviewed, authored fallback content — not AI-generated or teacher-approved.
   The secure AI narrative endpoint can later return the same structured shape. */
(() => {
  'use strict';
  window.ASTRA_LESSON_NARRATIVES = {
    "Newton’s three laws of motion": {
      status: "curated",
      subject: "Physics",
      gradeBand: ["9", "10"],
      difficulty: "standard",
      sections: {
        "First law — law of inertia": {
          opening: "A moving object does not need a continuous push simply to keep moving. What it needs is a resultant force only when its velocity has to change. That distinction is the starting point of Newton’s first law.",
          foundation: "Newton’s first law describes what happens when the resultant external force on an object is zero. The object keeps its current state of motion: it remains at rest, or it continues with constant velocity in a straight line. Rest is simply the special case in which that constant velocity is zero.",
          stages: [
            { label: "Begin with a familiar observation", say: "Think about a passenger standing in a bus. When the bus suddenly moves forward, the passenger tends to remain in the state of rest they had a moment earlier, so they appear to move backwards relative to the bus. The body is not choosing to move backwards. Its motion is resisting a change." },
            { label: "Understand inertia", say: "That resistance to a change in velocity is called inertia. An object with more mass has more inertia, so it is harder to change its motion. Mass is therefore a measure of inertia, not a measure of how much space an object occupies." },
            { label: "State the law precisely", say: "If the vector sum of all external forces on an object is zero, its velocity remains constant. It can stay still, or it can keep travelling in a straight line at constant speed. The direction matters: changing direction is also changing velocity." },
            { label: "Connect it to a seat belt", say: "When a moving car brakes, the car slows down but a passenger’s body tends to continue moving forward. The seat belt supplies the external force that changes the passenger’s motion along with the car. This is why a seat belt is a safety device, not merely a comfort feature." },
            { label: "Read the force condition", say: "Zero resultant force does not mean that no forces are present. A book resting on a table has its weight acting downwards and the table’s normal force acting upwards. Those forces balance, so the book’s velocity stays at zero." },
            { label: "Correct the common misconception", say: "The common misconception is that a force is needed to keep an object moving. In an ideal situation with no resultant external force, motion continues without a push. A force is needed to change velocity; everyday objects slow down mainly because friction and air resistance act on them." }
          ],
          example: {
            title: "A book resting on a table",
            body: "A book has a weight of 12 newtons acting downwards. The table exerts an upward normal force of 12 newtons. The resultant vertical force is zero, so the book remains at rest."
          },
          misconception: {
            incorrect: "An object must have a forward force acting on it to keep moving at constant speed.",
            correction: "Constant velocity requires zero resultant force. A forward force is needed only when other forces, such as drag, must be balanced or when the object is accelerating."
          },
          takeaways: [
            "Inertia is resistance to a change in velocity.",
            "Mass measures an object's inertia.",
            "Zero resultant force means constant velocity, not necessarily zero velocity.",
            "Balanced forces can be present even when the resultant force is zero."
          ],
          practice: [
            "A hockey puck slides across very smooth ice. What would happen to its velocity if the resultant horizontal force were zero?",
            "A lamp rests on a desk. Name the two main vertical forces and explain why the lamp remains at rest.",
            "Why does a passenger move forward relative to a braking car?"
          ]
        },
        "Second law — force and acceleration": {
          opening: "A gentle push can make an empty shopping trolley accelerate noticeably. The same push has a smaller effect on a heavily loaded trolley. Newton’s second law explains this difference by connecting resultant force, mass and acceleration.",
          foundation: "Acceleration is the rate at which velocity changes. Newton’s second law states that the resultant force is proportional to the rate of change of momentum and acts in the direction of that change. For an object of constant mass, the relationship becomes F net equals mass multiplied by acceleration.",
          stages: [
            { label: "Compare two masses", say: "Imagine applying the same horizontal push to an empty trolley and a loaded trolley. The empty trolley changes its velocity more quickly. The loaded trolley has greater mass, so the same resultant force produces less acceleration." },
            { label: "Use the resultant force", say: "The equation uses the net or resultant force, not just one force selected from the diagram. Add forces as vectors. Forces in opposite directions subtract, and the direction of the resultant tells you the direction of acceleration." },
            { label: "Understand the relationship", say: "For a fixed mass, doubling the resultant force doubles the acceleration. For a fixed resultant force, doubling the mass halves the acceleration. Acceleration points in the direction of the resultant force." },
            { label: "Read the equation and units", say: "For constant mass, F net equals m a. Force is measured in newtons, mass in kilograms and acceleration in metres per second squared. One newton is the resultant force required to accelerate a one kilogram mass at one metre per second squared." },
            { label: "Work through a numerical example", say: "A two kilogram trolley experiences an eight newton push forwards and a two newton resistive force backwards. The resultant force is eight minus two, which is six newtons forwards. Acceleration equals resultant force divided by mass: six divided by two, giving three metres per second squared forwards." },
            { label: "Correct the common misconception", say: "A larger applied force does not automatically mean a larger acceleration if other forces also change. First find the resultant force, then divide by the mass. Also remember that force is not the same thing as velocity: an object can move quickly while its resultant force is zero." }
          ],
          example: {
            title: "A trolley with an opposing force",
            body: "Forward push = 8 N; resistive force = 2 N; mass = 2 kg. Resultant force = 8 − 2 = 6 N forwards. Acceleration = F net ÷ m = 6 ÷ 2 = 3 m s⁻² forwards."
          },
          misconception: {
            incorrect: "Use the applied push directly in F = ma, even when friction or another force acts.",
            correction: "F = ma uses the resultant external force. Combine all forces with their directions before calculating acceleration."
          },
          takeaways: [
            "Acceleration is caused by a non-zero resultant force.",
            "For constant mass, F net = ma.",
            "For the same mass, greater resultant force gives greater acceleration.",
            "For the same resultant force, greater mass gives smaller acceleration."
          ],
          practice: [
            "A 4 kg object experiences a resultant force of 12 N east. Find its acceleration and direction.",
            "A 5 kg box is pushed with 20 N east while friction acts with 5 N west. Find the resultant force and acceleration.",
            "Can an object have zero resultant force while moving at 15 m s⁻¹? Explain."
          ]
        },
        "Third law — action and reaction": {
          opening: "When you walk, your foot pushes backwards against the ground. Yet your body moves forwards. The explanation is not that the ground is passive: it pushes forwards on your foot at the same time.",
          foundation: "Newton’s third law describes forces created by an interaction between two bodies. If body A exerts a force on body B, body B exerts a force of equal magnitude in the opposite direction on body A. The two forces act simultaneously and on different bodies.",
          stages: [
            { label: "Identify an interaction", say: "Choose two interacting bodies, such as your foot and the ground. Your foot exerts a backward force on the ground. The ground exerts a forward force on your foot. Both forces exist as one interaction pair." },
            { label: "Compare the forces", say: "The two forces have equal magnitude and opposite directions. They are the same type of force and act at the same time. Neither force happens first; action and reaction are a convenient pair of names, not a sequence." },
            { label: "Keep track of the bodies", say: "The most important detail is that the forces act on different objects. The backward force acts on the ground. The forward force acts on your foot. Because they act on different bodies, they do not cancel each other on a free-body diagram of your body alone." },
            { label: "Connect it to walking and swimming", say: "When walking, the ground can exert forward static friction on your foot, helping you move forwards. When swimming, a swimmer pushes water backwards and the water pushes the swimmer forwards. The direction of motion follows the force acting on the swimmer, not the force the swimmer applies to the water." },
            { label: "Use a second example", say: "A rocket pushes exhaust gases backwards. The gases exert an equal and opposite force on the rocket, pushing it forwards. The rocket and the exhaust are separate bodies, so the interaction pair does not cancel on either one considered by itself." },
            { label: "Correct the common misconception", say: "Action and reaction do not cancel each other because they act on different bodies. To decide whether forces balance on one object, draw a free-body diagram for that object and include only the forces acting on it." }
          ],
          example: {
            title: "A swimmer pushes water",
            body: "The swimmer pushes water backwards. The water exerts a forward force on the swimmer. The pair is equal and opposite, but only the forward force acts on the swimmer."
          },
          misconception: {
            incorrect: "Action and reaction cancel, so no object can accelerate.",
            correction: "They act on different bodies. Forces cancel only when equal and opposite forces act on the same body."
          },
          takeaways: [
            "Forces arise in interactions between bodies.",
            "The two forces have equal magnitude and opposite directions.",
            "Action and reaction act simultaneously on different bodies.",
            "Use a free-body diagram to decide which forces act on one object."
          ],
          practice: [
            "A person pushes a wall. Identify the force exerted by the wall and the body on which it acts.",
            "Why do action and reaction forces not cancel on a single object's free-body diagram?",
            "In swimming, which body receives the forward force that helps the swimmer move?"
          ]
        }
      }
    }
  };
})();
