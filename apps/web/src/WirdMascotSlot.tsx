import { lazy, Suspense } from 'react'

const Character=lazy(()=>import('./WirdMascot').then(module=>({default:module.WirdMascot})))

export type WirdMascotVariant='student'|'teacher'|'loading'|'empty'|'error'|'achievement'

export function WirdMascot({variant='empty',className=''}:{variant?:WirdMascotVariant;className?:string}){
 const hero=className.includes('wird-role-hero-mascot')
 const size=hero?(variant==='student'?'clamp(124px,10.55vw,152px)':'clamp(84px,7.22vw,104px)'):className.includes('learning-state-loading-mascot')?'clamp(38px,3vw,44px)':className.includes('learning-state-error-mascot')?'clamp(36px,2.78vw,40px)':({student:104,teacher:88,loading:64,empty:64,error:60,achievement:88} as const)[variant]
 return <Suspense fallback={<div style={{flexShrink:0,visibility:'hidden',width:size,aspectRatio:variant==='error'?60/112:4/5,marginBlock:hero?-8:undefined}} aria-hidden="true"/>}>
  <Character variant={variant} className={className}/>
 </Suspense>
}
