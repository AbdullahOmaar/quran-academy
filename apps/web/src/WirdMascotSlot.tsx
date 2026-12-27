import { lazy, Suspense, type CSSProperties } from 'react'

const Character=lazy(()=>import('./WirdMascot').then(module=>({default:module.WirdMascot})))

export type WirdMascotVariant='student'|'teacher'|'loading'|'empty'|'error'|'achievement'

function fallbackStyle(variant:WirdMascotVariant,className:string):CSSProperties{
 const hero=className.includes('wird-role-hero-mascot')
 if(hero){
  const student=variant==='student'
  return {display:'inline-block',flex:'0 0 auto',visibility:'hidden',pointerEvents:'none',width:student?'clamp(124px,10.55vw,152px)':'clamp(84px,7.22vw,104px)',height:student?'clamp(155px,13.2vw,190px)':'clamp(105px,9.03vw,130px)',marginBlock:'-8px'}
 }
 if(className.includes('learning-state-loading-mascot'))return {display:'inline-block',flex:'0 0 auto',visibility:'hidden',pointerEvents:'none',width:'clamp(38px,3vw,44px)',height:'clamp(48px,3.82vw,55px)',margin:0}
 if(className.includes('learning-state-error-mascot'))return {display:'inline-block',flex:'0 0 auto',visibility:'hidden',pointerEvents:'none',width:'clamp(36px,2.78vw,40px)',height:'clamp(67px,5.21vw,75px)'}
 const sizes:Record<WirdMascotVariant,[number,number]>={student:[104,130],teacher:[88,110],loading:[64,80],empty:[64,80],error:[60,112],achievement:[88,110]}
 const [width,height]=sizes[variant]
 return {display:'inline-block',position:'relative',flex:'0 0 auto',visibility:'hidden',pointerEvents:'none',width:variant==='loading'||variant==='empty'?'clamp(56px,4.45vw,64px)':width,height:variant==='loading'||variant==='empty'?'clamp(70px,5.56vw,80px)':height}
}

export function WirdMascot({variant='empty',className=''}:{variant?:WirdMascotVariant;className?:string}){
  return <Suspense fallback={<span className={['wird-mascot',`wird-mascot--${variant}`,className].filter(Boolean).join(' ')} style={fallbackStyle(variant,className)} aria-hidden="true" data-wird-mascot-slot-fallback={variant}/>}>
    <Character variant={variant} className={className}/>
  </Suspense>
}
