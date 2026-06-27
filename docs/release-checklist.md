# Release Checklist

Use this checklist before turning `create-nuxt-fast` into a public package.

## Automated Gates

Run these from the repository root:

```sh
pnpm test
pnpm pack:check
```

Before cutting a release, also generate a full team subscription app and run its quality gate:

```sh
tmpdir=$(mktemp -d /tmp/nuxt-fast-release-XXXXXX)
pnpm run create --name release-smoke --subscription --team --posthog --sentry --no-install --no-git --target-dir "$tmpdir/release-smoke" --yes
cd "$tmpdir/release-smoke"
pnpm install --ignore-scripts
cp .env.local.example .env
if NODE_ENV=production pnpm env:check; then
  echo "Expected production env check to fail with local placeholder auth values"
  exit 1
fi
pnpm exec nuxt prepare
if node ./scripts/check-migrations.mjs; then
  echo "Expected migration check to fail before pnpm db:generate"
  exit 1
fi
pnpm lint
pnpm typecheck
pnpm test
pnpm build:ci
```

## Owner Decisions

Do not publish until these decisions are explicit:

- npm package name and ownership are confirmed,
- license is chosen,
- `private` is removed from `packages/create-nuxt-fast/package.json`,
- versioning policy is chosen,
- release channel is chosen: manual `pnpm publish` or GitHub release automation,
- public README examples are checked against the final package name.

## Package Boundary

The package tarball should include only:

- `bin/create-nuxt-fast.js`,
- runtime files under `src`,
- template files under `templates`,
- package README and manifest.

Use `pnpm pack:check` to inspect the tarball before publishing.
