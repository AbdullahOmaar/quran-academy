export type PlacementLevel='beginner'|'intermediate'|'advanced';
export type PlacementQuestionId='reading'|'recitation'|'memorization'|'tajweed';
export type PlacementAnswers=Partial<Record<PlacementQuestionId,0|1|2>>;
export type PlacementAssessmentResult={level:PlacementLevel;score:number;maxScore:8;answers:Record<PlacementQuestionId,0|1|2>};

export const placementQuestions=[
 {id:'reading',titleAr:'قراءة الحروف والحركات',titleEn:'Arabic letters and vowel marks',options:[
  {value:0,labelAr:'ما زلت أتعلم الحروف والحركات',labelEn:'I am still learning letters and vowel marks'},
  {value:1,labelAr:'أقرأ كلمات وجملًا بسيطة',labelEn:'I can read simple words and sentences'},
  {value:2,labelAr:'أقرأ العربية بطلاقة',labelEn:'I can read Arabic fluently'}
 ]},
 {id:'recitation',titleAr:'قراءة آيات من القرآن',titleEn:'Reading Quranic verses',options:[
  {value:0,labelAr:'أحتاج مساعدة في قراءة الآيات',labelEn:'I need help reading verses'},
  {value:1,labelAr:'أقرأ الآيات ببطء وأحتاج تصحيحًا',labelEn:'I can read slowly and need corrections'},
  {value:2,labelAr:'أقرأ الآيات بشكل جيد بمفردي',labelEn:'I can read verses confidently on my own'}
 ]},
 {id:'memorization',titleAr:'الحفظ الحالي',titleEn:'Current memorization',options:[
  {value:0,labelAr:'لم أبدأ الحفظ أو أحفظ قصار السور',labelEn:'I have not started, or know a few short surahs'},
  {value:1,labelAr:'أحفظ سورًا وأجزاء متفرقة',labelEn:'I have memorized several surahs or portions'},
  {value:2,labelAr:'أحفظ عدة أجزاء وأتابع المراجعة',labelEn:'I have memorized several juz and keep revising'}
 ]},
 {id:'tajweed',titleAr:'أحكام التجويد',titleEn:'Tajweed rules',options:[
  {value:0,labelAr:'لا أعرف أحكام التجويد بعد',labelEn:'I am not familiar with Tajweed yet'},
  {value:1,labelAr:'أعرف بعض الأحكام وأحتاج تدريبًا',labelEn:'I know some rules and need practice'},
  {value:2,labelAr:'أطبق معظم الأحكام أثناء التلاوة',labelEn:'I apply most rules while reciting'}
 ]}
] as const;

export function calculatePlacementAssessment(answers:PlacementAnswers):PlacementAssessmentResult|null{
 const ids:PlacementQuestionId[]=['reading','recitation','memorization','tajweed'];
 if(ids.some(id=>answers[id]===undefined))return null;
 const complete=Object.fromEntries(ids.map(id=>[id,answers[id]])) as Record<PlacementQuestionId,0|1|2>;
 if(ids.some(id=>![0,1,2].includes(complete[id])))throw new Error('Invalid placement answer.');
 const score=ids.reduce((sum,id)=>sum+complete[id],0);
 return {level:score<=2?'beginner':score<=5?'intermediate':'advanced',score,maxScore:8,answers:complete};
}

export function placementLevelLabel(level:PlacementLevel,language:'ar'|'en'='ar'){
 const labels={beginner:{ar:'مبتدئ',en:'Beginner'},intermediate:{ar:'متوسط',en:'Intermediate'},advanced:{ar:'متقدم',en:'Advanced'}};
 return labels[level][language];
}

/** Keep the submitted answers and calculated result in the existing 500-character inquiry message field. */
export function serializePlacementAssessment(result:PlacementAssessmentResult,language:'ar'|'en'='ar'):string{
 const ids:PlacementQuestionId[]=['reading','recitation','memorization','tajweed'];
 const names=language==='ar'?['قراءة الحروف','قراءة الآيات','الحفظ','التجويد']:['Reading','Recitation','Memorization','Tajweed'];
 const answers=ids.map((id,index)=>{
  const question=placementQuestions.find(item=>item.id===id)!;
  const option=question.options.find(item=>item.value===result.answers[id])!;
  return names[index]+': '+(language==='ar'?option.labelAr:option.labelEn);
 }).join(language==='ar'?'؛ ': '; ');
 const label=placementLevelLabel(result.level,language);
 return language==='ar'
  ? 'نتيجة تقييم ذاتي: '+label+' ('+result.score+'/8). الإجابات: '+answers+'.'
  : 'Self-assessment result: '+label+' ('+result.score+'/8). Answers: '+answers+'.';
}
