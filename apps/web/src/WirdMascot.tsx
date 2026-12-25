import { readLanguage } from './i18n'
import { WirdMascotLayered } from './WirdMascotLayeredSlot'
import './WirdMascot.css'

export type WirdMascotVariant = 'student' | 'teacher' | 'loading' | 'empty' | 'error' | 'achievement'

const labels:Record<WirdMascotVariant,{ar:string;en:string}>={
  student:{ar:'شخصية وِرد ترحّب بالطالب',en:'Wird mascot welcoming the student'},
  teacher:{ar:'شخصية وِرد ترشد المعلم',en:'Wird mascot guiding the teacher'},
  loading:{ar:'شخصية وِرد تفكر أثناء التحميل',en:'Wird mascot thinking while loading'},
  empty:{ar:'شخصية وِرد تستريح حتى يظهر المحتوى',en:'Wird mascot resting until content appears'},
  error:{ar:'شخصية وِرد تنبّه إلى تعذّر إتمام الخطوة',en:'Wird mascot indicating that the action could not be completed'},
  achievement:{ar:'شخصية وِرد تحتفل بالإنجاز',en:'Wird mascot celebrating an achievement'}
}

export function WirdMascot({variant='empty',className=''}:{variant?:WirdMascotVariant;className?:string}){
  const english=readLanguage()==='en'
  return <span
    className={['wird-mascot',`wird-mascot--${variant}`,className].filter(Boolean).join(' ')}
    role="img"
    aria-label={labels[variant][english?'en':'ar']}
    data-wird-mascot={variant}
  >
    {variant==='error'?null:<WirdMascotLayered variant={variant}/>}
  </span>
}
