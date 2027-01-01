// Prompt: prompts/six-spatial.prompt.md

// The day view, the two Yi diagrams and the six-name workshop open the
// same lessons. Only the workshop appends its current row to each label.
export const sixLessons=[
 ['Outline','ol','六经提纲'],['Evidence','ev','同症异机对读'],['Gates','gt','三阴三阳开合枢'],
 ['Phases','ph','六经时相辨析'],['Keys','mk','病机关键条件'],['Context','cx','四时脉与方论异读'],
 ['Spatial','sp','六经三维辨读'],['Timing','tf','六经时相与方义'],
 ['Sleep','wm','少阴寤寐辨读','少阴'],['Transition','jt','厥阴交接与厥热辨读','厥阴'],
 ['Bearing','ty','太阴承载与四时辨读','太阴'],['Shaoyang','sy','少阳窍位与脉文辨读','少阳'],
 ['Yangming','ym','阳明燥湿与通降凉辨读','阳明'],['Taiyang','hs','太阳寒水与气化辨读','太阳'],
 ['Levels','lv','六经病与证层次辨读']
]
function lessonButton([suffix,key,label,fixed],name,text,figure){
 const id=suffix.toLowerCase()
 const data=figure?` data-${id}-figure="${figure}"`:''
 return `<button class="${['ol','ev','gt'].includes(key)?key:'ph'}Open" data-six-${id}="${fixed||name}"${data} aria-haspopup="dialog">${label}${text}</button>`
}
export function lessonButtons(name='',study=false){
 return sixLessons.map(lesson=>{
   const [,key,,fixed]=lesson
   const text=fixed?'':study?' · '+name:key==='ev'?' <small>饮食 · 辨渴</small>':''
   return lessonButton(lesson,name,text)
 }).join('')
}
export function figureButton(key,figure=''){
 return lessonButton(sixLessons.find(l=>l[1]===key),'',figure?' · '+figure:'',figure)
}
