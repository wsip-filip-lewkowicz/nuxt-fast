# AGENTS.md

Instructions for AI agents working on Nuxt Fast.

## Project Shape

Nuxt Fast is a scaffolder for indie product builders. It generates flat Nuxt 4 applications with a selected stack, not a Nuxt layer and not a monorepo app template.

The source repo is a small pnpm workspace:

- `packages/create-nuxt-fast/src`: CLI, option normalization, generator logic, and Node test suite.
- `packages/create-nuxt-fast/templates/base`: shared generated app template.
- `packages/create-nuxt-fast/templates/billing-none`: overlay that removes Stripe billing, pricing, webhook, and entitlement surfaces.
- `packages/create-nuxt-fast/templates/payment-one-time`: one-time Stripe payment overlay.
- `packages/create-nuxt-fast/templates/payment-subscription`: subscription Stripe overlay.
- `packages/create-nuxt-fast/templates/team`: team workspace UI/auth overlay.
- `packages/create-nuxt-fast/templates/posthog`: optional PostHog overlay.
- `packages/create-nuxt-fast/templates/sentry`: optional Sentry overlay.
- `scripts`: repository-level smoke and release checks.
- `docs/adr`: architecture decisions. Read relevant ADRs before changing architecture.

Generated projects must remain ordinary flat Nuxt 4 apps that can be moved to another repo. Do not introduce runtime dependencies on this workspace, Nuxt layers, Turbo, or internal packages.

## Product Language

Use the vocabulary from `CONTEXT.md`.

Prefer:

- Workspace
- Personal Workspace
- Team Workspace
- Membership
- Entitlement
- Payment Model
- Scaffolder
- Generated Project

Avoid generic alternatives like "tenant", "organization UI", "boilerplate", or "demo app" unless referring to an implementation detail such as Better Auth organizations.

## Architectural Defaults

Preserve these project decisions unless the user explicitly asks to reopen them:

- Nuxt 4 + Nuxt UI + Tailwind CSS 4.
- Vercel runtime and Neon Postgres.
- Drizzle as the only database layer.
- Better Auth organization plugin implements workspaces.
- Workspaces own product data, memberships, roles, and billing when billing is enabled.
- Solo mode still creates a personal workspace; it does not expose team UI.
- Team mode overlays member invitation and role-facing UI.
- Billing support is selected during scaffolding. `stripe` adds checkout, pricing, entitlements, and webhook handling; `none` generates a normal app without paid access gates.
- Stripe supports either subscription or one-time payment per generated project.
- Resend sends transactional email; Maizzle owns source email templates.
- PostHog and Sentry are optional overlays.
- Queues, realtime, provider automation, Prisma, platform admin, and Better Auth admin plugin are outside the core MVP.

## Nuxt 4 Template Rules

Keep generated app structure aligned with Nuxt 4:

- Client app code lives under `app/`.
- Root component: `app/app.vue`.
- Routes: `app/pages`.
- Layouts: `app/layouts`.
- Route middleware: `app/middleware`.
- Composables: `app/composables`.
- App utilities: `app/utils`.
- Build-processed CSS/assets: `app/assets`.
- Nitro server code: root `server/`.
- API routes: `server/api`.
- Server-only helpers may live in domain folders under `server/`.

Do not add `app/lib`; use `app/utils` for small client/app utilities such as `auth-client.ts` and `cn.ts`.

The generated template includes `app/utils/cn.ts` using `clsx` and `tailwind-merge`. Use it for conditional Tailwind class composition when adding components.

## Template Editing Rules

Most generated files are `.tmpl` files. Edit templates, not generated temporary output.

When changing behavior:

1. Update the relevant template or overlay.
2. Update `packages/create-nuxt-fast/src/generator.test.js` so generation asserts the important file or behavior is present.
3. If the generated app should own a regression test, add a `.test.ts.tmpl` file in the generated app template.
4. Run the right verification commands before committing.

Overlay order in `src/generator.js` is important:

1. `base`
2. `payment-*` when `billingProvider` is `stripe`, otherwise `billing-none`
3. `team` if enabled
4. `posthog` if enabled
5. `sentry` if enabled
6. no-billing cleanup when `billingProvider` is `none`

Overlays overwrite files with the same target path. When changing a base file that has an overlay replacement, inspect the overlay too.

## Auth, Workspaces, And Billing

Better Auth organizations are the underlying implementation, but user-facing language should say Workspace.

Important generated behavior:

- New users get a personal workspace.
- Workspace creation is idempotent and transaction-backed.
- `/api/me` recovers users who somehow have a session but no workspace membership.
- With Stripe enabled, billing manager actions require owner or admin role.
- With Stripe enabled, product creation/listing requires workspace membership and active entitlement.
- With billing disabled, product creation/listing requires workspace membership only.
- With Stripe enabled, webhook events are recorded as an idempotency ledger before business logic runs.
- Duplicate completed Stripe events must not grant duplicate entitlements.

The runtime database client uses Neon WebSocket support (`drizzle-orm/neon-serverless`) because workspace setup and auth flows need transaction support. Do not switch back to `neon-http` unless transaction behavior is redesigned and verified.

## Environment And Deployment

Generated projects include strict environment validation:

- `.env.local.example` is for local compile/build smoke only.
- `.env.example` is for real provider-backed setup.
- Production auth origins must be HTTPS.
- Production Better Auth secret must not be the generated local placeholder.
- `pnpm db:migrate` must run env and migration guards before applying Drizzle migrations.

GitHub Actions in generated apps runs on pull requests and pushes to the `prd` branch, not `main`.

Generated git repositories are currently initialized on `main`; do not change that unless the user asks. The `prd` branch is the production push trigger.

## Commands

From the repository root:

```sh
pnpm test
pnpm pack:check
pnpm smoke:generated
pnpm smoke:packed
pnpm release:check
```

Use `pnpm test` for generator-only logic changes.

Use `pnpm smoke:generated` after changing generated app templates, dependencies, Nuxt config, server routes, auth, billing, env handling, lint config, or build behavior.

Use `pnpm pack:check` and `pnpm smoke:packed` after changing package files, template inclusion, CLI packaging, or anything that could affect the published tarball.

Use `pnpm release:check` before release-oriented work is considered done.

## Testing Expectations

Prefer behavior tests over implementation-only tests.

For generator changes, assert the generated project contains the critical output in `generator.test.js`.

For generated app behavior, add Vitest tests as `.test.ts.tmpl` files where the generated app can run them without real provider credentials. Keep tests local and deterministic.

Do not require real Neon, Stripe, Resend, PostHog, or Sentry credentials for normal repository tests or smoke builds.

## Release Boundary

The package is `@wsip-filip-lewkowicz/create-nuxt-fast` and is intended for private GitHub Packages distribution.

The tarball should include only:

- `bin`
- `src/cli.js`
- `src/config.js`
- `src/generator.js`
- `templates`
- package README, manifest, and license

Check this with `pnpm pack:check`.

The release path is manual `pnpm publish` from `packages/create-nuxt-fast` after `pnpm release:check` passes, GitHub Packages auth is configured, and the scope is confirmed. Do not switch back to public npm publishing unless the user explicitly asks.

## Code Style

- Keep edits narrowly scoped.
- Follow existing template style and naming.
- Use ESM.
- Use Antfu ESLint expectations; imports are sorted.
- Prefer small domain modules over large mixed utility files.
- Do not add abstractions unless they reduce real template complexity.
- Keep generated project docs choice-aware. Do not document disabled overlays as if they are active.

## Git Workflow

The user prefers domain commits after milestones. Keep commits focused:

- `feat:` for generated capability additions.
- `fix:` for behavioral fixes.
- `test:` for verification-only milestones.
- `docs:` for documentation-only changes.
- `ci:` for workflow changes.
- `chore:` for maintenance or structure-only changes.

Before committing, run the verification appropriate to the touched area and make sure `git status --short` only contains intended files.
