import { WirdMascot } from './WirdMascotSlot'

export default function WirdRoleHero({role}:{role:'student'|'teacher'}){
  const student=role==='student'
  return <section className={student?'wird-role-hero wird-role-hero--student':'wird-role-hero wird-role-hero--teacher'}>
    <div className="wird-role-hero-copy">
      <strong>{student?'كل ورد يبدأ بخطوة':'بصمتك تصنع فرقًا'}</strong>
      <span>{student?'ابدأ يومك بوردك، وخلي التقدم ييجي خطوة بخطوة.':'تابع طلابك ورافق كل خطوة في رحلة الحفظ.'}</span>
    </div>
    <WirdMascot variant={role}/>
  </section>
}
