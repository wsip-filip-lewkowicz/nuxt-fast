import { copyFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const rootDir = fileURLToPath(new URL('..', import.meta.url))
const playgroundDir = join(rootDir, '.playground')
const passthroughArgs = process.argv.slice(2)

rmSync(playgroundDir, { force: true, recursive: true })

run('node', [
  'packages/create-nuxt-fast/bin/create-nuxt-fast.js',
  '--name',
  'Nuxt Fast Playground',
  '--subscription',
  '--team',
  '--posthog',
  '--sentry',
  ...passthroughArgs,
  '--target-dir',
  playgroundDir,
  '--no-install',
  '--no-git',
  '--yes',
], rootDir)

copyFileSync(join(playgroundDir, '.env.local.example'), join(playgroundDir, '.env'))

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
