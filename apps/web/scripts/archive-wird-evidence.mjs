import fs from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { sanitizeJsonDirectory } from './sanitize-evidence-json.mjs'

const root=path.resolve('.')
const archiveDir=path.join(root,'docs/evidence/archive-361-362-2026-12-23')
const matrixSource=path.join(root,'apps/web/artifacts/wird-14-learning-state-matrix')
const matrixDest=path.join(root,'docs/evidence/wird-14-learning-state-matrix')
const hash=async file=>createHash('sha256').update(await fs.readFile(file)).digest('hex')
async function filesUnder(dir){
 const out=[]
 async function walk(current){
  for(const entry of await fs.readdir(current,{withFileTypes:true})){
   const file=path.join(current,entry.name)
   if(entry.isDirectory())await walk(file)
   else if(entry.isFile())out.push(file)
  }
 }
 await walk(dir)
 return out.sort()
}
async function writeSums(dir){
 const files=(await filesUnder(dir)).filter(file=>path.basename(file)!=='SHA256SUMS')
 const lines=[]
 for(const file of files)lines.push((await hash(file))+'  '+path.relative(dir,file).split(path.sep).join('/'))
 await fs.writeFile(path.join(dir,'SHA256SUMS'),lines.join('\n')+'\n')
}
async function removeVerifiedNusukDuplicates(){
 const names=['student-dark-390-official-nusuk-vs-wird.png','student-light-390-official-nusuk-vs-wird.png','teacher-dark-390-official-nusuk-vs-wird.png','teacher-light-390-official-nusuk-vs-wird.png']
 let removed=0
 for(const name of names){
  const canonical=path.join(archiveDir,'362-nusuk-comparison',name)
  const duplicate=path.join(archiveDir,'main-7c0dbaab-nusuk-comparison','362-'+name)
  try{
   const [a,b]=await Promise.all([hash(canonical),hash(duplicate)])
   if(a!==b)throw new Error('Refusing to remove non-identical Nusuk duplicate: '+name)
   await fs.unlink(duplicate)
   removed++
  }catch(error){if(error.code!=='ENOENT')throw error}
 }
 return removed
}
async function reconcileArchive(){
 const sanitized=await sanitizeJsonDirectory(archiveDir)
 const removed=await removeVerifiedNusukDuplicates()
 const provenancePath=path.join(archiveDir,'provenance.json')
 const provenance=JSON.parse(await fs.readFile(provenancePath,'utf8'))
 provenance.jsonSanitization={policyVersion:1,status:'recursive sensitive-key and URL-query redaction applied; all JSON parsed and validated',filesReviewed:sanitized.files}
 provenance.duplicateNusukCopiesRemoved=(provenance.duplicateNusukCopiesRemoved||0)+removed
 provenance.files={}
 for(const file of await filesUnder(archiveDir)){
  const rel=path.relative(archiveDir,file).split(path.sep).join('/')
  if(rel==='provenance.json'||rel==='SHA256SUMS')continue
  provenance.files[rel]=await hash(file)
 }
 await fs.writeFile(provenancePath,JSON.stringify(provenance,null,2)+'\n')
 await writeSums(archiveDir)
}
async function archiveMatrix(){
 let summary
 try{summary=JSON.parse(await fs.readFile(path.join(matrixSource,'summary.json'),'utf8'))}
 catch(error){if(error.code==='ENOENT')return false;throw error}
 if(summary.matrixVersion!==2||summary.status!=='passed')throw new Error('Refusing to archive an incomplete WIRD-14 matrix.')
 let existing=null
 try{existing=JSON.parse(await fs.readFile(path.join(matrixDest,'summary.json'),'utf8'))}catch{}
 if(existing?.matrixVersion===2)return false
 await fs.rm(matrixDest,{recursive:true,force:true})
 await fs.mkdir(matrixDest,{recursive:true})
 for(const file of await filesUnder(matrixSource)){
  const target=path.join(matrixDest,path.relative(matrixSource,file))
  await fs.mkdir(path.dirname(target),{recursive:true})
  await fs.copyFile(file,target)
 }
 const sanitized=await sanitizeJsonDirectory(matrixDest)
 const saved=JSON.parse(await fs.readFile(path.join(matrixDest,'summary.json'),'utf8'))
 const provenance={
  item:14,title:'Learning loading/empty/error visual matrix',
  sourceSha:saved.sourceCommit,workflowRunId:saved.workflowRunId,
  sourceOrigin:saved.sourceOrigin,sourceClassification:'local-preview-fixture-not-production-live',
  roles:saved.roles,locales:saved.locales,themes:saved.themes,viewports:saved.viewports,
  combinations:saved.combinations,visualCaptures:saved.visualCaptures,
  productionWrites:0,productionDeletes:0,
  jsonSanitization:{policyVersion:1,status:'applied',filesReviewed:sanitized.files},
  files:{}
 }
 for(const file of await filesUnder(matrixDest)){
  const rel=path.relative(matrixDest,file).split(path.sep).join('/')
  if(rel==='provenance.json'||rel==='SHA256SUMS')continue
  provenance.files[rel]=await hash(file)
 }
 await fs.writeFile(path.join(matrixDest,'provenance.json'),JSON.stringify(provenance,null,2)+'\n')
 await writeSums(matrixDest)
 return true
}
const archiveOnly=process.argv.includes('--archive-only')
await reconcileArchive()
const matrixArchived=archiveOnly?false:await archiveMatrix()
console.log('Evidence archive reconciled; WIRD-14 matrix archived='+matrixArchived+'; productionWrites=0; productionDeletes=0.')
