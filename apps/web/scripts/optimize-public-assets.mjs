import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
const root=process.cwd();const avatarDir=path.resolve(root,'public/avatars');
const files=fs.readdirSync(avatarDir).filter(file=>/\.jpe?g$/i.test(file)).sort();
const report=[];
for(const file of files){const source=path.join(avatarDir,file);const destination=path.join(avatarDir,file.replace(/\.jpe?g$/i,'.webp'));const before=fs.statSync(source).size;await sharp(source).rotate().resize({width:320,height:320,fit:'inside',withoutEnlargement:true}).webp({quality:82,effort:5}).toFile(destination);const after=fs.statSync(destination).size;const metadata=await sharp(destination).metadata();report.push({source:file,output:path.basename(destination),beforeBytes:before,afterBytes:after,width:metadata.width,height:metadata.height,savedBytes:before-after})}
const output=path.resolve(root,'artifacts');fs.mkdirSync(output,{recursive:true});fs.writeFileSync(path.join(output,'asset-optimization-report.json'),JSON.stringify({format:'webp',quality:82,maxDimension:320,assets:report,totalBefore:report.reduce((n,x)=>n+x.beforeBytes,0),totalAfter:report.reduce((n,x)=>n+x.afterBytes,0)},null,2)+'\n');
console.log('AVATAR OPTIMIZATION '+JSON.stringify({count:report.length,before:report.reduce((n,x)=>n+x.beforeBytes,0),after:report.reduce((n,x)=>n+x.afterBytes,0),assets:report}));
