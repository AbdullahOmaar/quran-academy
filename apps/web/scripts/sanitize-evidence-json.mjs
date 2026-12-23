import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const sensitiveKey=/(?:access[_-]?token|refresh[_-]?token|id[_-]?token|password|passwd|secret|authorization|cookie|private[_-]?key|api[_-]?key|client[_-]?secret)/i
const sensitiveQuery=/(\b(?:access_token|refresh_token|id_token|token|password|secret|api_key|client_secret|code|authorization)=)[^&#\s]*/gi
const bearer=/\bBearer\s+[A-Za-z0-9._~+/-]+=*/gi
const jwt=/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g

export function sanitizeText(value){
 return String(value).replace(sensitiveQuery,'$1[REDACTED]').replace(bearer,'Bearer [REDACTED]').replace(jwt,'[REDACTED_JWT]')
}
export function sanitizeValue(value,key=''){
 if(sensitiveKey.test(key))return '[REDACTED]'
 if(Array.isArray(value))return value.map(item=>sanitizeValue(item))
 if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([childKey,childValue])=>[childKey,sanitizeValue(childValue,childKey)]))
 if(typeof value==='string')return sanitizeText(value)
 return value
}
export async function sanitizeJsonDirectory(root){
 let files=0,changed=0
 async function walk(dir){
  for(const entry of await fs.readdir(dir,{withFileTypes:true})){
   const file=path.join(dir,entry.name)
   if(entry.isDirectory())await walk(file)
   else if(entry.isFile()&&entry.name.endsWith('.json')){
    const before=await fs.readFile(file,'utf8')
    let parsed
    try{parsed=JSON.parse(before)}catch(error){throw new Error('Invalid evidence JSON '+file+': '+error.message)}
    const after=JSON.stringify(sanitizeValue(parsed),null,2)+'\n'
    files++
    if(after!==before){await fs.writeFile(file,after);changed++}
   }
  }
 }
 await walk(root)
 return {files,changed}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=path.resolve(process.argv[2]||'docs/evidence/archive-361-362-2026-12-23')
 const result=await sanitizeJsonDirectory(root)
 console.log('Evidence JSON sanitized and validated: '+result.files+' files reviewed; '+result.changed+' changed.')
}
