# Make analytics and error tracking optional scaffolding modules

Nuxt Fast will offer PostHog product analytics and Sentry error tracking as recommended scaffolding options, selected by default but not mandatory. Generated projects will include only the selected integrations, so builders get production-ready observability when they want it without carrying unused analytics or error-tracking code.

When enabled, PostHog receives stable server-side billing events for checkout start, payment completion, and Stripe webhook outcomes. When enabled, Sentry captures server errors with route context and Stripe webhook identifiers when available.
