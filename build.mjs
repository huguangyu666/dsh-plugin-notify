/**
 * 构建脚本：生成 lib/ 发布产物（本地 esbuild API）。
 */
import * as esbuild from 'esbuild'
import { mkdirSync, rmSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ID = 'dsh-plugin-notify'
const ROOT = dirname(fileURLToPath(import.meta.url))
const fromRoot = (...parts) => resolve(ROOT, ...parts)

rmSync(fromRoot('lib'), { recursive: true, force: true })
mkdirSync(fromRoot('lib'), { recursive: true })

// host 端：ESM bundle
await esbuild.build({
  entryPoints: [fromRoot('src/index.js')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'es2022',
  external: ['node:fs', 'node:path', 'node:url', 'node:child_process', '@deepseek-ai/*'],
  outfile: fromRoot('lib/index.js'),
})

// client bundle：CJS + load 包装
const banner = `window.__ModuleLoader__.load({ id: ${JSON.stringify(ID)}, factory: (require) => { var module = { exports: {} }; var exports = module.exports; Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });`
const footer = `return module.exports; } });`
await esbuild.build({
  entryPoints: [fromRoot('src/client-source.js')],
  bundle: true,
  format: 'cjs',
  platform: 'browser',
  target: 'es2022',
  external: ['react', 'react/jsx-runtime', '@deepseek-ai/*'],
  banner: { js: banner },
  footer: { js: footer },
  outfile: fromRoot('lib/client.js'),
})

// 校验
const host = readFileSync(fromRoot('lib/index.js'), 'utf8')
const client = readFileSync(fromRoot('lib/client.js'), 'utf8')
if (!host.includes(ID)) throw new Error('host bundle 缺关键符号')
const registration = client.match(/window\.__ModuleLoader__\.load\(\{\s*id:\s*["']([^"']+)["']/)
if (!registration) throw new Error('client bundle 缺 ModuleLoader 注册')
if (registration[1] !== ID) throw new Error(`client bundle 注册了 ${registration[1]}，预期 ${ID}`)
if (!readFileSync(fromRoot('notify.ps1'), 'utf8').includes('DSH_NOTIFY_PAYLOAD')) throw new Error('ps1 文件异常')
if (!readFileSync(fromRoot('volume.py'), 'utf8').includes('pycaw')) throw new Error('volume.py 异常')
console.log('构建完成：lib/index.js + lib/client.js')
