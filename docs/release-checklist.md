# Release Checklist

Use this checklist before turning `create-nuxt-fast` into a public package.

## Automated Gates

Run these from the repository root:

```sh
pnpm test
pnpm pack:check
pnpm smoke:generated
```

`pnpm smoke:generated` creates a full team subscription app with PostHog and Sentry overlays in a temporary directory, verifies expected safety failures, then runs install, Nuxt prepare, lint, typecheck, tests, and the CI build smoke.

## Owner Decisions

Do not publish until these decisions are explicit:

- npm package name and ownership are confirmed,
- `private` is removed from `packages/create-nuxt-fast/package.json`,
- public README examples are checked against the final package name.

## Versioning

Nuxt Fast follows Semantic Versioning. The first publishable baseline is `create-nuxt-fast@0.1.0`; update `CHANGELOG.md` before every release.

## Release Channel

The initial release channel is manual npm publishing from the package directory.

After npm ownership and the final package name are confirmed:

1. Remove `private` from `packages/create-nuxt-fast/package.json`.
2. Run the automated gates from this checklist.
3. Inspect the tarball with `pnpm pack:check`.
4. Publish with:

```sh
cd packages/create-nuxt-fast
pnpm publish --access public
```

Do not add release automation until the manual path has shipped at least one successful public version.

## Package Boundary

The package tarball should include only:

- `bin/create-nuxt-fast.js`,
- runtime files under `src`,
- template files under `templates`,
- package README and manifest.

Use `pnpm pack:check` to inspect the tarball before publishing.
