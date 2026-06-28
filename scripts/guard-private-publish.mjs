import process from 'node:process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const packageJson = JSON.parse(readFileSync(join(import.meta.dirname, '../packages/create-nuxt-fast/package.json'), 'utf8'))
const registry = process.env.npm_config_registry ?? packageJson.publishConfig?.registry ?? ''

if (!packageJson.name.startsWith('@')) {
  fail(`Refusing to publish unscoped package ${packageJson.name}. Private distribution must use a scoped package.`)
}

if (!registry.includes('npm.pkg.github.com')) {
  fail(`Refusing to publish ${packageJson.name} to ${registry || 'the default npm registry'}. Use GitHub Packages: https://npm.pkg.github.com.`)
}

console.log(`Private publish guard passed for ${packageJson.name} -> ${registry}`)

function fail(message) {
  console.error(message)
  process.exit(1)
}
