// Prompt: prompts/six-spatial.prompt.md

// The day view, the two Yi diagrams and the six-name workshop open the
// same lessons. Only the workshop appends its current row to each label.
export const sixLessons=[
 ['Outline','ol','六经提纲'],['Evidence','ev','同症异机对读'],['Gates','gt','三阴三阳开合枢'],
 ['Phases','ph','六经时相辨析'],['Keys','mk','病机关键条件'],['Context','cx','四时脉与方论异读'],
 ['Spatial','sp','六经三维辨读'],['Timing','tf','六经时相与方义'],
 ['Sleep','wm','少阴寤寐辨读']
]
export function lessonButtons(name='',study=false){
 return sixLessons.map(([suffix,key,label],i)=>{
   const hint=key==='wm'?'':study?' · '+name:key==='ev'?' <small>饮食 · 辨渴</small>':''
   return `<button class="${i<3?key:'ph'}Open" data-six-${suffix.toLowerCase()}="${key==='wm'?'少阴':name}" aria-haspopup="dialog">${label}${hint}</button>`
 }).join('')
}
