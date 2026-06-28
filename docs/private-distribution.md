# Private Distribution

Nuxt Fast is configured for private GitHub Packages distribution.

The package name is `@wsip-filip-lewkowicz/create-nuxt-fast` and `publishConfig.registry` points to `https://npm.pkg.github.com`, so `pnpm publish` does not target the public npm registry by default.

If your GitHub username or organization is not `wsip-filip-lewkowicz`, change the package scope in:

- `packages/create-nuxt-fast/package.json`,
- `.npmrc.example`,
- the commands in this document.

## One-Time Auth Setup

Create a GitHub personal access token with package permissions:

- `read:packages` to install with `pnpm dlx`,
- `write:packages` to publish,
- access to the private repository that owns this package.

Put the token in your shell environment:

```sh
export GITHUB_PACKAGES_TOKEN="ghp_..."
```

Add the registry mapping to your user npm config, not to a committed repo file:

```sh
cat >> ~/.npmrc <<'EOF'
@wsip-filip-lewkowicz:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
EOF
```

`.npmrc.example` contains the same non-secret template for reference.

## Publish

Run the release checks:

```sh
pnpm release:check
```

Publish manually:

```sh
cd packages/create-nuxt-fast
pnpm publish
```

The package has a `prepublishOnly` guard that refuses to publish if the active registry is not `npm.pkg.github.com`.

## Use From Any Machine

After configuring `~/.npmrc` and `GITHUB_PACKAGES_TOKEN` on that machine:

```sh
pnpm dlx @wsip-filip-lewkowicz/create-nuxt-fast
```

Examples:

```sh
pnpm dlx @wsip-filip-lewkowicz/create-nuxt-fast "Client Portal" --team --subscription
pnpm dlx @wsip-filip-lewkowicz/create-nuxt-fast "Internal Tool" --no-billing --solo --no-posthog --yes
```

Only GitHub users or tokens with access to the private package can install it.
