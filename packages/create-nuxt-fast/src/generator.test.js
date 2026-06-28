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
      const authConfig = await readFile(join(projectDir, 'server/auth/index.ts'), 'utf8')
      const authSecurity = await readFile(join(projectDir, 'server/auth/security.ts'), 'utf8')
      const authSecurityTest = await readFile(join(projectDir, 'server/auth/security.test.ts'), 'utf8')
      const authClient = await readFile(join(projectDir, 'app/utils/auth-client.ts'), 'utf8')
      const cnUtil = await readFile(join(projectDir, 'app/utils/cn.ts'), 'utf8')
      const cnUtilTest = await readFile(join(projectDir, 'app/utils/cn.test.ts'), 'utf8')
      const appConfig = await readFile(join(projectDir, 'app/app.config.ts'), 'utf8')
      const authValidation = await readFile(join(projectDir, 'app/utils/auth-validation.ts'), 'utf8')
      const authValidationTest = await readFile(join(projectDir, 'app/utils/auth-validation.test.ts'), 'utf8')
      const appLayout = await readFile(join(projectDir, 'app/layouts/app.vue'), 'utf8')
      const settingsPage = await readFile(join(projectDir, 'app/pages/app/settings.vue'), 'utf8')
      const authMiddleware = await readFile(join(projectDir, 'app/middleware/auth.ts'), 'utf8')
      const authRoute = await readFile(join(projectDir, 'server/api/auth/[...all].ts'), 'utf8')
      const checkoutRoute = await readFile(join(projectDir, 'server/api/billing/checkout.post.ts'), 'utf8')
      const healthRoute = await readFile(join(projectDir, 'server/api/health.get.ts'), 'utf8')
      const readyRoute = await readFile(join(projectDir, 'server/api/ready.get.ts'), 'utf8')
      const projectListRoute = await readFile(join(projectDir, 'server/api/projects/index.get.ts'), 'utf8')
      const rateLimit = await readFile(join(projectDir, 'server/security/rate-limit.ts'), 'utf8')
      const rateLimitStore = await readFile(join(projectDir, 'server/security/rate-limit-store.ts'), 'utf8')
      const rateLimitTest = await readFile(join(projectDir, 'server/security/rate-limit.test.ts'), 'utf8')
      const dbClient = await readFile(join(projectDir, 'server/db/client.ts'), 'utf8')
      const envSchema = await readFile(join(projectDir, 'server/config/schema.ts'), 'utf8')
      const envTest = await readFile(join(projectDir, 'server/config/env.test.ts'), 'utf8')
      const dbSchema = await readFile(join(projectDir, 'server/db/schema.ts'), 'utf8')
      const workspace = await readFile(join(projectDir, 'server/auth/workspace.ts'), 'utf8')
      const workspaceNamesTest = await readFile(join(projectDir, 'server/auth/workspace-names.test.ts'), 'utf8')
      const drizzleConfig = await readFile(join(projectDir, 'drizzle.config.ts'), 'utf8')
      const nuxtConfig = await readFile(join(projectDir, 'nuxt.config.ts'), 'utf8')
      const vercelConfig = await readFile(join(projectDir, 'vercel.json'), 'utf8')
      const paymentModel = await readFile(join(projectDir, 'server/billing/payment-model.ts'), 'utf8')
      const paymentModelTest = await readFile(join(projectDir, 'server/billing/payment-model.test.ts'), 'utf8')
      const webhookEventLog = await readFile(join(projectDir, 'server/billing/webhook-event-log.ts'), 'utf8')
      const webhookEventsTest = await readFile(join(projectDir, 'server/billing/webhook-events.test.ts'), 'utf8')
      const webhooks = await readFile(join(projectDir, 'server/billing/webhooks.ts'), 'utf8')
      const projectCreateRoute = await readFile(join(projectDir, 'server/api/projects/index.post.ts'), 'utf8')
      const billingRoles = await readFile(join(projectDir, 'server/auth/billing-roles.ts'), 'utf8')
      const projectGuard = await readFile(join(projectDir, 'server/auth/guards.ts'), 'utf8')
      const projectGuardTest = await readFile(join(projectDir, 'server/auth/guards.test.ts'), 'utf8')
      const meRoute = await readFile(join(projectDir, 'server/api/me.get.ts'), 'utf8')
      const appIndexPage = await readFile(join(projectDir, 'app/pages/app/index.vue'), 'utf8')
      const pricingPage = await readFile(join(projectDir, 'app/pages/pricing.vue'), 'utf8')
      const checkoutComposable = await readFile(join(projectDir, 'app/composables/useCheckout.ts'), 'utf8')
      const signInPage = await readFile(join(projectDir, 'app/pages/sign-in.vue'), 'utf8')
      const signUpPage = await readFile(join(projectDir, 'app/pages/sign-up.vue'), 'utf8')
      const stripeWebhook = await readFile(join(projectDir, 'server/api/stripe/webhook.post.ts'), 'utf8')
      const readme = await readFile(join(projectDir, 'README.md'), 'utf8')
      const gitignore = await readFile(join(projectDir, '.gitignore'), 'utf8')
      const envExample = await readFile(join(projectDir, '.env.example'), 'utf8')
      const localEnvExample = await readFile(join(projectDir, '.env.local.example'), 'utf8')
      const membersPage = await readFile(join(projectDir, 'app/pages/app/members.vue'), 'utf8')
      const acceptInvitationPage = await readFile(
        join(projectDir, 'app/pages/accept-invitation/[id].vue'),
        'utf8',
      )
      const invitationEmail = await readFile(join(projectDir, 'server/email/workspace-invitations.ts'), 'utf8')
      const maizzleSource = await readFile(join(projectDir, 'emails/source/workspace-invitation.html'), 'utf8')
      const generatedEmail = await readFile(join(projectDir, 'server/emails/generated/workspace-invitation.ts'), 'utf8')
      const sentryExample = await readFile(join(projectDir, '.env.sentry.example'), 'utf8')
      const envCheckScript = await readFile(join(projectDir, 'scripts/check-env.mjs'), 'utf8')
      const migrationCheckScript = await readFile(join(projectDir, 'scripts/check-migrations.mjs'), 'utf8')
      const ciEnvScript = await readFile(join(projectDir, 'scripts/with-ci-env.mjs'), 'utf8')
      const ciWorkflow = await readFile(join(projectDir, '.github/workflows/ci.yml'), 'utf8')

      assert.match(authConfig, /organization\(/)
      assert.match(authConfig, /useSecureCookies/)
      assert.match(authConfig, /createPersonalWorkspaceForUser/)
      assert.match(authConfig, /sendInvitationEmail/)
      assert.match(authSecurity, /NODE_ENV/)
      assert.match(authSecurityTest, /uses secure cookies in production/)
      assert.match(authClient, /organizationClient/)
      assert.match(cnUtil, /twMerge\(clsx\(inputs\)\)/)
      assert.match(cnUtilTest, /merges conditional Tailwind classes/)
      assert.match(appConfig, /primary: 'emerald'/)
      assert.match(authValidation, /signUpSchema/)
      assert.match(authValidation, /z\.string\(\)\.trim\(\)\.email/)
      assert.match(authValidationTest, /validates sign-in credentials with zod/)
      assert.match(appLayout, /Sign out/)
      assert.match(appLayout, /\/app\/members/)
      assert.match(appLayout, /\/app\/settings/)
      assert.match(appLayout, /activeWorkspace/)
      assert.match(appLayout, /overflow-x-auto/)
      assert.match(settingsPage, /Workspace settings/)
      assert.match(settingsPage, /Inspect the account model/)
      assert.match(settingsPage, /Activate billing/)
      assert.match(settingsPage, /canManageBilling/)
      assert.match(settingsPage, /Ask an owner or admin to manage billing/)
      assert.match(settingsPage, /Manage members/)
      assert.match(authMiddleware, /navigateTo\('\/sign-in'\)/)
      assert.match(authRoute, /auth\.handler/)
      assert.match(checkoutRoute, /createWorkspaceCheckoutSession/)
      assert.match(checkoutRoute, /requireBillingManager/)
      assert.match(checkoutRoute, /assertRateLimit/)
      assert.match(healthRoute, /ok: true/)
      assert.match(readyRoute, /select 1 as ok/)
      assert.match(readyRoute, /statusCode: 503/)
      assert.match(projectListRoute, /projects\.list/)
      assert.match(rateLimit, /X-RateLimit-Remaining/)
      assert.match(rateLimit, /rate-limit-store/)
      assert.match(rateLimitStore, /consumeRateLimit/)
      assert.match(rateLimitTest, /resets the bucket/)
      assert.match(dbClient, /drizzle-orm\/neon-serverless/)
      assert.match(dbClient, /webSocketConstructor/)
      assert.match(dbClient, /export const pool/)
      assert.match(envSchema, /serverEnvSchema/)
      assert.match(envSchema, /DATABASE_URL: z\.string\(\)\.url\(\)/)
      assert.match(envTest, /requires a strong Better Auth secret/)
      assert.match(envTest, /requires a URL-shaped database connection string/)
      assert.match(projectCreateRoute, /requireActiveEntitlement/)
      assert.match(projectCreateRoute, /projects\.create/)
      assert.match(projectGuard, /requireWorkspaceMembership/)
      assert.match(projectGuard, /canManageBilling/)
      assert.match(billingRoles, /role === 'owner'/)
      assert.match(billingRoles, /role === 'admin'/)
      assert.match(projectGuardTest, /allows owners and admins to manage billing/)
      assert.match(projectGuardTest, /does not allow regular members to manage billing/)
      assert.match(workspace, /getInitialWorkspaceId\(user\.id\)/)
      assert.match(workspace, /db\.transaction/)
      assert.match(workspaceNamesTest, /Personal Workspace/)
      assert.match(meRoute, /activeWorkspace/)
      assert.match(meRoute, /listUserWorkspaces/)
      assert.match(meRoute, /createPersonalWorkspaceForUser/)
      assert.match(meRoute, /if \(!workspaces\.length\)/)
      assert.match(meRoute, /getEntitlement/)
      assert.match(appIndexPage, /No projects yet/)
      assert.match(appIndexPage, /canManageBilling/)
      assert.match(appIndexPage, /id="project-name"/)
      assert.match(pricingPage, /handleCheckout/)
      assert.match(pricingPage, /Included launch paths/)
      assert.match(pricingPage, /authClient\.getSession/)
      assert.doesNotMatch(pricingPage, /useFetch<MeResponse>\('\/api\/me'/)
      assert.match(pricingPage, /canManageBilling/)
      assert.match(pricingPage, /one time/)
      assert.match(checkoutComposable, /\/api\/billing\/checkout/)
      assert.match(signInPage, /Continue to your workspace/)
      assert.match(signInPage, /UForm/)
      assert.match(signInPage, /signInSchema/)
      assert.match(signInPage, /color="neutral"/)
      assert.match(signUpPage, /signUp\.email/)
      assert.match(signUpPage, /Create the first workspace/)
      assert.match(signUpPage, /signUpSchema/)
      assert.match(stripeWebhook, /constructEvent/)
      assert.match(dbSchema, /stripeCustomerId/)
      assert.match(dbSchema, /export const entitlement/)
      assert.match(dbSchema, /export const stripeWebhookEvent/)
      assert.match(dbSchema, /export const project/)
      assert.match(drizzleConfig, /dialect: 'postgresql'/)
      assert.match(packageJson, /"name": "client-portal"/)
      assert.match(packageJson, /"packageManager": "pnpm@11\.7\.0"/)
      assert.match(packageJson, /"db:generate"/)
      assert.match(packageJson, /"db:check"/)
      assert.match(packageJson, /"db:migrations:check"/)
      assert.match(packageJson, /pnpm db:check && pnpm db:migrations:check && drizzle-kit migrate/)
      assert.match(packageJson, /"env:check"/)
      assert.match(packageJson, /"build:ci"/)
      assert.match(packageJson, /\*\.{js,mjs,cjs,ts,vue,json,jsonc,md,yml,yaml}/)
      assert.match(packageJson, /"@iconify-json\/lucide"/)
      assert.match(packageJson, /"@sentry\/nuxt"/)
      assert.match(packageJson, /"@vueuse\/core"/)
      assert.match(packageJson, /"clsx"/)
      assert.match(packageJson, /"tailwind-merge"/)
      assert.match(packageJson, /"ws"/)
      assert.match(nuxtConfig, /@sentry\/nuxt\/module/)
      assert.match(nuxtConfig, /sentrySourceMapsEnabled/)
      assert.match(nuxtConfig, /SENTRY_AUTH_TOKEN/)
      assert.match(nuxtConfig, /sourcemap: sentrySourceMapsEnabled \? \{ client: 'hidden' \} : false/)
      assert.match(nuxtConfig, /disable: !sentrySourceMapsEnabled/)
      assert.match(nuxtConfig, /X-Frame-Options/)
      assert.match(nuxtConfig, /Permissions-Policy/)
      assert.match(nuxtConfig, /better-auth\/vue/)
      assert.match(nuxtConfig, /better-auth\/client\/plugins/)
      assert.match(nuxtConfig, /'zod'/)
      assert.match(nuxtConfig, /colorMode: false/)
      assert.match(vercelConfig, /"framework": "nuxtjs"/)
      assert.match(vercelConfig, /"buildCommand": "pnpm build"/)
      assert.match(paymentModel, /one-time/)
      assert.match(paymentModel, /mode: 'payment'/)
      assert.match(paymentModel, /normalizeCheckoutReturnPath/)
      assert.match(paymentModelTest, /builds Stripe checkout params/)
      assert.match(paymentModelTest, /normalizes checkout return paths/)
      assert.match(webhookEventLog, /claimStripeWebhookEvent/)
      assert.match(webhookEventsTest, /rejects checkout sessions without organization metadata/)
      assert.match(webhooks, /completeStripeWebhookEvent/)
      assert.match(readme, /team workspaces/)
      assert.match(readme, /Vercel Deploy Checklist/)
      assert.match(readme, /First 15 Minutes/)
      assert.match(readme, /Smoke-test the UI shell and build pipeline/)
      assert.match(readme, /Test the real auth, workspace, billing, and email flow/)
      assert.match(readme, /Copy the `whsec_\.\.\.` value from `stripe listen`/)
      assert.match(readme, /production\/provider-backed template/)
      assert.match(readme, /Commit the generated `pnpm-lock\.yaml`/)
      assert.match(readme, /pnpm db:check/)
      assert.match(readme, /pnpm db:migrations:check/)
      assert.match(readme, /NODE_ENV=production pnpm env:check/)
      assert.match(readme, /CI And Build Smoke/)
      assert.match(readme, /frozen-lockfile/)
      assert.match(readme, /\/api\/health/)
      assert.match(readme, /\/api\/ready/)
      assert.match(readme, /Security Baseline/)
      assert.match(readme, /server\/security\/rate-limit\.ts/)
      assert.match(readme, /app\/layouts\/app\.vue/)
      assert.match(readme, /Generated tests cover/)
      assert.match(readme, /\.env\.local\.example/)
      assert.match(readme, /stripe listen --forward-to localhost:3000\/api\/stripe\/webhook/)
      assert.match(readme, /owner or admin role/)
      assert.match(readme, /Duplicate completed events/)
      assert.match(gitignore, /!\.env\.\*\.example/)
      assert.match(envExample, /https:\/\/your-domain\.com/)
      assert.doesNotMatch(envExample, /BETTER_AUTH_URL="http:\/\/localhost:3000"/)
      assert.match(localEnvExample, /sk_test_local_dummy/)
      assert.match(localEnvExample, /BETTER_AUTH_URL="http:\/\/localhost:3000"/)
      assert.match(localEnvExample, /pnpm db:check/)
      assert.match(readme, /Team mode adds/)
      assert.match(readme, /Sentry/)
      assert.match(readme, /SENTRY_ORG/)
      assert.match(membersPage, /Invite teammates/)
      assert.match(membersPage, /layout: 'app'/)
      assert.match(membersPage, /inviteMember/)
      assert.match(membersPage, /canInviteMembers/)
      assert.match(membersPage, /Read-only access/)
      assert.match(membersPage, /Ask an owner or admin to invite teammates/)
      assert.match(membersPage, /id="invite-email"/)
      assert.match(membersPage, /:disabled="!inviteEmail \|\| !canInviteMembers"/)
      assert.match(appIndexPage, /layout: 'app'/)
      assert.match(appIndexPage, /onMounted/)
      assert.match(appIndexPage, /checkout completed/i)
      assert.match(acceptInvitationPage, /acceptInvitation/)
      assert.match(acceptInvitationPage, /redirect/)
      assert.match(invitationEmail, /sendWorkspaceInvitationEmail/)
      assert.match(maizzleSource, /%%INVITE_URL%%/)
      assert.match(generatedEmail, /%%WORKSPACE_NAME%%/)
      assert.match(sentryExample, /SENTRY_DSN/)
      assert.match(sentryExample, /SENTRY_ORG/)
      assert.match(sentryExample, /SENTRY_PROJECT/)
      assert.match(sentryExample, /SENTRY_AUTH_TOKEN/)
      assert.match(envCheckScript, /process\.loadEnvFile/)
      assert.match(envCheckScript, /must use HTTPS in production/)
      assert.match(envCheckScript, /replace DATABASE_URL with a real Neon Postgres URL/)
      assert.match(envCheckScript, /isPlaceholderDatabaseUrl/)
      assert.match(envCheckScript, /select 1 as ok/)
      assert.match(migrationCheckScript, /No Drizzle migrations found/)
      assert.match(migrationCheckScript, /_journal\.json/)
      assert.match(ciEnvScript, /sk_test_ci_dummy/)
      assert.match(ciWorkflow, /- prd/)
      assert.doesNotMatch(ciWorkflow, /- main/)
      assert.match(ciWorkflow, /pnpm build:ci/)
      await assert.rejects(readFile(join(projectDir, '.env.posthog.example'), 'utf8'))
    }
    finally {
      process.chdir(cwd)
      await rm(tempDir, { force: true, recursive: true })
    }
  })

  it('generates a billing-free project when Stripe is disabled', async () => {
    const cwd = process.cwd()
    const tempDir = await mkdtemp(join(tmpdir(), 'nuxt-fast-'))

    try {
      process.chdir(tempDir)

      await generateProject({
        appName: 'Internal Tool',
        billingProvider: 'none',
        installDependencies: false,
        initializeGit: false,
        posthog: true,
        sentry: true,
      })

      const projectDir = join(tempDir, 'internal-tool')
      const packageJson = JSON.parse(await readFile(join(projectDir, 'package.json'), 'utf8'))
      const nuxtConfig = await readFile(join(projectDir, 'nuxt.config.ts'), 'utf8')
      const envExample = await readFile(join(projectDir, '.env.example'), 'utf8')
      const localEnvExample = await readFile(join(projectDir, '.env.local.example'), 'utf8')
      const envSchema = await readFile(join(projectDir, 'server/config/schema.ts'), 'utf8')
      const envTest = await readFile(join(projectDir, 'server/config/env.test.ts'), 'utf8')
      const ciEnvScript = await readFile(join(projectDir, 'scripts/with-ci-env.mjs'), 'utf8')
      const dbSchema = await readFile(join(projectDir, 'server/db/schema.ts'), 'utf8')
      const guards = await readFile(join(projectDir, 'server/auth/guards.ts'), 'utf8')
      const meRoute = await readFile(join(projectDir, 'server/api/me.get.ts'), 'utf8')
      const projectListRoute = await readFile(join(projectDir, 'server/api/projects/index.get.ts'), 'utf8')
      const projectCreateRoute = await readFile(join(projectDir, 'server/api/projects/index.post.ts'), 'utf8')
      const appLayout = await readFile(join(projectDir, 'app/layouts/app.vue'), 'utf8')
      const appIndexPage = await readFile(join(projectDir, 'app/pages/app/index.vue'), 'utf8')
      const settingsPage = await readFile(join(projectDir, 'app/pages/app/settings.vue'), 'utf8')
      const signInPage = await readFile(join(projectDir, 'app/pages/sign-in.vue'), 'utf8')
      const readme = await readFile(join(projectDir, 'README.md'), 'utf8')

      assert.equal(packageJson.dependencies.stripe, undefined)
      assert.equal(packageJson.dependencies['@sentry/nuxt'].startsWith('^10.'), true)
      assert.equal(packageJson.dependencies['posthog-node'].startsWith('^5.'), true)
      assert.doesNotMatch(nuxtConfig, /stripe/)
      assert.doesNotMatch(envExample, /STRIPE/)
      assert.doesNotMatch(localEnvExample, /STRIPE/)
      assert.doesNotMatch(envSchema, /STRIPE/)
      assert.doesNotMatch(envTest, /STRIPE/)
      assert.doesNotMatch(ciEnvScript, /STRIPE/)
      assert.doesNotMatch(dbSchema, /stripeCustomerId/)
      assert.doesNotMatch(dbSchema, /export const entitlement/)
      assert.doesNotMatch(dbSchema, /export const stripeWebhookEvent/)
      assert.doesNotMatch(guards, /requireActiveEntitlement/)
      assert.doesNotMatch(guards, /requireBillingManager/)
      assert.doesNotMatch(meRoute, /getEntitlement/)
      assert.doesNotMatch(projectListRoute, /requireActiveEntitlement/)
      assert.doesNotMatch(projectCreateRoute, /requireActiveEntitlement/)
      assert.doesNotMatch(appLayout, /\/pricing/)
      assert.doesNotMatch(appIndexPage, /Upgrade required/)
      assert.doesNotMatch(appIndexPage, /hasActiveEntitlement/)
      assert.doesNotMatch(settingsPage, /Billing/)
      assert.doesNotMatch(signInPage, /billing/)
      assert.match(readme, /Billing was skipped during scaffolding/)
      assert.match(readme, /\/api\/projects/)
      assert.doesNotMatch(readme, /stripe listen/)
      assert.doesNotMatch(readme, /STRIPE_/)
      assert.doesNotMatch(readme, /active workspace entitlement/)

      await assert.rejects(readFile(join(projectDir, 'app/composables/useCheckout.ts'), 'utf8'))
      await assert.rejects(readFile(join(projectDir, 'app/pages/pricing.vue'), 'utf8'))
      await assert.rejects(readFile(join(projectDir, 'server/api/billing/checkout.post.ts'), 'utf8'))
      await assert.rejects(readFile(join(projectDir, 'server/api/stripe/webhook.post.ts'), 'utf8'))
      await assert.rejects(readFile(join(projectDir, 'server/billing/payment-model.ts'), 'utf8'))
    }
    finally {
      process.chdir(cwd)
      await rm(tempDir, { force: true, recursive: true })
    }
  })

  it('generates subscription checkout mode for subscription projects', async () => {
    const cwd = process.cwd()
    const tempDir = await mkdtemp(join(tmpdir(), 'nuxt-fast-'))

    try {
      process.chdir(tempDir)

      await generateProject({
        appName: 'Subscription App',
        paymentModel: 'subscription',
        installDependencies: false,
        initializeGit: false,
      })

      const paymentModel = await readFile(
        join(tempDir, 'subscription-app/server/billing/payment-model.ts'),
        'utf8',
      )
      const paymentModelTest = await readFile(
        join(tempDir, 'subscription-app/server/billing/payment-model.test.ts'),
        'utf8',
      )
      const pricingPage = await readFile(join(tempDir, 'subscription-app/app/pages/pricing.vue'), 'utf8')

      assert.match(paymentModel, /mode: 'subscription'/)
      assert.match(paymentModel, /subscription_data/)
      assert.match(paymentModelTest, /subscription/)
      assert.match(pricingPage, /\/ month/)
    }
    finally {
      process.chdir(cwd)
      await rm(tempDir, { force: true, recursive: true })
    }
  })

  it('generates into a custom target directory', async () => {
    const cwd = process.cwd()
    const tempDir = await mkdtemp(join(tmpdir(), 'nuxt-fast-'))

    try {
      process.chdir(tempDir)

      await generateProject({
        appName: 'Custom Target',
        initializeGit: false,
        installDependencies: false,
        targetDir: 'nested/custom-output',
      })

      const packageJson = JSON.parse(
        await readFile(join(tempDir, 'nested/custom-output/package.json'), 'utf8'),
      )

      assert.equal(packageJson.name, 'custom-target')
      await assert.rejects(readFile(join(tempDir, 'custom-target/package.json'), 'utf8'))
    }
    finally {
      process.chdir(cwd)
      await rm(tempDir, { force: true, recursive: true })
    }
  })

  it('initializes generated git repositories on main', async () => {
    const cwd = process.cwd()
    const tempDir = await mkdtemp(join(tmpdir(), 'nuxt-fast-'))

    try {
      process.chdir(tempDir)

      await generateProject({
        appName: 'Git App',
        paymentModel: 'one-time',
        teamMode: false,
        posthog: false,
        sentry: false,
        installDependencies: false,
        initializeGit: true,
      })

      const head = await readFile(join(tempDir, 'git-app/.git/HEAD'), 'utf8')

      assert.equal(head.trim(), 'ref: refs/heads/main')
    }
    finally {
      process.chdir(cwd)
      await rm(tempDir, { force: true, recursive: true })
    }
  })

  it('merges optional package dependencies into the generated package', async () => {
    const cwd = process.cwd()
    const tempDir = await mkdtemp(join(tmpdir(), 'nuxt-fast-'))

    try {
      process.chdir(tempDir)

      await generateProject({
        appName: 'Observed App',
        installDependencies: false,
        initializeGit: false,
        posthog: true,
        sentry: true,
      })

      const packageJson = JSON.parse(
        await readFile(join(tempDir, 'observed-app/package.json'), 'utf8'),
      )
      const billingEvents = await readFile(join(tempDir, 'observed-app/server/analytics/billing-events.ts'), 'utf8')
      const billingEventsTest = await readFile(join(tempDir, 'observed-app/server/analytics/billing-events.test.ts'), 'utf8')
      const checkout = await readFile(join(tempDir, 'observed-app/server/billing/checkout.ts'), 'utf8')
      const readme = await readFile(join(tempDir, 'observed-app/README.md'), 'utf8')
      const webhooks = await readFile(join(tempDir, 'observed-app/server/billing/webhooks.ts'), 'utf8')
      const sentryWebhookRoute = await readFile(join(tempDir, 'observed-app/server/api/stripe/webhook.post.ts'), 'utf8')

      assert.equal(packageJson.dependencies['@sentry/nuxt'].startsWith('^10.'), true)
      assert.equal(packageJson.dependencies['posthog-node'].startsWith('^5.'), true)
      assert.equal(packageJson.dependencies.nuxt.startsWith('^4.'), true)
      assert.match(billingEvents, /billing_checkout_started/)
      assert.match(billingEventsTest, /normalizes missing Stripe identifiers/)
      assert.match(checkout, /billingAnalyticsEvents\.checkoutStarted/)
      assert.match(checkout, /normalizeCheckoutReturnPath/)
      assert.match(webhooks, /claimStripeWebhookEvent/)
      assert.match(webhooks, /billingAnalyticsEvents\.webhookFailed/)
      assert.match(readme, /billing_checkout_started/)
      assert.match(readme, /Stripe webhook failures include route and event context/)
      assert.match(sentryWebhookRoute, /stripeEventId/)
    }
    finally {
      process.chdir(cwd)
      await rm(tempDir, { force: true, recursive: true })
    }
  })

  it('omits optional observability modules when they are disabled', async () => {
    const cwd = process.cwd()
    const tempDir = await mkdtemp(join(tmpdir(), 'nuxt-fast-'))

    try {
      process.chdir(tempDir)

      await generateProject({
        appName: 'Plain App',
        initializeGit: false,
        installDependencies: false,
        posthog: false,
        sentry: false,
      })

      const projectDir = join(tempDir, 'plain-app')
      const packageJson = await readFile(join(projectDir, 'package.json'), 'utf8')
      const appLayout = await readFile(join(projectDir, 'app/layouts/app.vue'), 'utf8')
      const settingsPage = await readFile(join(projectDir, 'app/pages/app/settings.vue'), 'utf8')
      const nuxtConfig = await readFile(join(projectDir, 'nuxt.config.ts'), 'utf8')
      const readme = await readFile(join(projectDir, 'README.md'), 'utf8')

      assert.doesNotMatch(packageJson, /posthog-node/)
      assert.doesNotMatch(packageJson, /@sentry\/nuxt/)
      assert.doesNotMatch(appLayout, /\/app\/members/)
      assert.doesNotMatch(settingsPage, /\/app\/members/)
      assert.doesNotMatch(nuxtConfig, /@sentry\/nuxt\/module/)
      assert.match(readme, /PostHog and Sentry were skipped/)
      await assert.rejects(readFile(join(projectDir, '.env.posthog.example'), 'utf8'))
      await assert.rejects(readFile(join(projectDir, '.env.sentry.example'), 'utf8'))
    }
    finally {
      process.chdir(cwd)
      await rm(tempDir, { force: true, recursive: true })
    }
  })
})
