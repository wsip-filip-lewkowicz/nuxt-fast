# create-nuxt-fast

Scaffold an opinionated Nuxt starter for indie software products.

Generated apps include Nuxt 4, Nuxt UI, Tailwind CSS 4, Better Auth workspaces, optional Stripe billing, Neon Postgres with Drizzle, Resend, Maizzle, Vitest, Antfu ESLint, lint-staged, and optional PostHog/Sentry overlays.

## Usage

From this repository:

```sh
pnpm run create "Client Portal" --team --subscription --yes
```

Without `--yes`, the CLI uses terminal select/confirm prompts for choices like billing support, payment model, workspace mode, analytics, and error tracking.

From another directory, point pnpm at the Nuxt Fast repository. Relative `--target-dir` values are resolved from the directory where you run the command:

```sh
pnpm --dir /Users/filip/Work/front-end/nuxt-fast run create "My App" --target-dir ./my-app --no-install --no-git
```

Direct package script:

```sh
pnpm --filter create-nuxt-fast start --name launch-kit --one-time --solo --target-dir ./apps/launch-kit --no-posthog --yes
```

After private publishing to GitHub Packages, the package is intended to be used as:

```sh
pnpm dlx @wsip-filip-lewkowicz/create-nuxt-fast
```

First local run in a generated app:

```sh
cd client-portal
cp .env.local.example .env
pnpm env:check
pnpm dev
```

This local env is for compile/build smoke. To test signup, workspace data, checkout, and webhooks in Stripe projects, replace it with real values from `.env.example`, run the generated `pnpm db:generate`, `pnpm db:migrations:check`, `pnpm db:check`, and `pnpm db:migrate` commands, then start the Stripe webhook listener shown in the generated README.

Use `.env.example` when replacing the smoke-test values with real Neon, Resend, Better Auth, and optional Stripe configuration. It uses `https://your-domain.com` placeholders for production app/auth URLs.

## Options

- `--name <name>` sets the app name. Positional names are also supported.
- `--target-dir <path>` or `--dir <path>` sets the output directory.
- `--billing stripe|none`, `--stripe`, `--no-stripe`, or `--no-billing` selects billing support.
- `--subscription` or `--one-time` selects the Stripe payment model when Stripe billing is enabled.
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

The release channel is private GitHub Packages publishing; see `docs/private-distribution.md`.
