// e1 is separate from the frozen s1 AI script. x keeps the built-in text.
// a/b select one of two evidenced editorial readings. Choose the shortest
// valid framing for the shot duration. Never accept custom text or URLs.
import {scriptMaterials,composeScript} from './guideScript.js'

export function editionLabel(lang){
 return lang==='en'?'Editor selection · Pending review':lang==='zh-Hant'?'編者選句 · 待複核':'编者选句 · 待复核'
}

export function editorialRow(draft,row,choice){
 const single={...draft,rows:[row]}
 const [material]=scriptMaterials(single)
 if(material.fact[0]===material.fact[1])throw Error('该镜头没有其他释读')
 const fact=choice==='a'?0:choice==='b'?1:-1
 const options=['2'+fact+'0','1'+fact+'0','0'+fact+'0']
 const code=options.find(c=>material.choices.includes(c))
 if(!code)throw Error('选句与时长不匹配')
 const [selected]=composeScript(single,code)
 return {...selected,origin:editionLabel(draft.task.lang)}
}

export function applyEdition(draft,edition){
 if(draft.script||typeof edition!=='string'||edition.length!==draft.rows.length||
    !/^[abx]+$/.test(edition)||!/[ab]/.test(edition))throw Error('编者选句编号无效')
 return draft.rows.map((row,i)=>{
   // Rebuilding from a previously edited row may also carry a stale basis.
   const {basis,...base}=row
   return edition[i]==='x'?base:editorialRow(draft,base,edition[i])
 })
}
