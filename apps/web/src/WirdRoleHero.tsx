import { readLanguage } from './i18n'
import { WirdMascot } from './WirdMascotSlot'

export default function WirdRoleHero({role}:{role:'student'|'teacher'|'admin'}){
  const student=role==='student'
  const admin=role==='admin'
  const english=readLanguage()==='en'
  return <section className={student?'wird-role-hero wird-role-hero--student':admin?'wird-role-hero wird-role-hero--admin':'wird-role-hero wird-role-hero--teacher'}>
    <div className="wird-role-hero-copy">
      <strong>{student?(english?'Every Wird begins with one step':'كل ورد يبدأ بخطوة'):admin?(english?'A clear view of every learning journey':'صورة واضحة لكل رحلة تعلّم'):(english?'Your guidance makes a difference':'بصمتك تصنع فرقًا')}</strong>
      <span>{student?(english?'Begin with your daily Wird and let progress grow one step at a time.':'ابدأ يومك بوردك، وخلي التقدم ييجي خطوة بخطوة.'):admin?(english?'Keep the academy organized and follow progress with confidence.':'تابع تقدّم الأكاديمية ونظّم العمل بكل وضوح.'):(english?'Guide your students through every step of their memorization journey.':'تابع طلابك ورافق كل خطوة في رحلة الحفظ.')}</span>
    </div>
    <WirdMascot variant={admin?'achievement':role} className="wird-role-hero-mascot"/>
  </section>
}
