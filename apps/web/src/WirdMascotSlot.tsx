import { lazy, Suspense } from 'react'

const Character=lazy(()=>import('./WirdMascot').then(module=>({default:module.WirdMascot})))

export type WirdMascotVariant='student'|'teacher'|'loading'|'empty'|'error'|'achievement'

export function WirdMascot({variant='empty',className=''}:{variant?:WirdMascotVariant;className?:string}){
 const hero=className.includes('wird-role-hero-mascot')
 const size=hero?(variant==='student'?['clamp(124px,10.55vw,152px)','clamp(155px,13.2vw,190px)']:['clamp(84px,7.22vw,104px)','clamp(105px,9.03vw,130px)']):className.includes('learning-state-loading-mascot')?['clamp(38px,3vw,44px)','clamp(48px,3.82vw,55px)']:className.includes('learning-state-error-mascot')?['clamp(36px,2.78vw,40px)','clamp(67px,5.21vw,75px)']:({student:[104,130],teacher:[88,110],loading:['clamp(56px,4.45vw,64px)','clamp(70px,5.56vw,80px)'],empty:['clamp(56px,4.45vw,64px)','clamp(70px,5.56vw,80px)'],error:[60,112],achievement:[88,110]} as const)[variant]
 return <Suspense fallback={<span className={['wird-mascot',`wird-mascot--${variant}`,className].filter(Boolean).join(' ')} style={{display:'inline-block',flex:'0 0 auto',visibility:'hidden',pointerEvents:'none',width:size[0],height:size[1],...(hero?{marginBlock:-8}:{})}} aria-hidden="true" data-wird-mascot-slot-fallback={variant}/>}>
  <Character variant={variant} className={className}/>
 </Suspense>
}
