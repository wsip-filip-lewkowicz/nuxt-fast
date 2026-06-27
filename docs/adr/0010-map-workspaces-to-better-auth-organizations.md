# Map workspaces to Better Auth organizations

Nuxt Fast will use the Better Auth organization plugin as the implementation for workspace membership, invitations, and workspace-scoped roles. The product language will continue to use Workspace, while Better Auth organization and member models provide the underlying auth-layer data model, avoiding parallel workspace and membership tables in the generated project.
