import {traditionalText,simplifiedCommand} from './chineseScript.js'

export function fieldName(p,lang){
 const name=p.name.replace(/\.[lr]$/,'')
 if(lang==='en')return (name===p.name?'':p.side==='L'?'Left ':'Right ')+name
 const cn=(name===p.name?'':p.side==='L'?'左':'右')+p.zh
 return lang==='zh-Hant'?traditionalText(cn):cn
}
function normalize(value){
 return value.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ')
}
export function fieldQuery(text){
 return simplifiedCommand(normalize(text))
   .replace(/^([左右])\s*(?:[侧側边邊]\s*)?(?:的\s*)?/,'$1')
   .replace(/^(left|right)[ -]side\s+/,'$1 ')
   .replace(/^za\s*[-–－]?\s*(?=\d)/,'za-')
}
export function indexField(p){
 const names=[p.id,'ZA-'+p.id,p.name,...['zh-CN','zh-Hant','en'].map(lang=>fieldName(p,lang))].map(fieldQuery)
 p.labels=names
 p.search=names.join(' ')
 return p
}
// A spoken name may refer only to the two visible roles. Keep separate
// source IDs distinct even when display names or layer labels coincide.
export function matchFieldName(parts,text,layers){
 if(typeof text!=='string'||!text.trim())return
 const q=fieldQuery(text)
 const matches=[...new Set(parts.filter(Boolean))].filter(p=>{
   const [cn,en]=layers[p.type]
   return p.labels.includes(q)||[p.zh,p.name.replace(/\.[lr]$/,''),cn,en].some(name=>fieldQuery(name)===q)
 })
 if(matches.length===1)return matches[0]
}
export function fieldSearch(items,text,layer='',area=''){
 const q=fieldQuery(text),words=q.split(' ')
 const exact=[],partial=[],code=/^(?:za-?)?\d+$/.test(q)
 for(const p of items){
   if((layer&&p.type!==layer)||(area&&p.region!==area))continue
   if(p.labels.includes(q))exact.push(p)
   else if(!code&&words.every(w=>p.search.includes(w)))partial.push(p)
 }
 return exact.concat(partial)
}
export function fieldChoice(rows,text){
 const q=fieldQuery(text)
 if(!q||rows.length<2||rows[0].labels.includes(q)&&!rows[1].labels.includes(q))return rows[0]
}
