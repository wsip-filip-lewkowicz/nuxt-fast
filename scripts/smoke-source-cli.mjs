import { existsSync, mkdirSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const rootDir = fileURLToPath(new URL('..', import.meta.url))
const rootPackageJson = JSON.parse(readFileSync(join(rootDir, 'package.json'), 'utf8'))
const tempDir = mkdtempSync(join(tmpdir(), 'nuxt-fast-source-cli-'))
const packDir = join(tempDir, 'pack')
const appDir = join(tempDir, 'source-cli-smoke')

mkdirSync(packDir, { recursive: true })

run('pnpm', [
  'pack',
  '--pack-destination',
  packDir,
], rootDir)

const tarballName = `${rootPackageJson.name}-${rootPackageJson.version ?? '0.0.0'}.tgz`
const tarballPath = join(packDir, tarballName)
assertFile(tarballPath)

run('pnpm', [
  'dlx',
  tarballPath,
  '--name',
  'Source CLI Smoke',
  '--target-dir',
  appDir,
  '--yes',
  '--no-install',
  '--no-git',
  '--no-billing',
  '--solo',
  '--no-posthog',
  '--no-sentry',
], tempDir)

assertFile(join(appDir, 'package.json'))
assertFile(join(appDir, 'README.md'))
assertFile(join(appDir, 'server/api/projects/index.get.ts'))

if (existsSync(join(appDir, 'server/api/stripe/webhook.post.ts'))) {
  fail('Expected source CLI smoke app to skip Stripe when --no-billing is used.')
}

const packageJson = JSON.parse(readFileSync(join(appDir, 'package.json'), 'utf8'))
if (packageJson.name !== 'source-cli-smoke') {
  fail(`Expected generated package name source-cli-smoke, got ${packageJson.name}.`)
}

console.log(`Source CLI smoke passed: ${appDir}`)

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
