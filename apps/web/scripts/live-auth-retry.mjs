// Retries only explicit transient Supabase Auth 5xx responses. Missing responses,
// 4xx responses (including rate limits and credential failures), and identity mismatches
// remain hard failures; no authentication assertion is skipped.
export async function waitForSupabaseAuthSuccess(page,submit,{role='role',timeoutMs=30000,maxAttempts=3}={}){
 const observed=[];
 for(let attempt=1;attempt<=maxAttempts;attempt++){
  const responsePromise=page.waitForResponse(response=>
   response.url().includes('/auth/v1/token')&&response.request().method()==='POST',
   {timeout:timeoutMs}
  ).catch(()=>null);
  await submit();
  const response=await responsePromise;
  if(!response)throw new Error(role+' Supabase Auth produced no HTTP response; attempts='+JSON.stringify(observed));
  const status=response.status();
  observed.push({attempt,status});
  if(status===200)return response;
  if(status>=500&&status<=599&&attempt<maxAttempts){
   await page.waitForFunction(()=>{
    const button=document.querySelector('.login-card button[type="submit"]');
    return Boolean(button&&!button.disabled);
   },null,{timeout:15000}).catch(()=>{});
   await page.waitForTimeout(750*attempt);
   continue;
  }
  throw new Error(role+' Supabase Auth returned HTTP '+status+'; only explicit 5xx responses are retried. Attempts='+JSON.stringify(observed));
 }
 throw new Error(role+' Supabase Auth exhausted bounded transient retries: '+JSON.stringify(observed));
}
