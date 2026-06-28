# Release Checklist

Use this checklist before publishing `@wsip-filip-lewkowicz/create-nuxt-fast` as a private GitHub Packages package.

## Automated Gates

Run these from the repository root:

```sh
pnpm release:check
```

`pnpm release:check` runs:

```sh
pnpm test && pnpm pack:check && pnpm smoke:packed && pnpm smoke:generated
```

`pnpm smoke:generated` creates a full team subscription app with PostHog and Sentry overlays in a temporary directory, verifies expected safety failures, then runs install, Nuxt prepare, lint, typecheck, tests, and the CI build smoke.

`pnpm smoke:packed` packs `create-nuxt-fast` into a local `.tgz`, runs it through `pnpm dlx`, and verifies that the published artifact can generate a selected app variant from the files included in the tarball.

## Owner Decisions

Do not publish until these decisions are explicit:

- the GitHub owner scope is correct for `@wsip-filip-lewkowicz/create-nuxt-fast`,
- the private repository is connected to the GitHub package,
- the publishing token has `write:packages`,
- install tokens on your other machines have `read:packages`.

If your GitHub username or organization is not `filip`, change the package scope in `packages/create-nuxt-fast/package.json`, `.npmrc.example`, and docs before the first publish.

## Versioning

Nuxt Fast follows Semantic Versioning. The first publishable baseline is `@wsip-filip-lewkowicz/create-nuxt-fast@0.1.0`; update `CHANGELOG.md` before every release.

## Release Channel

The release channel is manual private GitHub Packages publishing from the package directory.

After GitHub owner scope and token access are confirmed:

1. Run the automated gates from this checklist.
2. Inspect the tarball with `pnpm pack:check`.
3. Confirm the packed CLI smoke passed with `pnpm smoke:packed`.
4. Publish with:

```sh
cd packages/create-nuxt-fast
pnpm publish
```

The package `prepublishOnly` guard refuses to publish unless the active registry is `https://npm.pkg.github.com`.

Do not add release automation until the manual path has shipped at least one successful private version.

## Package Boundary

The package tarball should include only:

- `bin/create-nuxt-fast.js`,
- runtime files under `src`,
- template files under `templates`,
- package README, manifest, and license.

Use `pnpm pack:check` to inspect the tarball before publishing.
