# Keep the admin plugin out of the core MVP

Nuxt Fast will not enable the Better Auth admin plugin in the core generated project.

The core generated project includes an authenticated `/app/settings` page for the active workspace. That page shows the workspace identity, current user's role, and billing entitlement state. In team mode, member invitation and role-facing workflows live under `/app/members`.

This is enough for the starter's first product surface:

- workspace-owned product data,
- membership-aware dashboard access,
- billing state visibility,
- a clear place to add product settings.

The Better Auth admin plugin is a later extension for products that need platform-level user administration, impersonation, banning, global user management, or support operations. Those concerns are different from workspace self-service settings and should not be enabled by default in every indie product.

If a generated project adopts the admin plugin later:

1. Add the Better Auth admin plugin to the server auth config.
2. Add the matching client plugin.
3. Regenerate or review the auth schema and migrations.
4. Add an `/admin` area that is clearly separate from workspace-owned `/app` screens.
5. Protect it with platform-admin authorization, not workspace membership alone.
