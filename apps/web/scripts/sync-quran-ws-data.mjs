import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile, copyFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const DATA_VERSION = '0.8.0'
const RELEASE_TAG = 'data-v0.8.0'
const ARCHIVE_URL = 'https://github.com/quran-ws/quran-engine/releases/download/data-v0.8.0/quran-engine-pages-hafs-kfgqpc.tar.gz'
const ARCHIVE_SHA256 = '025b4b5dd008b35e23e1f409482283068783eb4e40909ea748770b3c28a79b3e'
const ENGINE_VERSION = '0.11.0'
const ENGINE_LICENSE_SHA256 = '85b0528e245cdb0ccd9480a4d4c33a7865694cd99cca85a247bc90e96df623cc'
const ENGINE_WASM_SHA256 = 'e9c088ff68de26bbcd8e13984aa0d1e5f0abeae3b10392655b124cb093bbfeac'
const CC_BY_LICENSE_SHA256 = 'd557539df68e771cc1eedcc91d13f70fca930e508d11eedcafa4b15db49e3744'
const KFGQPC_NOTICE_SHA256 = '316b698f77e8eff7b6611ee9b500d6cfcb4c55a7dfcf2fb899e96b93f032728d'
const DATA_MANIFEST_SHA256 = 'a754467ef942219a222df5c3a6e59e15351b2f639e6f65942b2b20aa27cff785'
const ROOT = resolve(process.cwd())
const DEST = join(ROOT, 'public', 'quran', 'hafs')
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const ENGINE_DIR = join(ROOT, 'node_modules', '@quran.ws', 'engine')

async function verifyInstalledEngine() {
  const packageJson = JSON.parse(await readFile(join(ENGINE_DIR, 'package.json'), 'utf8'))
  if (packageJson.version !== ENGINE_VERSION || packageJson.license !== 'MIT') throw new Error(`Unexpected Quran.ws engine package identity: ${packageJson.name}@${packageJson.version} (${packageJson.license})`)
  const license = await readFile(join(ENGINE_DIR, 'LICENSE'))
  const wasm = await readFile(join(ENGINE_DIR, 'web', 'qvp_ffi.wasm'))
  const ccBy = await readFile(join(ENGINE_DIR, 'LICENSES', 'CC-BY-4.0.txt'))
  if (hash(license) !== ENGINE_LICENSE_SHA256) throw new Error('Installed Quran.ws engine LICENSE SHA-256 mismatch')
  if (hash(wasm) !== ENGINE_WASM_SHA256) throw new Error('Installed Quran.ws engine WASM SHA-256 mismatch')
  if (hash(ccBy) !== CC_BY_LICENSE_SHA256) throw new Error('Installed Quran.ws CC BY 4.0 legal text SHA-256 mismatch')
  const licenseText = license.toString('utf8')
  if (!licenseText.includes('ATTRIBUTION WAIVED FOR USE IN PRODUCTS') || !licenseText.includes('THIRD-PARTY MATERIAL — KING FAHD GLORIOUS QUR\'AN PRINTING COMPLEX')) throw new Error('Installed engine licence does not contain the reviewed Quran.ws and KFGQPC rights terms')
}

async function existingAssetsAreVerified() {
  try {
    const manifestBytes = await readFile(join(DEST, 'VERSION.json'))
    if (hash(manifestBytes) !== DATA_MANIFEST_SHA256) return false
    const manifest = JSON.parse(manifestBytes.toString('utf8'))
    if (manifest.name !== 'quran-engine-pages-hafs-kfgqpc' || manifest.version !== DATA_VERSION || manifest.source !== 'quran-ws/quran-svg-elements' || manifest.source_version !== 'v2.0.1' || manifest.engine_commit !== '073da15151f77569716bd47792f21fb442fe1502' || manifest.archive_sha256 !== ARCHIVE_SHA256 || manifest.release_tag !== RELEASE_TAG || manifest.pages !== 604 || !manifest.files) return false
    const notice = await readFile(join(DEST, 'NOTICE.txt'))
    const engineLicense = await readFile(join(ROOT, 'public', 'licenses', 'quran-ws-engine-0.11.0-LICENSE.txt'))
    const ccByLicense = await readFile(join(ROOT, 'public', 'licenses', 'quran-ws-CC-BY-4.0.txt'))
    if (hash(notice) !== KFGQPC_NOTICE_SHA256 || hash(engineLicense) !== ENGINE_LICENSE_SHA256 || hash(ccByLicense) !== CC_BY_LICENSE_SHA256) return false
    const names = await readdir(DEST)
    const pages = names.filter(name => /^\d{3}\.qvp$/.test(name))
    const words = names.filter(name => /^\d{3}\.words\.json$/.test(name))
    if (pages.length !== 604 || words.length !== 604) return false
    for (const name of [...pages, ...words, 'atlas.qva']) {
      const bytes = await readFile(join(DEST, name))
      if (!manifest.files[name] || hash(bytes) !== manifest.files[name]) return false
    }
    return true
  } catch { return false }
}

async function fetchArchiveWithRetry() {
  const maxAttempts = 5
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fetch(ARCHIVE_URL, {
        redirect: 'follow',
        signal: AbortSignal.timeout(20_000),
      })
      if (response.ok) return response
      if (![429, 500, 502, 503, 504].includes(response.status)) {
        throw new Error(`Quran.ws data download failed: HTTP ${response.status}`)
      }
      if (attempt === maxAttempts) throw new Error(`Quran.ws data download failed after ${maxAttempts} attempts: HTTP ${response.status}`)
      console.warn(`Quran.ws archive request returned HTTP ${response.status}; retrying attempt ${attempt + 1}/${maxAttempts}`)
    } catch (error) {
      if (attempt === maxAttempts) throw new Error(`Quran.ws archive request failed after ${maxAttempts} attempts`, { cause: error })
      console.warn(`Quran.ws archive request failed on attempt ${attempt}/${maxAttempts}; retrying: ${error?.message || error}`)
    }
    await new Promise(resolve => setTimeout(resolve, Math.min(1_000 * (2 ** (attempt - 1)), 8_000)))
  }
  throw new Error('Quran.ws archive retry loop ended unexpectedly')
}

async function main() {
  await verifyInstalledEngine()
  if (await existingAssetsAreVerified()) {
    console.log(`Quran.ws Hafs ${DATA_VERSION}: existing 604-page data and all sidecar hashes verified; no download needed`)
    return
  }
  const work = await mkdtemp(join(tmpdir(), 'wird-quran-ws-'))
  try {
    const response = await fetchArchiveWithRetry()
    const archive = Buffer.from(await response.arrayBuffer())
    const archiveHash = hash(archive)
    if (archiveHash !== ARCHIVE_SHA256) throw new Error(`Quran.ws archive SHA-256 mismatch: ${archiveHash}`)
    const archivePath = join(work, 'pages.tar.gz')
    await writeFile(archivePath, archive)
    execFileSync('tar', ['-xzf', archivePath, '-C', work, '--wildcards', 'quran-engine-pages-hafs-kfgqpc/*.qvp', 'quran-engine-pages-hafs-kfgqpc/*.words.json', 'quran-engine-pages-hafs-kfgqpc/atlas.qva', 'quran-engine-pages-hafs-kfgqpc/VERSION.json', 'quran-engine-pages-hafs-kfgqpc/NOTICE.txt'], { stdio: 'inherit' })
    const source = join(work, 'quran-engine-pages-hafs-kfgqpc')
    const manifest = JSON.parse(await readFile(join(source, 'VERSION.json'), 'utf8'))
    if (manifest.name !== 'quran-engine-pages-hafs-kfgqpc' || manifest.version !== DATA_VERSION || manifest.source !== 'quran-ws/quran-svg-elements' || manifest.source_version !== 'v2.0.1' || manifest.pages !== 604 || manifest.engine_commit !== '073da15151f77569716bd47792f21fb442fe1502') {
      throw new Error('Quran.ws VERSION.json does not match the reviewed Hafs source/version gate')
    }
    const noticeBytes = await readFile(join(source, 'NOTICE.txt'))
    if (hash(noticeBytes) !== KFGQPC_NOTICE_SHA256) throw new Error('KFGQPC NOTICE SHA-256 mismatch')
    const notice = noticeBytes.toString('utf8')
    if (!notice.includes('websites, software') || !notice.includes('مواقع الإنترنت والبرامج الحاسوبية')) throw new Error('KFGQPC website/software grant missing from the data NOTICE')
    const entries = await readdir(source)
    const pages = entries.filter(name => /^\d{3}\.qvp$/.test(name)).sort()
    const words = entries.filter(name => /^\d{3}\.words\.json$/.test(name)).sort()
    if (pages.length !== 604 || words.length !== 604) throw new Error(`Expected 604 QVP pages and 604 word sidecars; found ${pages.length}/${words.length}`)
    await rm(DEST, { recursive: true, force: true })
    await mkdir(DEST, { recursive: true })
    for (const name of [...pages, ...words, 'atlas.qva']) {
      const bytes = await readFile(join(source, name))
      const expected = manifest.files?.[name]
      if (!expected || hash(bytes) !== expected) throw new Error(`Quran.ws per-file digest mismatch: ${name}`)
      await copyFile(join(source, name), join(DEST, name))
    }
    await writeFile(join(DEST, 'VERSION.json'), JSON.stringify({ ...manifest, archive_sha256: archiveHash, release_tag: RELEASE_TAG }, null, 2) + '\n')
    await writeFile(join(DEST, 'NOTICE.txt'), notice)
    const engineLicense = join(ENGINE_DIR, 'LICENSE')
    const ccByLicense = join(ENGINE_DIR, 'LICENSES', 'CC-BY-4.0.txt')
    const licensesDir = join(ROOT, 'public', 'licenses')
    await mkdir(licensesDir, { recursive: true })
    await copyFile(engineLicense, join(licensesDir, 'quran-ws-engine-0.11.0-LICENSE.txt'))
    await copyFile(ccByLicense, join(licensesDir, 'quran-ws-CC-BY-4.0.txt'))
    console.log(`Quran.ws Hafs ${DATA_VERSION}: ${pages.length} pages + ${words.length} word sidecars verified; archive SHA-256 ${archiveHash}`)
  } finally {
    await rm(work, { recursive: true, force: true })
  }
}

main().catch(error => { console.error(error); process.exitCode = 1 })
