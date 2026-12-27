import { lazy, Suspense } from 'react'
import './WirdMascotSlot.css'

const Character=lazy(()=>import('./WirdMascot').then(module=>({default:module.WirdMascot})))

export type WirdMascotVariant='student'|'teacher'|'loading'|'empty'|'error'|'achievement'

export function WirdMascot({variant='empty',className=''}:{variant?:WirdMascotVariant;className?:string}){
  return <Suspense fallback={<span className={['wird-mascot-slot-fallback',`wird-mascot-slot-fallback--${variant}`,className].filter(Boolean).join(' ')} aria-hidden="true" data-wird-mascot-slot-fallback={variant}/>}>
    <Character variant={variant} className={className}/>
  </Suspense>
}
