# create-nuxt-fast

Scaffold an opinionated Nuxt starter for indie software products.

Generated apps include Nuxt 4, Nuxt UI, Tailwind CSS 4, Better Auth workspaces, Stripe billing, Neon Postgres with Drizzle, Resend, Maizzle, Vitest, Antfu ESLint, lint-staged, and optional PostHog/Sentry overlays.

## Usage

From this repository:

```sh
pnpm run create "Client Portal" --team --subscription --yes
```

Without `--yes`, the CLI uses terminal select/confirm prompts for choices like payment model, workspace mode, analytics, and error tracking. Use arrow keys to switch between subscription and one-time payment.

Direct package script:

```sh
pnpm --filter create-nuxt-fast start --name launch-kit --one-time --solo --target-dir ./apps/launch-kit --no-posthog --yes
```

After publishing, the package is intended to be used as:

```sh
pnpm create nuxt-fast@latest
```

First local run in a generated app:

```sh
cd client-portal
cp .env.local.example .env
pnpm env:check
pnpm dev
```

This local env is for compile/build smoke. To test signup, workspace data, checkout, and webhooks, replace it with real values from `.env.example`, run the generated `pnpm db:generate`, `pnpm db:migrations:check`, `pnpm db:check`, and `pnpm db:migrate` commands, then start the Stripe webhook listener shown in the generated README.

Use `.env.example` when replacing the smoke-test values with real Neon, Stripe, Resend, and Better Auth configuration. It uses `https://your-domain.com` placeholders for production app/auth URLs.

## Options

- `--name <name>` sets the app name. Positional names are also supported.
- `--target-dir <path>` or `--dir <path>` sets the output directory.
- `--subscription` or `--one-time` selects the Stripe payment model.
- `--team`, `--solo`, or `--no-team` selects workspace mode.
- `--posthog` or `--no-posthog` toggles product analytics.
- `--sentry` or `--no-sentry` toggles error tracking.
- `--install` or `--no-install` toggles `pnpm install`.
- `--git` or `--no-git` toggles `git init`.
- `--yes` or `-y` skips prompts and uses defaults plus provided flags.

## Release

From the repository root:

```sh
pnpm release:check
```

The initial release channel is manual npm publishing after npm ownership is confirmed; see `docs/release-checklist.md`.
