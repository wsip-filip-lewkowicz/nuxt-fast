import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, relative } from 'node:path'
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
    await writeFile(targetPath, render(contents, context))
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
