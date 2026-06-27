# Guard generated database migrations

Nuxt Fast generated projects will not run `drizzle-kit migrate` directly from the default `db:migrate` script.

`pnpm db:migrate` first runs:

1. `pnpm db:check` to validate required env vars and run a real database `select 1`.
2. `pnpm db:migrations:check` to verify that `server/db/migrations` contains generated SQL and Drizzle metadata.

This prevents the most common migration mistakes:

- running migrations before `pnpm db:generate`,
- running against an empty or wrong `DATABASE_URL`,
- skipping review of generated SQL after Better Auth plugin or schema changes.

The guard is intentionally local and simple. It does not replace code review or database branch strategy, but it gives indie projects a safer default before touching Neon production data.
