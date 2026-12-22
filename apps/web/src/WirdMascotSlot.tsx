import { lazy, Suspense } from 'react'

const Character=lazy(()=>import('./WirdMascot').then(module=>({default:module.WirdMascot})))

export function WirdMascot({variant='empty',className=''}:{variant?:'student'|'teacher'|'loading'|'empty'|'error'|'achievement';className?:string}){
  return <Suspense fallback={<span className="wird-mascot" aria-hidden="true"/>}>
    <Character variant={variant} className={className}/>
  </Suspense>
}
