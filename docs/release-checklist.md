# Release Checklist

Use this checklist before turning `create-nuxt-fast` into a public package.

## Automated Gates

Run these from the repository root:

```sh
pnpm release:check
```

`pnpm release:check` runs:

```sh
pnpm test
pnpm npm:name-check
pnpm pack:check
pnpm smoke:packed
pnpm smoke:generated
```

`pnpm smoke:generated` creates a full team subscription app with PostHog and Sentry overlays in a temporary directory, verifies expected safety failures, then runs install, Nuxt prepare, lint, typecheck, tests, and the CI build smoke.

`pnpm smoke:packed` packs `create-nuxt-fast` into a local `.tgz`, runs it through `pnpm dlx`, and verifies that the published artifact can generate a selected app variant from the files included in the tarball.

## Owner Decisions

Do not publish until these decisions are explicit:

- the npm account used for release has publish rights for `create-nuxt-fast`.

`create-nuxt-fast` is the candidate npm package name. `pnpm npm:name-check` must return that the name is available immediately before the first public publish; after a successful first publish, remove that check from the release gates.

The public create command has been checked against the package name: `pnpm create nuxt-fast@latest` resolves to `create-nuxt-fast`.

## Versioning

Nuxt Fast follows Semantic Versioning. The first publishable baseline is `create-nuxt-fast@0.1.0`; update `CHANGELOG.md` before every release.

## Release Channel

The initial release channel is manual npm publishing from the package directory.

After npm ownership and the final package name are confirmed:

1. Run the automated gates from this checklist.
2. Inspect the tarball with `pnpm pack:check`.
3. Confirm the packed CLI smoke passed with `pnpm smoke:packed`.
4. Publish with:

```sh
cd packages/create-nuxt-fast
pnpm publish
```

Do not add release automation until the manual path has shipped at least one successful public version.

## Package Boundary

The package tarball should include only:

- `bin/create-nuxt-fast.js`,
- runtime files under `src`,
- template files under `templates`,
- package README, manifest, and license.

Use `pnpm pack:check` to inspect the tarball before publishing.
