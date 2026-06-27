# Use stable billing observability events

When PostHog is selected, Nuxt Fast generated projects will emit stable billing analytics event names from server-side checkout and Stripe webhook handlers.

The generated event contract is:

- `billing_checkout_started`,
- `billing_payment_completed`,
- `stripe_webhook_completed`,
- `stripe_webhook_failed`.

Billing analytics properties should use the same nullable Stripe identifier keys across events:

- `checkoutSessionId`,
- `eventId`,
- `eventType`,
- `paymentIntentId`,
- `subscriptionId`.

These names are intentionally provider-agnostic enough for product reporting while still matching the Stripe lifecycle. They should be treated as a public analytics contract inside generated projects, because dashboards and funnels will depend on them.

When Sentry is selected, Stripe webhook failures include route context plus `stripeEventId` and `stripeEventType` when signature verification succeeds.
