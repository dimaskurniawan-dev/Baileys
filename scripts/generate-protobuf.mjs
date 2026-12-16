import { createRequire } from 'node:module'
import { spawnSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'

const require = createRequire(import.meta.url)
const cwd = fileURLToPath(new URL('../WAProto/', import.meta.url))
const manifest = require.resolve('protobufjs-cli/package.json')
const cli = require(manifest)
const run = (file, args) => {
  const result = spawnSync(process.execPath, [file, ...args], { cwd, stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error('Protobuf generator failed: ' + file)
}
const bin = name => resolve(dirname(manifest), cli.bin[name])
const common = ['-t', 'static-module', '--no-beautify', '-w', 'es6', '--no-bundle', '--no-delimited', '--no-verify']
const temp = mkdtempSync(resolve(tmpdir(), 'baileys-proto-'))
try {
  run(bin('pbjs'), [...common, '--no-comments', '-o', './index.js', './WAProto.proto'])
  const declarationsInput = resolve(temp, 'proto.js')
  run(bin('pbjs'), [...common, '-o', declarationsInput, './WAProto.proto'])
  run(bin('pbts'), ['--no-comments', '-o', './index.d.ts', declarationsInput])
  run(resolve(cwd, 'fix-imports.js'), [])
} finally {
  rmSync(temp, { recursive: true, force: true })
}
