import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { generateProject, render } from './generator.js'

describe('render', () => {
  it('replaces template placeholders', () => {
    assert.equal(render('Hello {{name}}', { name: 'Nuxt Fast' }), 'Hello Nuxt Fast')
  })

  it('fails on missing placeholders', () => {
    assert.throws(() => render('{{missing}}', {}), /Missing template value/)
  })
})

describe('generateProject', () => {
  it('generates selected variants into a flat Nuxt project', async () => {
    const cwd = process.cwd()
    const tempDir = await mkdtemp(join(tmpdir(), 'nuxt-fast-'))

    try {
      process.chdir(tempDir)

      await generateProject({
        appName: 'Client Portal',
        paymentModel: 'one-time',
        teamMode: true,
        posthog: false,
        sentry: true,
        installDependencies: false,
        initializeGit: false,
      })

      const projectDir = join(tempDir, 'client-portal')
      const packageJson = await readFile(join(projectDir, 'package.json'), 'utf8')
      const paymentModel = await readFile(join(projectDir, 'server/billing/payment-model.ts'), 'utf8')
      const readme = await readFile(join(projectDir, 'README.md'), 'utf8')
      const membersPage = await readFile(join(projectDir, 'app/pages/app/members.vue'), 'utf8')
      const sentryExample = await readFile(join(projectDir, '.env.sentry.example'), 'utf8')

      assert.match(packageJson, /"name": "client-portal"/)
      assert.match(paymentModel, /one-time/)
      assert.match(readme, /team workspaces/)
      assert.match(membersPage, /Invite teammates/)
      assert.match(sentryExample, /SENTRY_DSN/)
      await assert.rejects(readFile(join(projectDir, '.env.posthog.example'), 'utf8'))
    }
    finally {
      process.chdir(cwd)
      await rm(tempDir, { force: true, recursive: true })
    }
  })
})
