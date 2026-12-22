import './WirdMascot.css'

export type WirdMascotVariant = 'student' | 'teacher' | 'loading' | 'empty' | 'error' | 'achievement'

const labels:Record<WirdMascotVariant,string>={
  student:'شخصية وِرد ترحّب بالطالب',
  teacher:'شخصية وِرد ترشد المعلم',
  loading:'شخصية وِرد تفكر أثناء التحميل',
  empty:'شخصية وِرد تستريح حتى يظهر المحتوى',
  error:'شخصية وِرد تنبّه إلى تعذّر إتمام الخطوة',
  achievement:'شخصية وِرد تحتفل بالإنجاز'
}

export function WirdMascot({variant='empty',className=''}:{variant?:WirdMascotVariant;className?:string}){
  return <span
    className={['wird-mascot',`wird-mascot--${variant}`,className].filter(Boolean).join(' ')}
    role="img"
    aria-label={labels[variant]}
    data-wird-mascot={variant}
  />
}
