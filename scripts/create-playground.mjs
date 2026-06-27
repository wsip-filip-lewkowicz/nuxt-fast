import { copyFileSync, existsSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { createInterface } from 'node:readline/promises'
import { fileURLToPath } from 'node:url'

const rootDir = fileURLToPath(new URL('..', import.meta.url))
const playgroundDir = join(rootDir, '.playground')
const rawArgs = process.argv.slice(2)
const interactive = rawArgs.includes('--interactive') || rawArgs.includes('-i')
const passthroughArgs = rawArgs.filter(arg => arg !== '--interactive' && arg !== '-i')
const variantArgs = interactive ? await askPlaygroundOptions() : [
  '--name',
  'Nuxt Fast Playground',
  '--subscription',
  '--team',
  '--posthog',
  '--sentry',
]

rmSync(playgroundDir, { force: true, recursive: true })

const forcedArgs = [
  '--target-dir',
  playgroundDir,
  '--no-install',
  '--no-git',
  '--yes',
]

run('node', [
  'packages/create-nuxt-fast/bin/create-nuxt-fast.js',
  ...variantArgs,
  ...passthroughArgs,
  ...forcedArgs,
], rootDir)

const localEnvExample = join(playgroundDir, '.env.local.example')

if (!existsSync(localEnvExample)) {
  console.error('Playground generation did not produce .env.local.example.')
  process.exit(1)
}

copyFileSync(localEnvExample, join(playgroundDir, '.env'))

console.log('\nPlayground wrapper copied .playground/.env from .env.local.example.')
console.log('\nUse these root commands:')
console.log('  pnpm playground:install')
console.log('  pnpm playground:dev')

function run(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    env: process.env,
    stdio: 'inherit',
  })

  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }
}

async function askPlaygroundOptions() {
  if (!process.stdin.isTTY) {
    const answers = readFileSync(0, 'utf8').split(/\r?\n/)
    const readAnswer = defaultValue => (answers.shift()?.trim() || defaultValue)
    const appName = readAnswer('Nuxt Fast Playground')
    const paymentModel = readChoice(readAnswer('subscription'), ['subscription', 'one-time'], 'Payment model')
    const teamMode = readBoolean(readAnswer('yes'), true)
    const posthog = readBoolean(readAnswer('yes'), true)
    const sentry = readBoolean(readAnswer('yes'), true)

    return buildVariantArgs({ appName, paymentModel, posthog, sentry, teamMode })
  }

  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  })

  try {
    const appName = await ask(rl, 'App name', 'Nuxt Fast Playground')
    const paymentModel = await askChoice(rl, 'Payment model', ['subscription', 'one-time'], 'subscription')
    const teamMode = await askBoolean(rl, 'Use team workspaces?', true)
    const posthog = await askBoolean(rl, 'Add product analytics with PostHog?', true)
    const sentry = await askBoolean(rl, 'Add error tracking with Sentry?', true)

    return buildVariantArgs({ appName, paymentModel, posthog, sentry, teamMode })
  }
  finally {
    rl.close()
  }
}

function buildVariantArgs(options) {
  return [
    '--name',
    options.appName,
    options.paymentModel === 'subscription' ? '--subscription' : '--one-time',
    options.teamMode ? '--team' : '--solo',
    options.posthog ? '--posthog' : '--no-posthog',
    options.sentry ? '--sentry' : '--no-sentry',
  ]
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
    console.error(`Expected one of ${choices.join(', ')} for ${label}.`)
    process.exit(1)
  }

  return value
}

function readBoolean(value, defaultValue) {
  if (!value) {
    return defaultValue
  }

  return ['y', 'yes', 'true', '1'].includes(value.trim().toLowerCase())
}

function readChoice(value, choices, label) {
  if (choices.includes(value)) {
    return value
  }

  console.error(`Expected one of ${choices.join(', ')} for ${label}.`)
  process.exit(1)
}
