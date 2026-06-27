import process from 'node:process'
import { isAbsolute, relative } from 'node:path'
import { cancel, confirm, isCancel, select, text } from '@clack/prompts'
import { generateProject } from './generator.js'
import { defaultOptions, normalizeOptions } from './config.js'

export async function run(argv = process.argv.slice(2)) {
  try {
    const parsed = parseCliArgs(argv)

    if (parsed.help) {
      printHelp()
      return
    }

    const options = await resolveOptions(parsed)
    const result = await generateProject(options)

    console.log(`\nCreated ${result.projectName} in ${result.targetDir}`)
    printProjectSummary(options)
    console.log('\nNext steps:')

    for (const step of getProjectNextSteps(options, result.targetDir)) {
      console.log(`  ${step}`)
    }
  }
  catch (error) {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  }
}

export async function resolveOptions(parsed) {
  if (parsed.yes) {
    return normalizeOptions({
      ...parsed.options,
      appName: parsed.options.appName || defaultOptions.appName,
      installDependencies: parsed.options.installDependencies ?? defaultOptions.installDependencies,
      initializeGit: parsed.options.initializeGit ?? defaultOptions.initializeGit,
    })
  }

  const defaults = {
    ...defaultOptions,
    ...parsed.options,
  }

  const appName = parsed.options.appName ?? await promptValue(text({
    defaultValue: defaults.appName,
    message: 'App name',
    placeholder: defaults.appName,
  }))
  const paymentModel = parsed.options.paymentModel ?? await promptValue(select({
    initialValue: defaults.paymentModel,
    message: 'Payment model',
    options: [
      {
        hint: 'Recurring Stripe subscriptions',
        label: 'Subscription',
        value: 'subscription',
      },
      {
        hint: 'Single Stripe checkout with durable entitlement',
        label: 'One-time payment',
        value: 'one-time',
      },
    ],
  }))
  const teamMode = parsed.options.teamMode ?? (await promptValue(select({
    initialValue: defaults.teamMode ? 'team' : 'solo',
    message: 'Workspace mode',
    options: [
      {
        hint: 'Members, invitations, and role-aware team UI',
        label: 'Team workspaces',
        value: 'team',
      },
      {
        hint: 'Personal workspace without team management UI',
        label: 'Solo workspace',
        value: 'solo',
      },
    ],
  })) === 'team')
  const posthog = parsed.options.posthog ?? await promptValue(confirm({
    initialValue: defaults.posthog,
    message: 'Add product analytics with PostHog?',
  }))
  const sentry = parsed.options.sentry ?? await promptValue(confirm({
    initialValue: defaults.sentry,
    message: 'Add error tracking with Sentry?',
  }))
  const installDependencies = parsed.options.installDependencies ?? await promptValue(confirm({
    initialValue: defaults.installDependencies,
    message: 'Install dependencies with pnpm?',
  }))
  const initializeGit = parsed.options.initializeGit ?? await promptValue(confirm({
    initialValue: defaults.initializeGit,
    message: 'Initialize a git repository?',
  }))

  return normalizeOptions({
    ...parsed.options,
    appName,
    initializeGit,
    installDependencies,
    paymentModel,
    posthog,
    sentry,
    teamMode,
  })
}

export function getProjectNextSteps(options, targetDir) {
  return [
    ...(targetDir ? [`cd ${quoteShellArg(formatTargetDir(targetDir))}`] : []),
    ...(!options.installDependencies ? ['pnpm install'] : []),
    'cp .env.local.example .env',
    'pnpm env:check',
    'pnpm dev',
  ]
}

function formatTargetDir(targetDir) {
  if (!isAbsolute(targetDir)) {
    return targetDir
  }

  const relativeTargetDir = relative(process.cwd(), targetDir)
  return relativeTargetDir && !relativeTargetDir.startsWith('..') ? relativeTargetDir : targetDir
}

function quoteShellArg(value) {
  return /^[A-Za-z0-9_./:@%+=,-]+$/.test(value)
    ? value
    : `'${value.replaceAll('\'', '\'\\\'\'')}'`
}

export function parseCliArgs(argv) {
  const options = {}
  let help = false
  let yes = false

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]

    if (arg === '--help' || arg === '-h') {
      help = true
      continue
    }

    if (arg === '--yes' || arg === '-y') {
      yes = true
      continue
    }

    if (arg === '--name') {
      options.appName = readFlagValue(argv, index, arg)
      index += 1
      continue
    }

    if (arg === '--payment-model') {
      options.paymentModel = readFlagValue(argv, index, arg)
      index += 1
      continue
    }

    if (arg === '--target-dir' || arg === '--dir') {
      options.targetDir = readFlagValue(argv, index, arg)
      index += 1
      continue
    }

    if (arg === '--subscription') {
      options.paymentModel = 'subscription'
      continue
    }

    if (arg === '--one-time') {
      options.paymentModel = 'one-time'
      continue
    }

    if (arg === '--team') {
      options.teamMode = true
      continue
    }

    if (arg === '--solo' || arg === '--no-team') {
      options.teamMode = false
      continue
    }

    if (arg === '--posthog') {
      options.posthog = true
      continue
    }

    if (arg === '--no-posthog') {
      options.posthog = false
      continue
    }

    if (arg === '--sentry') {
      options.sentry = true
      continue
    }

    if (arg === '--no-sentry') {
      options.sentry = false
      continue
    }

    if (arg === '--install') {
      options.installDependencies = true
      continue
    }

    if (arg === '--no-install') {
      options.installDependencies = false
      continue
    }

    if (arg === '--git') {
      options.initializeGit = true
      continue
    }

    if (arg === '--no-git') {
      options.initializeGit = false
      continue
    }

    if (arg.startsWith('--')) {
      throw new Error(`Unknown option: ${arg}`)
    }

    options.appName = options.appName ? `${options.appName} ${arg}` : arg
  }

  return {
    help,
    options,
    yes,
  }
}

function readFlagValue(argv, index, flag) {
  const value = argv[index + 1]

  if (!value || value.startsWith('--')) {
    throw new Error(`Missing value for ${flag}`)
  }

  return value
}

function promptValue(value) {
  if (isCancel(value)) {
    cancel('Project creation cancelled.')
    process.exit(0)
  }

  return value
}

function printProjectSummary(options) {
  console.log('\nSelected stack:')
  console.log(`  Nuxt: Nuxt 4 + Nuxt UI + Tailwind CSS 4`)
  console.log(`  Database: Neon Postgres + Drizzle`)
  console.log(`  Auth: Better Auth + ${options.teamMode ? 'team workspaces' : 'personal workspaces'}`)
  console.log(`  Billing: Stripe ${options.paymentModel === 'subscription' ? 'subscriptions' : 'one-time payments'}`)
  console.log(`  Email: Resend + Maizzle`)
  console.log(`  Analytics: ${options.posthog ? 'PostHog enabled' : 'PostHog skipped'}`)
  console.log(`  Errors: ${options.sentry ? 'Sentry enabled' : 'Sentry skipped'}`)
}

function printHelp() {
  console.log(`create-nuxt-fast [app-name] [options]

Options:
  --name <name>                 App name. Positional names are also supported.
  --target-dir, --dir <path>    Directory to create. Defaults to app slug.
  --payment-model <model>       subscription or one-time.
  --subscription                Shortcut for --payment-model subscription.
  --one-time                    Shortcut for --payment-model one-time.
  --team                        Generate team workspace UI and invitation flow.
  --solo, --no-team             Generate personal workspace UI.
  --posthog, --no-posthog       Toggle PostHog product analytics.
  --sentry, --no-sentry         Toggle Sentry error tracking.
  --install, --no-install       Toggle pnpm install.
  --git, --no-git               Toggle git init.
  --yes, -y                     Use defaults plus provided flags, skip prompts.
  --help, -h                    Show this help.

Examples:
  create-nuxt-fast "Client Portal" --team --one-time
  create-nuxt-fast --name launch-kit --subscription --target-dir ./apps/launch-kit --no-posthog --yes`)
}
