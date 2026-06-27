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
  '--no-git',
  '--target-dir',
  appDir,
  '--yes',
], rootDir)

run('pnpm', ['install', '--ignore-scripts'], appDir)
copyFileSync(join(appDir, '.env.local.example'), join(appDir, '.env'))

expectFailure(
  'production env check with local placeholders',
  'pnpm',
  ['env:check'],
  appDir,
  { NODE_ENV: 'production' },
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
