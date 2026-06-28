# Make billing provider selectable

Nuxt Fast generated projects will choose a billing provider during scaffolding.

The initial providers are:

- `stripe`: adds pricing UI, checkout, workspace entitlements, Stripe webhook handling, and one selected payment model.
- `none`: generates a normal workspace-backed Nuxt app without Stripe dependencies, billing env vars, pricing routes, webhook routes, or active-entitlement gates.

Payment model selection is scoped to Stripe. Subscription and one-time payment are Stripe variants, not top-level starter variants.

This keeps the starter useful for internal tools, free products, and projects that want auth/workspaces/email without deleting billing code after generation. It also keeps the paid-product path explicit for SaaS and one-time purchase products.

The non-interactive default remains Stripe subscriptions for backward compatibility with previous `--yes` behavior.
