import { copyFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const rootDir = fileURLToPath(new URL('..', import.meta.url))
const tempDir = mkdtempSync(join(tmpdir(), 'nuxt-fast-release-'))
const appDir = join(tempDir, 'release-smoke')

run('node', [
  'packages/create-nuxt-fast/bin/create-nuxt-fast.js',
  '--name',
  'release-smoke',
  '--subscription',
  '--team',
  '--posthog',
  '--sentry',
  '--no-install',
  '--git',
  '--target-dir',
  appDir,
  '--yes',
], rootDir)

const branch = readCommand('git', ['branch', '--show-current'], appDir).trim()
if (branch !== 'main') {
  console.error(`Expected generated git branch to be main, got ${branch || '(empty)'}.`)
  process.exit(1)
}

const ignoredEnvExamples = readCommand('git', [
  'check-ignore',
  '.env.example',
  '.env.local.example',
  '.env.posthog.example',
  '.env.sentry.example',
], appDir, { allowFailure: true }).trim()
if (ignoredEnvExamples) {
  console.error(`Expected generated env examples to be tracked, but Git ignores:\n${ignoredEnvExamples}`)
  process.exit(1)
}

run('pnpm', ['install', '--ignore-scripts'], appDir)
copyFileSync(join(appDir, '.env.local.example'), join(appDir, '.env'))

expectFailure(
  'production env check with local placeholders',
  'pnpm',
  ['env:check'],
  appDir,
  { NODE_ENV: 'production' },
)

expectFailure(
  'database check with local placeholder URL',
  'pnpm',
  ['db:check'],
  appDir,
)

run('pnpm', ['exec', 'nuxt', 'prepare'], appDir)

expectFailure(
  'migration check before pnpm db:generate',
  'node',
  ['./scripts/check-migrations.mjs'],
  appDir,
)

run('pnpm', ['lint'], appDir)
run('pnpm', ['typecheck'], appDir)
run('pnpm', ['test'], appDir)
run('pnpm', ['build:ci'], appDir)

console.log(`Generated smoke app passed: ${appDir}`)

function run(command, args, cwd, extraEnv = {}) {
  const result = spawnSync(command, args, {
    cwd,
    env: {
      ...process.env,
      ...extraEnv,
    },
    stdio: 'inherit',
  })

  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }
}

function readCommand(command, args, cwd, options = {}) {
  const { allowFailure = false, env = {} } = options
  const result = spawnSync(command, args, {
    cwd,
    env: {
      ...process.env,
      ...env,
    },
    encoding: 'utf8',
  })

  if (!allowFailure && result.status !== 0) {
    console.error(result.stderr.trim())
    process.exit(result.status ?? 1)
  }

  return result.stdout
}

function expectFailure(label, command, args, cwd, extraEnv = {}) {
  const result = spawnSync(command, args, {
    cwd,
    env: {
      ...process.env,
      ...extraEnv,
    },
    stdio: 'inherit',
  })

  if (result.status === 0) {
    console.error(`Expected ${label} to fail.`)
    process.exit(1)
  }
}
