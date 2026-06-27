# Validate environment configuration

Nuxt Fast generated projects will include typed environment validation instead of relying only on `.env.example`. The generated app should use a small custom Zod-based helper, clearly separate server-only and public configuration, fail early when required values are missing, and document required variables for Better Auth, Neon, Stripe, Resend, and any selected optional modules.
