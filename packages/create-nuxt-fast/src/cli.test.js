import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { getProjectNextSteps, parseCliArgs, resolveOptions } from './cli.js'

describe('parseCliArgs', () => {
  it('parses positional app names and variant flags', () => {
    const parsed = parseCliArgs([
      'Client',
      'Portal',
      '--team',
      '--one-time',
      '--no-posthog',
      '--sentry',
    ])

    assert.equal(parsed.options.appName, 'Client Portal')
    assert.equal(parsed.options.billingProvider, 'stripe')
    assert.equal(parsed.options.paymentModel, 'one-time')
    assert.equal(parsed.options.teamMode, true)
    assert.equal(parsed.options.posthog, false)
    assert.equal(parsed.options.sentry, true)
  })

  it('parses named options without adding flag values to the app name', () => {
    const parsed = parseCliArgs([
      '--name',
      'Launch Kit',
      '--payment-model',
      'subscription',
      '--billing',
      'none',
      '--target-dir',
      './apps/launch-kit',
      '--solo',
      '--no-install',
      '--no-git',
      '--yes',
    ])

    assert.equal(parsed.yes, true)
    assert.equal(parsed.options.appName, 'Launch Kit')
    assert.equal(parsed.options.targetDir, './apps/launch-kit')
    assert.equal(parsed.options.billingProvider, 'none')
    assert.equal(parsed.options.paymentModel, 'subscription')
    assert.equal(parsed.options.teamMode, false)
    assert.equal(parsed.options.installDependencies, false)
    assert.equal(parsed.options.initializeGit, false)
  })

  it('parses target directory aliases', () => {
    assert.equal(parseCliArgs(['--target-dir', 'custom']).options.targetDir, 'custom')
    assert.equal(parseCliArgs(['--dir', 'custom']).options.targetDir, 'custom')
  })

  it('ignores argument separators forwarded by package managers', () => {
    const parsed = parseCliArgs(['--', 'Client Portal', '--no-install'])

    assert.equal(parsed.options.appName, 'Client Portal')
    assert.equal(parsed.options.installDependencies, false)
  })

  it('parses billing provider shortcuts', () => {
    assert.equal(parseCliArgs(['--stripe']).options.billingProvider, 'stripe')
    assert.equal(parseCliArgs(['--no-stripe']).options.billingProvider, 'none')
    assert.equal(parseCliArgs(['--no-billing']).options.billingProvider, 'none')
  })

  it('rejects unknown flags and missing values', () => {
    assert.throws(() => parseCliArgs(['--database', 'neon']), /Unknown option/)
    assert.throws(() => parseCliArgs(['--name']), /Missing value/)
    assert.throws(() => parseCliArgs(['--target-dir']), /Missing value/)
  })
})

describe('resolveOptions', () => {
  it('uses install and git defaults in yes mode', async () => {
    const options = await resolveOptions(parseCliArgs([
      '--name',
      'Launch Kit',
      '--yes',
    ]))

    assert.equal(options.installDependencies, true)
    assert.equal(options.initializeGit, true)
  })

  it('keeps explicit install and git flags in yes mode', async () => {
    const options = await resolveOptions(parseCliArgs([
      '--name',
      'Launch Kit',
      '--install',
      '--git',
      '--yes',
    ]))

    assert.equal(options.installDependencies, true)
    assert.equal(options.initializeGit, true)
  })

  it('keeps explicit no-install and no-git flags in yes mode', async () => {
    const options = await resolveOptions(parseCliArgs([
      '--name',
      'Launch Kit',
      '--no-install',
      '--no-git',
      '--yes',
    ]))

    assert.equal(options.installDependencies, false)
    assert.equal(options.initializeGit, false)
  })
})

describe('getProjectNextSteps', () => {
  it('starts generated projects from the local smoke-test env example', () => {
    assert.deepEqual(getProjectNextSteps({ installDependencies: true }, '/tmp/client-portal'), [
      'cd /tmp/client-portal',
      'cp .env.local.example .env',
      'pnpm env:check',
      'pnpm dev',
    ])
  })

  it('includes install when dependencies were skipped', () => {
    assert.deepEqual(getProjectNextSteps({ installDependencies: false }, '/tmp/client-portal'), [
      'cd /tmp/client-portal',
      'pnpm install',
      'cp .env.local.example .env',
      'pnpm env:check',
      'pnpm dev',
    ])
  })

  it('quotes next-step directories with shell-sensitive characters', () => {
    assert.equal(getProjectNextSteps({ installDependencies: true }, '/tmp/client portal')[0], 'cd \'/tmp/client portal\'')
  })
})
