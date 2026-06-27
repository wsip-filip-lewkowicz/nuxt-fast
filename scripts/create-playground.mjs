import { copyFileSync, existsSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const rootDir = fileURLToPath(new URL('..', import.meta.url))
const playgroundDir = join(rootDir, '.playground')
const rawArgs = process.argv.slice(2)
const interactive = rawArgs.includes('--interactive') || rawArgs.includes('-i')
const passthroughArgs = rawArgs.filter(arg => arg !== '--interactive' && arg !== '-i')
const defaultArgs = interactive
  ? []
  : [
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
  ...(interactive ? [] : ['--yes']),
]

run('node', [
  'packages/create-nuxt-fast/bin/create-nuxt-fast.js',
  ...defaultArgs,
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
