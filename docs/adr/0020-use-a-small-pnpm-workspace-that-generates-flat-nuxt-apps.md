# Use a small pnpm workspace that generates flat Nuxt apps

Nuxt Fast will use a small pnpm workspace only for developing and publishing the scaffolding package. Generated projects must be ordinary flat Nuxt applications with no runtime dependency on Nuxt Fast layers, internal workspace packages, or monorepo tooling.

Template variants live as file overlays inside `packages/create-nuxt-fast/templates`. The CLI applies those overlays during scaffolding, then hands the user a self-contained Nuxt project that can be installed, linted, tested, built, deployed to Vercel, or moved into another repository without keeping the Nuxt Fast source tree around.
