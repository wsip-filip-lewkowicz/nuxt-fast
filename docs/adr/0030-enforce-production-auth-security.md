# Enforce production auth security

Nuxt Fast generated projects must fail early when production auth configuration is unsafe.

When `NODE_ENV=production`, both runtime env parsing and `pnpm env:check` require:

- `AUTH_TRUSTED_ORIGIN` to use HTTPS,
- `BETTER_AUTH_URL` to use HTTPS,
- `BETTER_AUTH_SECRET` to be replaced with a real secret instead of the generated local placeholder.

Better Auth secure cookies are enabled automatically in production through `advanced.useSecureCookies`.

This guard is intentionally scoped to the generated application. Local development remains frictionless with `http://localhost`, while production deployments get a deterministic failure before an unsafe auth setup reaches Vercel, Neon, Stripe, or PostHog traffic.
