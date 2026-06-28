# Nuxt Fast

Indie hacker starter generator for Nuxt products.

Generated apps include:

- Nuxt 4, Nuxt UI, Tailwind CSS 4
- Neon Postgres with Drizzle
- Better Auth with personal or team workspace mode
- Optional Stripe billing with subscription or one-time payment mode
- Resend and Maizzle for transactional email
- Vitest, Antfu ESLint, lint-staged, GitHub Actions
- Optional PostHog and Sentry overlays

## Create A Project

Interactive mode:

```sh
pnpm run create
```

Interactive mode uses terminal select/confirm prompts for choices like billing support, payment model, workspace mode, analytics, and error tracking.

Non-interactive mode:

```sh
pnpm run create "Client Portal" --team --one-time --yes
```

From another directory, point pnpm at this repository. Relative `--target-dir` values are resolved from the directory where you run the command:

```sh
pnpm --dir /Users/filip/Work/front-end/nuxt-fast run create "My App" --target-dir ./my-app --no-install --no-git
```

Direct CLI examples:

```sh
pnpm --filter create-nuxt-fast start "Client Portal" --team --subscription
pnpm --filter create-nuxt-fast start --name launch-kit --one-time --solo --target-dir ./apps/launch-kit --no-posthog --yes
pnpm --filter create-nuxt-fast start "Internal Tool" --no-billing --solo --no-posthog --yes
```

## Private Package Usage

The CLI package is configured as a private GitHub Packages package:

```sh
pnpm dlx @wsip-filip-lewkowicz/create-nuxt-fast
```

Configure `~/.npmrc` and `GITHUB_PACKAGES_TOKEN` before using it from another machine. See [docs/private-distribution.md](docs/private-distribution.md).

## Local Playground

Create a disposable generated app inside this repository:

```sh
pnpm playground:create
pnpm playground:install
pnpm playground:dev
```

`pnpm playground:create` is fast and non-interactive. It creates the default full-stack playground: team workspaces, subscriptions, PostHog, and Sentry.

Use the interactive playground command when you want to choose billing support, payment model, team mode, analytics, and error tracking:

```sh
pnpm playground:ask
```

The playground is written to `.playground`, copied from `.env.local.example`, and ignored by git. Re-run `pnpm playground:create` or `pnpm playground:ask` after template changes to regenerate it from the current scaffolder source.

The playground commands use `--ignore-workspace` so pnpm installs and runs the generated app itself instead of the Nuxt Fast workspace. `playground:install` uses `--ignore-scripts` and then runs `nuxt prepare` explicitly, matching the repository smoke-test flow and avoiding pnpm's dependency build approval prompt during local playground setup.

You can pass generator variant flags through the create script:

```sh
pnpm playground:create --no-billing --solo --no-posthog --no-sentry
```

## CLI Options

- `--name <name>` sets the app name. Positional names are also supported.
- `--target-dir <path>` or `--dir <path>` sets the output directory. It defaults to the app slug.
- `--billing stripe|none`, `--stripe`, `--no-stripe`, or `--no-billing` selects billing support.
- `--subscription` or `--one-time` selects the Stripe payment model when Stripe billing is enabled.
- `--team`, `--solo`, or `--no-team` selects workspace mode.
- `--posthog` or `--no-posthog` toggles product analytics.
- `--sentry` or `--no-sentry` toggles error tracking.
- `--install` or `--no-install` toggles `pnpm install`.
- `--git` or `--no-git` toggles `git init`.
- `--yes` skips prompts and uses defaults plus provided flags.

After generation:

```sh
cd client-portal
cp .env.local.example .env
pnpm env:check
pnpm dev
```

This local env is for compile/build smoke. To test signup, workspace data, checkout, and webhooks, replace it with real values from `.env.example`, run the generated `pnpm db:generate`, `pnpm db:migrations:check`, `pnpm db:check`, and `pnpm db:migrate` commands, then start the Stripe webhook listener shown in the generated README.

Use `.env.example` when you are ready to replace the local smoke-test values with real Neon, Stripe, Resend, and auth configuration. It uses `https://your-domain.com` placeholders for production app/auth URLs.

## Release Readiness

Before publishing the CLI package, run:

```sh
pnpm release:check
```

See [docs/release-checklist.md](docs/release-checklist.md) and [docs/private-distribution.md](docs/private-distribution.md) for the full release checklist and private package setup.

Versioning follows Semantic Versioning. See [CHANGELOG.md](CHANGELOG.md) for release notes.
