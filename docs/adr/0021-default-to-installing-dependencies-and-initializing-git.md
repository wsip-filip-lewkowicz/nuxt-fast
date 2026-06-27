# Default to installing dependencies and initializing git

Nuxt Fast's scaffolder will ask whether to install dependencies and initialize a git repository, defaulting both answers to yes with pnpm as the package manager. It should avoid hidden production-secret generation and should not create an initial commit unless the user explicitly chooses it, keeping project creation fast without performing surprising irreversible actions.
