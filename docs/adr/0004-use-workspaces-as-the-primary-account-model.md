# Use workspaces as the primary account model

Nuxt Fast will model the product account as a workspace instead of attaching product data and billing directly to a user. This adds a small amount of initial complexity, but avoids a difficult later migration when a solo product needs team access, B2B customers, shared resources, or workspace-owned Stripe subscriptions.
