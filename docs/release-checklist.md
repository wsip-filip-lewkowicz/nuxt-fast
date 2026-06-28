# Release Checklist

Use this checklist before tagging a public GitHub source-install release.

## Automated Gates

Run these from the repository root:

```sh
pnpm release:check
```

`pnpm release:check` runs:

```sh
pnpm test && pnpm pack:check && pnpm smoke:packed && pnpm smoke:source && pnpm smoke:generated
```

`pnpm smoke:generated` creates a full team subscription app with PostHog and Sentry overlays in a temporary directory, verifies expected safety failures, then runs install, Nuxt prepare, lint, typecheck, tests, and the CI build smoke.

`pnpm smoke:packed` packs `packages/create-nuxt-fast` into a local `.tgz`, runs it through `pnpm dlx`, and verifies that the package artifact can generate a selected app variant from the files included in the tarball.

`pnpm smoke:source` packs the repository root into a local `.tgz`, runs it through `pnpm dlx`, and verifies the GitHub source-install path used by `pnpm dlx github:wsip-filip-lewkowicz/nuxt-fast`.

## Owner Decisions

Do not publish until these decisions are explicit:

- the public GitHub repository owner/name is final,
- the source install command is final,
- the first release tag is selected.

The intended source install command is:

```sh
pnpm dlx github:wsip-filip-lewkowicz/nuxt-fast
```

## Versioning

Nuxt Fast follows Semantic Versioning. The first taggable baseline is `v0.1.0`; update `CHANGELOG.md` before every release.

## Release Channel

The release channel is public GitHub source install, not a package registry.

After the repository is public and checks pass:

1. Run the automated gates from this checklist.
2. Confirm `pnpm smoke:source` passes.
3. Tag and push:

```sh
git tag v0.1.0
git push origin v0.1.0
```

Users can then pin the tag:

```sh
pnpm dlx github:wsip-filip-lewkowicz/nuxt-fast#v0.1.0
```

Do not add release automation until the manual tag path has shipped at least one successful version.

## Package Boundary

The package tarball under `packages/create-nuxt-fast` should include only:

- `bin/create-nuxt-fast.js`,
- runtime files under `src`,
- template files under `templates`,
- package README, manifest, and license.

Use `pnpm pack:check` to inspect the tarball before publishing.
