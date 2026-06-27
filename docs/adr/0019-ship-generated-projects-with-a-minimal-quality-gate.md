# Ship generated projects with a minimal quality gate

Nuxt Fast generated projects will include a minimal quality gate: Vitest for tests, Nuxt/Vue type checking, build verification, and ESLint using `@antfu/eslint-config` for linting and formatting instead of Prettier. Projects will also include staged-file linting with `lint-staged`, a default pre-commit hook that only runs staged lint/fix, and a simple GitHub Actions workflow for install, lint, typecheck, test, and build.
