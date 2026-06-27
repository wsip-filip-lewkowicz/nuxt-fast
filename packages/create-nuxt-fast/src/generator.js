import { access, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { basename, dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { normalizeOptions } from './config.js'

const packageDir = dirname(dirname(fileURLToPath(import.meta.url)))
const templatesDir = join(packageDir, 'templates')

export async function generateProject(input) {
  const options = normalizeOptions(input)
  const targetDir = join(process.cwd(), options.projectSlug)
  const context = createTemplateContext(options)

  await assertTargetDirIsAvailable(targetDir)
  await copyTemplate(join(templatesDir, 'base'), targetDir, context)
  await copyTemplate(join(templatesDir, `payment-${options.paymentModel}`), targetDir, context)

  if (options.teamMode) {
    await copyTemplate(join(templatesDir, 'team'), targetDir, context)
  }

  if (options.posthog) {
    await copyTemplate(join(templatesDir, 'posthog'), targetDir, context)
  }

  if (options.sentry) {
    await copyTemplate(join(templatesDir, 'sentry'), targetDir, context)
  }

  if (options.initializeGit) {
    await runCommand('git', ['init'], targetDir)
  }

  if (options.installDependencies) {
    await runCommand('pnpm', ['install'], targetDir)
  }

  return {
    projectName: options.appName,
    targetDir,
  }
}

async function assertTargetDirIsAvailable(targetDir) {
  try {
    const entries = await readdir(targetDir)

    if (entries.length > 0) {
      throw new Error(`Target directory already exists and is not empty: ${targetDir}`)
    }
  }
  catch (error) {
    if (error && error.code === 'ENOENT') {
      return
    }

    throw error
  }
}

function createTemplateContext(options) {
  return {
    ...options,
    nuxtModules: options.sentry ? "'@nuxt/ui', '@sentry/nuxt/module'" : "'@nuxt/ui'",
    teamModeLabel: options.teamMode ? 'team workspaces' : 'personal workspaces',
    analyticsSection: options.posthog ? '- PostHog product analytics\n' : '',
    sentrySection: options.sentry ? '- Sentry error tracking\n' : '',
  }
}

async function copyTemplate(sourceDir, targetDir, context) {
  const entries = await readdir(sourceDir, { withFileTypes: true })

  for (const entry of entries) {
    const sourcePath = join(sourceDir, entry.name)
    const renderedName = render(entry.name.replace(/\.tmpl$/, ''), context)
    const targetPath = join(targetDir, renderedName)

    if (entry.isDirectory()) {
      await copyTemplate(sourcePath, targetPath, context)
      continue
    }

    const contents = await readFile(sourcePath, 'utf8')
    await mkdir(dirname(targetPath), { recursive: true })
    await writeRenderedFile(targetPath, render(contents, context))
  }
}

async function writeRenderedFile(targetPath, contents) {
  if (basename(targetPath) === 'package.json' && await fileExists(targetPath)) {
    const current = JSON.parse(await readFile(targetPath, 'utf8'))
    const incoming = JSON.parse(contents)
    await writeFile(targetPath, `${JSON.stringify(mergePackageJson(current, incoming), null, 2)}\n`)
    return
  }

  await writeFile(targetPath, contents)
}

function mergePackageJson(current, incoming) {
  return {
    ...current,
    ...incoming,
    dependencies: sortObject({
      ...current.dependencies,
      ...sortObject(incoming.dependencies),
    }),
    devDependencies: sortObject({
      ...current.devDependencies,
      ...incoming.devDependencies,
    }),
    scripts: sortObject({
      ...current.scripts,
      ...incoming.scripts,
    }),
  }
}

function sortObject(value) {
  if (!value) {
    return undefined
  }

  return Object.fromEntries(Object.entries(value).sort(([left], [right]) => left.localeCompare(right)))
}

async function fileExists(path) {
  try {
    await access(path)
    return true
  }
  catch {
    return false
  }
}

export function render(template, context) {
  return template.replaceAll(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in context)) {
      throw new Error(`Missing template value: ${key}`)
    }

    return String(context[key])
  })
}

function runCommand(command, args, cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      stdio: 'inherit',
    })

    child.on('error', reject)
    child.on('exit', (code) => {
      if (code === 0) {
        resolve()
        return
      }

      reject(new Error(`${command} ${args.join(' ')} failed in ${relative(process.cwd(), cwd)}`))
    })
  })
}
