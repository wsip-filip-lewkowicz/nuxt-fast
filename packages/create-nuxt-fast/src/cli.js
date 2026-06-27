import process from 'node:process'
import { createInterface } from 'node:readline/promises'
import { generateProject } from './generator.js'
import { defaultOptions, normalizeOptions } from './config.js'

export async function run(argv = process.argv.slice(2)) {
  try {
    const options = await resolveOptions(argv)
    const result = await generateProject(options)

    console.log(`\nCreated ${result.projectName} in ${result.targetDir}`)
    console.log('\nNext steps:')

    if (!options.installDependencies) {
      console.log('  pnpm install')
    }

    console.log('  cp .env.example .env')
    console.log('  pnpm dev')
  }
  catch (error) {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  }
}

async function resolveOptions(argv) {
  const nonFlagArgs = argv.filter(arg => !arg.startsWith('--'))
  const targetArg = nonFlagArgs.join(' ')

  if (argv.includes('--yes')) {
    return normalizeOptions({
      appName: targetArg || defaultOptions.appName,
      installDependencies: false,
      initializeGit: false,
    })
  }

  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  })

  try {
    const appName = await ask(rl, 'App name', targetArg || defaultOptions.appName)
    const paymentModel = await askChoice(rl, 'Payment model', ['subscription', 'one-time'], defaultOptions.paymentModel)
    const teamMode = await askBoolean(rl, 'Will this product support teams?', defaultOptions.teamMode)
    const posthog = await askBoolean(rl, 'Add product analytics with PostHog?', defaultOptions.posthog)
    const sentry = await askBoolean(rl, 'Add error tracking with Sentry?', defaultOptions.sentry)
    const installDependencies = await askBoolean(rl, 'Install dependencies with pnpm?', defaultOptions.installDependencies)
    const initializeGit = await askBoolean(rl, 'Initialize a git repository?', defaultOptions.initializeGit)

    return normalizeOptions({
      appName,
      paymentModel,
      teamMode,
      posthog,
      sentry,
      installDependencies,
      initializeGit,
    })
  }
  finally {
    rl.close()
  }
}

async function ask(rl, label, defaultValue) {
  const answer = await rl.question(`${label} (${defaultValue}): `)
  return answer.trim() || defaultValue
}

async function askBoolean(rl, label, defaultValue) {
  const suffix = defaultValue ? 'Y/n' : 'y/N'
  const answer = await rl.question(`${label} (${suffix}): `)
  const value = answer.trim().toLowerCase()

  if (!value) {
    return defaultValue
  }

  return ['y', 'yes', 'true', '1'].includes(value)
}

async function askChoice(rl, label, choices, defaultValue) {
  const answer = await rl.question(`${label} (${choices.join('/')} | ${defaultValue}): `)
  const value = answer.trim() || defaultValue

  if (!choices.includes(value)) {
    throw new Error(`Expected one of ${choices.join(', ')} for ${label}`)
  }

  return value
}
