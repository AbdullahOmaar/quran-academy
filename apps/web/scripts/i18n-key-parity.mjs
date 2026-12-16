import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir=path.dirname(fileURLToPath(import.meta.url))
const sourcePath=path.resolve(scriptDir,'../src/i18n.ts')

function localeKeys(source, locale){
  const marker=new RegExp('(?:^|\\n)\\s*'+locale+':\\s*\\{','m')
  const match=marker.exec(source)
  if(!match)throw new Error('Missing locale dictionary: '+locale)
  const start=match.index+match[0].length
  const next=locale==='ar'?'\\n  en: {':'\\n  }\\n}'
  const end=source.indexOf(next,start)
  if(end<0)throw new Error('Cannot locate end of locale dictionary: '+locale)
  return [...source.slice(start,end).matchAll(/['"]([^'"]+)['"]\\s*:/g)].map(item=>item[1])
}

export function inspectI18nSource(source){
  const union=source.match(/export type TranslationKey\\s*=([\\s\\S]*?)\\n\\nexport const translations/)
  if(!union)throw new Error('TranslationKey union or translations export is missing')
  const keys=[...union[1].matchAll(/['"]([^'"]+)['"]/g)].map(item=>item[1])
  if(!keys.length)throw new Error('TranslationKey union is empty')
  const unique=[...new Set(keys)]
  if(unique.length!==keys.length)throw new Error('Duplicate TranslationKey found')
  return {keys:unique,locales:{ar:localeKeys(source,'ar'),en:localeKeys(source,'en')}}
}

export function validateLocaleKeys({keys,locales}){
  const expected=new Set(keys)
  const errors=[]
  for(const [locale,values] of Object.entries(locales)){
    const actual=new Set(values)
    const missing=[...expected].filter(key=>!actual.has(key))
    const extra=[...actual].filter(key=>!expected.has(key))
    if(missing.length)errors.push(locale+' missing: '+missing.join(', '))
    if(extra.length)errors.push(locale+' extra: '+extra.join(', '))
    if(actual.size!==values.length)errors.push(locale+' contains duplicate keys')
  }
  if(errors.length)throw new Error(errors.join('\n'))
  return true
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const result=inspectI18nSource(fs.readFileSync(sourcePath,'utf8'))
  validateLocaleKeys(result)
  process.stdout.write('i18n key parity passed: '+result.keys.length+' keys across '+Object.keys(result.locales).join(', ')+'\n')
}
