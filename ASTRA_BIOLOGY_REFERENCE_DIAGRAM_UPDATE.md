# ASTRA NØVA — Biology Reference Diagram Update

This update adapts the user-supplied classroom diagrams as visual and teaching references. The low-resolution source photos are not embedded as the primary diagrams; the in-app illustrations are redrawn as scalable SVG so labels remain crisp and individual parts can be selected.

## Biology diagrams
- Plant and animal cell diagrams retain separate exam-style structures and individual clickable callouts to organelle detail pages.
- Diagram labels and callout leaders have been enlarged for readability.
- Water, carbon, nitrogen and oxygen cycles use a shared landscape cross-section inspired by the supplied cycle chart: atmosphere, land/soil, plant, consumer, decomposers and water store.
- Every cycle has numbered clickable markers on the diagram and matching process buttons below it. Details remain hidden until a numbered marker or process is selected.
- Cycle process text continues to come from the built-in curriculum reference content.

## Existing functions retained
- The subject tabs, grade filters, formulas, geometry models, 3D cube partitions, simple-machine lab, organelle detail pages, and existing navigation remain in the project.
- This update changes only `app.js`, `ocean-minimal.css`, and this note. It does not modify Supabase configuration, login handlers, Edge Functions, password pages, or database schema.

## Validation
- JavaScript syntax checked with `node --check`.
- Cycle renderer smoke-tested for all four cycles (six interactive markers and six matching stage buttons each).
- Plant and animal cell diagrams smoke-tested (18 and 17 clickable labels respectively).
- Generated SVG fragments checked for well-formed XML.
