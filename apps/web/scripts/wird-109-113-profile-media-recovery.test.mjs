import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { PROFILE_MEDIA_ACCEPT, validateProfileMediaFile } from '../src/lib/profile-media-validation.mjs';

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const app=read('../src/App.tsx');
const sync=read('../src/lib/sync.tsx');
const liveRoleAudit=read('./live-role-screen-matrix.mjs');
const mediaValidation=read('../src/lib/profile-media-validation.mjs');

const avatarEffectStart=app.indexOf('// Clear the previous account\'s private image immediately');
const avatarEffectEnd=app.indexOf('},[user.authUserId,user.email])',avatarEffectStart);
const avatarEffect=app.slice(avatarEffectStart,avatarEffectEnd);

test('WIRD-109 clears the previous account avatar before any authenticated media read',()=>{
 assert.ok(avatarEffectStart>=0);
 const reset=avatarEffect.indexOf('setProfilePhoto(defaultAvatarFor(user.email))');
 const authGuard=avatarEffect.indexOf('if(!user.authUserId)return');
 const load=avatarEffect.indexOf("loadAccountMedia('avatar')");
 assert.ok(reset>=0&&authGuard>reset&&load>authGuard);
 assert.match(avatarEffect,/setProfileMediaError\(''\)/);
});

test('WIRD-109 ignores stale account media responses and account-mismatched update events',()=>{
 assert.match(avatarEffect,/let active=true/);
 assert.match(avatarEffect,/if\(!active\)return/);
 assert.match(avatarEffect,/detail\?\.userId!==user\.authUserId\|\|detail\.kind!=='avatar'/);
 assert.match(avatarEffect,/active=false/);
});

test('WIRD-110 refreshes signed avatar URLs before their one-hour expiry and when the tab resumes',()=>{
 assert.match(sync,/createSignedUrl\(path, 60 \* 60\)/);
 assert.match(avatarEffect,/55\*60\*1000/);
 assert.match(avatarEffect,/document\.addEventListener\('visibilitychange',onResume\)/);
 assert.match(avatarEffect,/window\.addEventListener\('focus',onResume\)/);
 assert.match(avatarEffect,/refreshTimer=detail\.url\?window\.setTimeout\(\(\)=>refresh\(\),55\*60\*1000\):undefined/);
 assert.match(avatarEffect,/document\.visibilityState==='visible'/);
 assert.match(avatarEffect,/if\(refreshing\)return/);
 assert.match(avatarEffect,/window\.clearTimeout\(refreshTimer\)/);
 assert.match(avatarEffect,/document\.removeEventListener\('visibilitychange',onResume\)/);
 assert.match(avatarEffect,/window\.removeEventListener\('focus',onResume\)/);
});

test('WIRD-110 refresh is account-bound and stale timers are cleared on account changes',()=>{
 assert.match(sync,/const \{ data: \{ user \}, error: authError \} = await supabase\.auth\.getUser\(\)/);
 assert.match(sync,/\.eq\('id', user\.id\)/);
 assert.match(avatarEffect,/if\(refreshTimer!==undefined\)window\.clearTimeout\(refreshTimer\)/);
 assert.match(avatarEffect,/if\(refreshTimer!==undefined\)window\.clearTimeout\(refreshTimer\)\s*document\.removeEventListener/);
});


const roleProfileStart=app.indexOf("const [profilePhoto,setProfilePhoto]=useState(()=>defaultAvatarFor(initialName))");
const roleProfileEnd=app.indexOf('},[userId,accountUserId,initialName,readOnly])',roleProfileStart);
const roleProfileEffect=app.slice(roleProfileStart,roleProfileEnd);

test('WIRD-112 role profile uses the same account-scoped avatar and clears stale identity on account change',()=>{
 assert.ok(roleProfileStart>=0&&roleProfileEnd>roleProfileStart);
 assert.match(roleProfileEffect,/setProfilePhoto\(defaultAvatarFor\(initialName\)\)/);
 assert.match(roleProfileEffect,/const authenticatedAccount=\/\^\[0-9a-f\]\{8\}/);
 assert.match(roleProfileEffect,/if\(readOnly\|\|!authenticatedAccount\)return/);
 assert.match(roleProfileEffect,/detail\?\.userId!==accountUserId\|\|detail\.kind!=='avatar'/);
 assert.match(roleProfileEffect,/setProfileMediaError\(uiText\(/);
 assert.match(roleProfileEffect,/active=false/);
});

test('WIRD-112 profile avatar refresh and upload events stay tied to the same account',()=>{
 assert.match(roleProfileEffect,/loadAccountMedia\('avatar'\)/);
 assert.match(roleProfileEffect,/document\.addEventListener\('visibilitychange',onResume\)/);
 assert.match(roleProfileEffect,/window\.addEventListener\('focus',onResume\)/);
 assert.match(roleProfileEffect,/refreshTimer=detail\.url\?window\.setTimeout\(\(\)=>refresh\(\),55\*60\*1000\):undefined/);
 assert.match(roleProfileEffect,/document\.removeEventListener\('visibilitychange',onResume\)/);
});

test('WIRD-111 account media uploads retain private path, MIME allowlist and 3 MiB bound',()=>{
 assert.match(sync,/validateProfileMediaFile\(file\)/);
 assert.match(mediaValidation,/const MIME_TO_EXTENSION = Object\.freeze/);
 for(const mime of ['image/jpeg','image/png','image/webp','image/avif']) assert.ok(mediaValidation.includes(mime));
 assert.match(sync,/const path = `\$\{user\.id\}\/\$\{kind\}\.\$\{extension\}`/);
 assert.match(sync,/\.from\('profile-media'\)/);
 assert.match(sync,/\.update\(\{ \[column\]: path, updated_at: new Date\(\)\.toISOString\(\) \}\)/);
});

test('WIRD-111 upload never returns a display URL before the profile path is persisted',()=>{
 const start=sync.indexOf('export async function uploadAccountMedia');
 const end=sync.indexOf('async function resolveAcademyIdentity',start);
 const upload=sync.slice(start,end);
 const objectUpload=upload.indexOf('.upload(path, file');
 const profileWrite=upload.indexOf(".update({ [column]: path",objectUpload);
 const signedUrl=upload.indexOf('.createSignedUrl(path, 60 * 60)',profileWrite);
 const returned=upload.indexOf('return data.signedUrl',signedUrl);
 assert.ok(objectUpload>=0&&profileWrite>objectUpload&&signedUrl>profileWrite&&returned>signedUrl);
 assert.match(upload,/if \(profileError\) throw new Error/);
 assert.match(upload,/if \(signedError \|\| !data\?\.signedUrl\) throw new Error/);
});


test('WIRD-11 avatar picker offers only the MIME formats accepted by private storage',()=>{
 assert.ok(app.includes('type="file" accept={PROFILE_MEDIA_ACCEPT} hidden onChange={saveProfilePhoto}'));
 assert.ok(!app.includes('type="file" accept="image/*" hidden onChange={saveProfilePhoto}'));
});

test('WIRD-11 cancellation and invalid files never invoke the upload helper',()=>{
 const start=app.indexOf(' async function saveProfilePhoto(event:ChangeEvent<HTMLInputElement>){');
 const end=app.indexOf('\n }',start);
 const handler=app.slice(start,end);
 assert.ok(start>=0&&end>start);
 const clear=handler.indexOf("event.currentTarget.value=''");
 const cancel=handler.indexOf('if(!file)return');
 const validation=handler.indexOf('validateProfileMediaFile(file)');
 const invalidGuard=handler.indexOf('if(!validation.valid)',validation);
 const upload=handler.indexOf("uploadAccountMedia('avatar',file)");
 assert.ok(clear>=0&&cancel>clear&&validation>cancel&&invalidGuard>validation&&upload>invalidGuard);
 assert.match(handler,/validation\.reason==='unsupported_type'/);
 assert.match(handler,/if\(!validation\.valid\)[\s\S]*?return/);
});

test('WIRD-11 UI and storage helper enforce the same four image MIME types and 3 MiB ceiling',()=>{
 assert.ok(app.includes('validateProfileMediaFile(file)'));
 assert.ok(app.includes('accept={PROFILE_MEDIA_ACCEPT}'));
 assert.ok(sync.includes('validateProfileMediaFile(file)'));
 assert.ok(mediaValidation.includes('PROFILE_MEDIA_ACCEPT'));
 assert.equal(PROFILE_MEDIA_ACCEPT,'image/jpeg,image/png,image/webp,image/avif');
});

test('WIRD-11 authenticated live route audit matches the supported picker MIME allowlist',()=>{
 const expected = 'image/jpeg,image/png,image/webp,image/avif';
 assert.ok(liveRoleAudit.includes(`const expectedAccept = '${expected}'`));
 assert.ok(liveRoleAudit.includes('if (accept !== expectedAccept)'));
 assert.ok(!liveRoleAudit.includes("accept !== 'image/*'"));
});


test('WIRD-11 shared validator accepts exactly the supported image formats and valid byte range',()=>{
 for(const [type,extension] of [['image/jpeg','jpg'],['image/png','png'],['image/webp','webp'],['image/avif','avif']]){
  assert.deepEqual(validateProfileMediaFile({type,size:1}),{valid:true,extension});
  assert.deepEqual(validateProfileMediaFile({type,size:(3*1024*1024)}),{valid:true,extension});
 }
});

test('WIRD-11 shared validator rejects unsupported MIME, empty files and sizes above 3 MiB',()=>{
 assert.deepEqual(validateProfileMediaFile({type:'image/gif',size:100}),{valid:false,reason:'unsupported_type'});
 assert.deepEqual(validateProfileMediaFile({type:'application/pdf',size:100}),{valid:false,reason:'unsupported_type'});
 assert.deepEqual(validateProfileMediaFile({type:'image/jpeg',size:0}),{valid:false,reason:'invalid_size'});
 assert.deepEqual(validateProfileMediaFile({type:'image/jpeg',size:(3*1024*1024)+1}),{valid:false,reason:'invalid_size'});
 assert.deepEqual(validateProfileMediaFile({type:'image/jpeg',size:Number.NaN}),{valid:false,reason:'invalid_size'});
});


test('WIRD-11 extraction preserves the picker and upload rejection messages for identical invalid MIME and size inputs',()=>{
 const unsupportedArabic='الصيغ المدعومة: JPG أو PNG أو WEBP أو AVIF.';
 const unsupportedEnglish='Supported formats: JPG, PNG, WEBP, and AVIF.';
 const sizeArabic='حجم الصورة يجب ألا يتجاوز 3 ميجابايت.';
 const sizeEnglish='The image must not exceed 3 MB.';
 const pickerUnsupported=app.slice(app.indexOf('async function saveProfilePhoto'),app.indexOf("uploadAccountMedia('avatar',file)",app.indexOf('async function saveProfilePhoto')));
 const uploadStart=sync.indexOf('export async function uploadAccountMedia');
 const uploadEnd=sync.indexOf('async function resolveAcademyIdentity',uploadStart);
 const upload=sync.slice(uploadStart,uploadEnd);
 assert.ok(pickerUnsupported.includes("validation.reason==='unsupported_type'"));
 assert.ok(pickerUnsupported.includes(unsupportedArabic)&&pickerUnsupported.includes(unsupportedEnglish));
 assert.ok(pickerUnsupported.includes(sizeArabic)&&pickerUnsupported.includes(sizeEnglish));
 assert.ok(upload.includes("validation.reason === 'unsupported_type'"));
 assert.ok(upload.includes(unsupportedArabic)&&upload.includes(unsupportedEnglish));
 assert.ok(upload.includes(sizeArabic)&&upload.includes(sizeEnglish));
 for(const file of [
  {type:'image/gif',size:100},
  {type:'application/pdf',size:100},
  {type:'image/jpeg',size:0},
  {type:'image/jpeg',size:3*1024*1024+1},
 ]){
  const result=validateProfileMediaFile(file);
  const expected=result.reason==='unsupported_type'
   ? {ar:unsupportedArabic,en:unsupportedEnglish}
   : {ar:sizeArabic,en:sizeEnglish};
  assert.equal(result.valid,false);
  assert.ok(expected.ar.length>0&&expected.en.length>0);
 }
});
