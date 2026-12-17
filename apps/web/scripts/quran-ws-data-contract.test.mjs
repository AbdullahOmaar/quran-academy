import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import test from 'node:test'

const root = resolve(process.cwd())
const script = await readFile(resolve(root, 'scripts/sync-quran-ws-data.mjs'), 'utf8')
const packageJson = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'))
const lock = await readFile(resolve(root, 'pnpm-lock.yaml'), 'utf8')

test('pins the reviewed Quran.ws engine and fail-closed Hafs archive', () => {
  assert.equal(packageJson.dependencies['@quran.ws/engine'], '0.11.0')
  assert.match(script, /data-v0\.8\.0/)
  assert.match(script, /025b4b5dd008b35e23e1f409482283068783eb4e40909ea748770b3c28a79b3e/)
  assert.match(script, /manifest\.source_version !== 'v2\.0\.1'/)
  assert.match(lock, /sha512-qwMN\/7TnX4ZVFY1UB\/sNpn1eWrhZqR7sGPTyQxm4my7g7xdbLavLr7p9kDn4bT4ozfkEu6sN1HYCgMRN2eJnKw==/)
  assert.match(script, /ENGINE_LICENSE_SHA256/)
  assert.match(script, /ENGINE_WASM_SHA256/)
  assert.match(script, /CC_BY_LICENSE_SHA256/)
  assert.match(script, /KFGQPC_NOTICE_SHA256/)
  assert.match(script, /verifyInstalledEngine\(\)/)
  assert.match(script, /pages\.length !== 604 \|\| words\.length !== 604/)
  assert.match(script, /per-file digest mismatch/)
})

test('only QVP page vectors, word sidecars and atlas are copied; no fonts or ornaments', () => {
  assert.match(script, /\.qvp/)
  assert.match(script, /\.words\.json/)
  assert.match(script, /'atlas\.qva'/)
  assert.doesNotMatch(script, /surah-names|\.woff2|ornaments\.qvo|\.qvl/)
})
