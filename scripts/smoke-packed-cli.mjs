import { existsSync, mkdirSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const rootDir = fileURLToPath(new URL('..', import.meta.url))
const packageJson = JSON.parse(readFileSync(join(rootDir, 'packages/create-nuxt-fast/package.json'), 'utf8'))
const tempDir = mkdtempSync(join(tmpdir(), 'nuxt-fast-packed-cli-'))
const packDir = join(tempDir, 'pack')
const appDir = join(tempDir, 'packed-cli-smoke')

mkdirSync(packDir, { recursive: true })

run('pnpm', [
  '--dir',
  'packages/create-nuxt-fast',
  'pack',
  '--pack-destination',
  packDir,
], rootDir)

const tarballName = `${packageJson.name.replace(/^@/, '').replaceAll('/', '-')}-${packageJson.version}.tgz`
const tarballPath = join(packDir, tarballName)
assertFile(tarballPath)

run('pnpm', [
  'dlx',
  tarballPath,
  '--name',
  'Packed CLI Smoke',
  '--target-dir',
  appDir,
  '--yes',
  '--no-install',
  '--no-git',
  '--one-time',
  '--team',
  '--no-posthog',
  '--no-sentry',
], tempDir)

assertFile(join(appDir, 'package.json'))
assertFile(join(appDir, 'README.md'))
assertFile(join(appDir, 'app/pages/app/members.vue'))
assertFile(join(appDir, 'server/billing/payment-model.ts'))
assertFile(join(appDir, 'server/auth/billing-roles.ts'))

if (existsSync(join(appDir, '.git'))) {
  fail('Expected --no-git to skip git initialization.')
}

if (existsSync(join(appDir, 'pnpm-lock.yaml'))) {
  fail('Expected --no-install to skip dependency installation and lockfile creation.')
}

const readme = readFileSync(join(appDir, 'README.md'), 'utf8')
if (!readme.includes('First 15 Minutes')) {
  fail('Expected generated README to include first-run guidance.')
}

const paymentModel = readFileSync(join(appDir, 'server/billing/payment-model.ts'), 'utf8')
if (!paymentModel.includes("mode: 'payment'")) {
  fail('Expected packed CLI smoke app to use one-time Stripe checkout mode.')
}

console.log(`Packed CLI smoke passed: ${appDir}`)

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

function assertFile(path) {
  if (!existsSync(path)) {
    fail(`Expected file to exist: ${path}`)
  }
}

function fail(message) {
  console.error(message)
  process.exit(1)
}
