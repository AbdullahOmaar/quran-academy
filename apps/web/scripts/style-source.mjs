import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const appRoot=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')

export function readStyleSource(){
  const entryPath=path.join(appRoot,'src/styles.css')
  const entry=fs.readFileSync(entryPath,'utf8')
  const imports=[...entry.matchAll(/@import\s+['"]\.\/styles\/([^'"]+)['"]\s*;/g)].map(match=>match[1])
  if(!imports.length)return entry
  return imports.map(file=>fs.readFileSync(path.join(appRoot,'src/styles',file),'utf8')).join('')
}
