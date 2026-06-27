# Record Stripe webhook events

Nuxt Fast generated projects will record Stripe webhook events in the application database before running billing business logic.

Stripe can deliver the same webhook event more than once. The generated project therefore stores event IDs in `stripe_webhook_event` and uses that table as an idempotency ledger:

- new events are claimed with `processing`,
- completed events are marked `completed`,
- failed events are marked `failed` with an error message,
- duplicate completed or currently processing events are acknowledged without re-running entitlement grants.

This keeps the core billing path small while making retries visible and preventing repeated grants for the same `checkout.session.completed` event.

The table is part of the generated Drizzle schema, so generated projects must run migrations before relying on Stripe webhooks in production.
