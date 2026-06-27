# Use a small pnpm workspace with CLI and Nuxt layers

Nuxt Fast will use a small pnpm workspace to separate the scaffolding CLI, template sources, shared Nuxt layers, and major variants. The CLI remains responsible for project creation and user choices, while Nuxt layers can organize shared Nuxt app code internally; generated projects should be flattened into straightforward Nuxt applications and should not depend on Nuxt Fast layers at runtime.
