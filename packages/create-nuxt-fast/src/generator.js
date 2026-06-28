import { access, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { normalizeOptions } from './config.js'

const packageDir = dirname(dirname(fileURLToPath(import.meta.url)))
const templatesDir = join(packageDir, 'templates')

export async function generateProject(input) {
  const options = normalizeOptions(input)
  const targetDir = resolve(process.cwd(), options.targetDir || options.projectSlug)
  const context = createTemplateContext(options)

  await assertTargetDirIsAvailable(targetDir)
  await copyTemplate(join(templatesDir, 'base'), targetDir, context)

  if (options.billingProvider === 'stripe') {
    await copyTemplate(join(templatesDir, `payment-${options.paymentModel}`), targetDir, context)
  }
  else {
    await copyTemplate(join(templatesDir, 'billing-none'), targetDir, context)
  }

  if (options.teamMode) {
    await copyTemplate(join(templatesDir, 'team'), targetDir, context)
  }

  if (options.posthog) {
    await copyTemplate(join(templatesDir, 'posthog'), targetDir, context)
  }

  if (options.sentry) {
    await copyTemplate(join(templatesDir, 'sentry'), targetDir, context)
  }

  if (options.billingProvider === 'none') {
    await removeGeneratedPaths(targetDir, noBillingRemovedPaths)
  }

  if (options.initializeGit) {
    await runCommand('git', ['init', '-b', 'main'], targetDir)
  }

  if (options.installDependencies) {
    await runCommand('pnpm', ['install'], targetDir)
  }

  return {
    projectName: options.appName,
    targetDir,
  }
}

async function assertTargetDirIsAvailable(targetDir) {
  try {
    const entries = await readdir(targetDir)

    if (entries.length > 0) {
      throw new Error(`Target directory already exists and is not empty: ${targetDir}`)
    }
  }
  catch (error) {
    if (error && error.code === 'ENOENT') {
      return
    }

    throw error
  }
}

function createTemplateContext(options) {
  return {
    ...options,
    nuxtModules: options.sentry ? "'@nuxt/ui', '@sentry/nuxt/module'" : "'@nuxt/ui'",
    sentryConfigPrelude: options.sentry
      ? `import process from 'node:process'

const sentrySourceMapsEnabled = Boolean(
  process.env.SENTRY_AUTH_TOKEN && process.env.SENTRY_ORG && process.env.SENTRY_PROJECT,
)

`
      : '',
    sentryNuxtConfig: options.sentry
      ? `  sourcemap: sentrySourceMapsEnabled ? { client: 'hidden' } : false,
  sentry: {
    org: process.env.SENTRY_ORG,
    project: process.env.SENTRY_PROJECT,
    authToken: process.env.SENTRY_AUTH_TOKEN,
    sourcemaps: {
      disable: !sentrySourceMapsEnabled,
      filesToDeleteAfterUpload: ['.output/**/public/**/*.map'],
    },
  },
`
      : '',
    teamModeLabel: options.teamMode ? 'team workspaces' : 'personal workspaces',
    paymentCadenceLabel: options.paymentModel === 'subscription' ? '/ month' : 'one time',
    analyticsSection: options.posthog ? '- PostHog product analytics\n' : '',
    authIntroCopy: options.billingProvider === 'stripe'
      ? 'Continue to your workspace, billing, and project dashboard.'
      : 'Continue to your workspace and project dashboard.',
    sentrySection: options.sentry ? '- Sentry error tracking\n' : '',
    observabilitySetup: createObservabilitySetup(options),
    teamNavigationItem: options.teamMode
      ? `          <NuxtLink
            to="/app/members"
            class="shrink-0 rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
            exact-active-class="bg-slate-950 text-white hover:bg-slate-950 hover:text-white"
          >
            Members
          </NuxtLink>`
      : '',
    teamSettingsLink: options.teamMode
      ? `
        <UButton to="/app/members" class="mt-6" color="neutral" variant="outline" size="sm">
          Manage members
        </UButton>`
      : '',
    teamSettingsLinkCompact: options.teamMode
      ? `
      <UButton to="/app/members" class="mt-6" color="neutral" variant="outline" size="sm">
        Manage members
      </UButton>`
      : '',
    teamSetup: options.teamMode
      ? 'Team mode adds `/app/members`, invitation emails, and `/accept-invitation/[id]`. Invite links are generated from `AUTH_TRUSTED_ORIGIN`, so keep that value aligned with your production domain.'
      : `Solo mode still stores product data on a personal workspace${options.billingProvider === 'stripe' ? ' with billing owned by that workspace' : ''}. You can enable team mode later by adding the Better Auth organization UI routes and invitation email flow.`,
  }
}

function createObservabilitySetup(options) {
  const sections = []

  if (options.posthog) {
    const billingEventsCopy = options.billingProvider === 'stripe'
      ? `
Server-side billing events are captured from checkout and webhook handlers:

- \`billing_checkout_started\`,
- \`billing_payment_completed\`,
- \`stripe_webhook_completed\`,
- \`stripe_webhook_failed\`.
`
      : ''

    sections.push(`### PostHog

Copy \`.env.posthog.example\` values into \`.env\` and your Vercel project settings:

\`\`\`sh
cat .env.posthog.example >> .env
\`\`\`
${billingEventsCopy}
Client-side analytics can use the public key and host from \`NUXT_PUBLIC_POSTHOG_*\`.`)
  }

  if (options.sentry) {
    const sentryBillingCopy = options.billingProvider === 'stripe'
      ? ' Stripe webhook failures include route and event context when the event signature was valid.'
      : ''

    sections.push(`### Sentry

Copy \`.env.sentry.example\` values into \`.env\` and your Vercel project settings:

\`\`\`sh
cat .env.sentry.example >> .env
\`\`\`

The generated app includes client and server Sentry config.${sentryBillingCopy}

Set \`SENTRY_ORG\`, \`SENTRY_PROJECT\`, and \`SENTRY_AUTH_TOKEN\` to enable hidden client source maps and upload them during production builds. Without the full upload env set, source-map upload is disabled so local and CI builds stay quiet.`)
  }

  if (!sections.length) {
    return 'PostHog and Sentry were skipped for this project. Add them later when you need product analytics or error tracking.'
  }

  return sections.join('\n\n')
}

const noBillingRemovedPaths = [
  'app/composables/useCheckout.ts',
  'app/pages/pricing.vue',
  'server/api/billing',
  'server/api/stripe',
  'server/analytics/billing-events.test.ts',
  'server/analytics/billing-events.ts',
  'server/auth/billing-roles.ts',
  'server/auth/guards.test.ts',
  'server/billing',
]

async function removeGeneratedPaths(targetDir, paths) {
  await Promise.all(paths.map(path => rm(join(targetDir, path), { force: true, recursive: true })))
}

async function copyTemplate(sourceDir, targetDir, context) {
  const entries = await readdir(sourceDir, { withFileTypes: true })

  for (const entry of entries) {
    const sourcePath = join(sourceDir, entry.name)
    const renderedName = render(entry.name.replace(/\.tmpl$/, ''), context)
    const targetPath = join(targetDir, renderedName)

    if (entry.isDirectory()) {
      await copyTemplate(sourcePath, targetPath, context)
      continue
    }

    const contents = await readFile(sourcePath, 'utf8')
    await mkdir(dirname(targetPath), { recursive: true })
    await writeRenderedFile(targetPath, render(contents, context))
  }
}

async function writeRenderedFile(targetPath, contents) {
  if (basename(targetPath) === 'package.json' && await fileExists(targetPath)) {
    const current = JSON.parse(await readFile(targetPath, 'utf8'))
    const incoming = JSON.parse(contents)
    await writeFile(targetPath, `${JSON.stringify(mergePackageJson(current, incoming), null, 2)}\n`)
    return
  }

  await writeFile(targetPath, contents)
}

function mergePackageJson(current, incoming) {
  return {
    ...current,
    ...incoming,
    dependencies: removeNullEntries(sortObject({
      ...current.dependencies,
      ...sortObject(incoming.dependencies),
    })),
    devDependencies: removeNullEntries(sortObject({
      ...current.devDependencies,
      ...incoming.devDependencies,
    })),
    scripts: removeNullEntries(sortObject({
      ...current.scripts,
      ...incoming.scripts,
    })),
  }
}

function sortObject(value) {
  if (!value) {
    return undefined
  }

  return Object.fromEntries(Object.entries(value).sort(([left], [right]) => left.localeCompare(right)))
}

function removeNullEntries(value) {
  if (!value) {
    return undefined
  }

  return Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== null))
}

async function fileExists(path) {
  try {
    await access(path)
    return true
  }
  catch {
    return false
  }
}

export function render(template, context) {
  return template.replaceAll(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in context)) {
      throw new Error(`Missing template value: ${key}`)
    }

    return String(context[key])
  })
}

function runCommand(command, args, cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      stdio: 'inherit',
    })

    child.on('error', reject)
    child.on('exit', (code) => {
      if (code === 0) {
        resolve()
        return
      }

      reject(new Error(`${command} ${args.join(' ')} failed in ${relative(process.cwd(), cwd)}`))
    })
  })
}
