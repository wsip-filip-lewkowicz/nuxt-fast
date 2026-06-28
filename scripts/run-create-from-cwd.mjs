import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const invocationCwd = process.env.INIT_CWD || process.cwd()
const cliPath = fileURLToPath(new URL('../packages/create-nuxt-fast/bin/create-nuxt-fast.js', import.meta.url))

const result = spawnSync(process.execPath, [cliPath, ...process.argv.slice(2)], {
  cwd: invocationCwd,
  env: process.env,
  stdio: 'inherit',
})

if (result.error) {
  console.error(result.error)
  process.exit(1)
}

process.exit(result.status ?? 1)
