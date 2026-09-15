/**
 * Verify that a client artifact registers the package that owns it.
 *
 * The path can point at a built package or at a live dsh profile copy:
 *   node test-client-bundle.mjs <path-to-client.js>
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const packageJson = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))
const target = resolve(process.argv[2] ?? fileURLToPath(new URL('./lib/client.js', import.meta.url)))
const source = readFileSync(target, 'utf8')
const match = source.match(/__ModuleLoader__\.load\(\{\s*id:\s*["']([^"']+)["']/)

if (!match) throw new Error(`client bundle missing ModuleLoader registration: ${target}`)
if (match[1] !== packageJson.name) {
  throw new Error(`client bundle registered ${JSON.stringify(match[1])}, expected ${JSON.stringify(packageJson.name)}: ${target}`)
}

console.log(`PASS client bundle registers ${packageJson.name}: ${target}`)
