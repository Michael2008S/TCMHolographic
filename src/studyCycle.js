// Shared by the offline planner and the browser. No rendering dependencies
// belong in the desktop service used to validate a frame or a lesson.
export const breathingSource={type:'节律资料',label:'NHLBI · 呼吸时膈肌与胸廓的变化',url:'https://www.nhlbi.nih.gov/health/lungs/breathing-benefits'}
export const breathingNote='吸气时胸廓扩张，膈肌下降，肺的体积增大。动作幅度、亮带和时长为演示设定，不表示实测通气量。'

// Scope the toolbar to visible tissue. In particular, the branch and lobe
// views never pretend to be the same mesh. The spine is a fixed reference.
export function studyRhythm(plate){
 if(!plate?.study)return ''
 const {study,solo,focus,pieces}=plate,id=pieces[focus].id
 if(study==='cardiac')return (solo<0||pieces[focus].group==='瓣膜')?'heart':''
 if(study==='cage')return solo>=0&&id==='spine'?'':'air'
 if(study==='pulmonary')return id==='lungLobes'||solo>=0&&id!=='heart'?'air':'both'
 return ''
}
