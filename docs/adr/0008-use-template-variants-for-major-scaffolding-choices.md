# Use template variants for major scaffolding choices

Nuxt Fast will use template variants for major generated-project choices, such as the selected payment model, while keeping common product foundations in shared template code. Smaller integrations can be composed as optional modules, which avoids both a fragile generate-everything-and-delete approach and an unmaintainable matrix of full templates.
