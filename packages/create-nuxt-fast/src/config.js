export const paymentModels = ['subscription', 'one-time']

export const defaultOptions = {
  appName: 'my-nuxt-fast-app',
  paymentModel: 'subscription',
  teamMode: false,
  posthog: true,
  sentry: true,
  installDependencies: true,
  initializeGit: true,
}

export function normalizeOptions(input = {}) {
  const options = {
    ...defaultOptions,
    ...input,
  }

  if (!paymentModels.includes(options.paymentModel)) {
    throw new Error(`Unsupported payment model: ${options.paymentModel}`)
  }

  return {
    ...options,
    projectSlug: slugify(options.appName),
    packageName: slugifyPackageName(options.appName),
  }
}

export function slugify(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || defaultOptions.appName
}

function slugifyPackageName(value) {
  return slugify(value)
}
