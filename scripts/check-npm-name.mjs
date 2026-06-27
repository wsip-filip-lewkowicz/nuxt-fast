import { spawnSync } from 'node:child_process'

const packageName = process.argv[2] ?? 'create-nuxt-fast'
const result = spawnSync('npm', ['view', packageName, 'name', 'version', '--json'], {
  encoding: 'utf8',
})

if (result.status === 0) {
  console.error(`${packageName} already exists on npm:`)
  console.error(result.stdout.trim())
  process.exit(1)
}

const output = `${result.stdout}\n${result.stderr}`

if (output.includes('E404') || output.includes('Not Found')) {
  console.log(`${packageName} is available on npm.`)
  process.exit(0)
}

console.error(output.trim())
process.exit(result.status ?? 1)
