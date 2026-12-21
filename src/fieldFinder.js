import rows from '../data/za-field-names.json' with {type:'json'}
import {fieldName,fieldQuery} from './fieldSearch.js'
import {fieldLayers,fieldAreas} from './fieldCatalog.js'
import {simplifiedCommand} from './chineseScript.js'

const normalize=text=>simplifiedCommand(fieldQuery(text)).replace(/\s+/g,'')
let labels
function build(){
 return rows.map(([id,name,zh,side,type,region])=>{
   const part={id,name,zh,side}
   const title=fieldName(part,'zh-CN'),english=fieldName(part,'en')
   const names=[id,'za-'+id,'za'+id,normalize(title),normalize(fieldName(part,'zh-Hant')),normalize(english),normalize(name)]
   const aliases=[normalize(title.replace(/^[左右]/,'')),normalize(english.replace(/^(Left|Right) /,''))]
   const detail=i=>[i?'Body layers':'全身分层',fieldAreas[region][i],fieldLayers[type][i],'ZA-'+id].join(' · ')
   return {names,aliases,entry:{section:'人体',kind:'field',key:id,side,title,detail:detail(0),english,enDetail:detail(1)}}
 })
}
export function fieldEntries(raw){
 const q=normalize(raw.trim().replace(/^(?:请问|请|我想看|看一下|查看|看看|显示|找一找|搜索)+/,'').replace(/(?:在哪里|在哪儿|的位置|是什么)[?？]?$/,''))
 if(['全身分层','全身参照','bodylayers'].includes(q))return [{section:'人体',kind:'field',rank:0,title:'全身分层',detail:'解剖参照 · 按部件名或 ZA 编号搜索',english:'Body layers',enDetail:'Anatomy reference · Search by part or ZA ID'}]
 if(!q||q.length>96||/^[a-z]{1,3}$/.test(q))return []
 const code=/^(?:za-?)?\d+$/.test(q)
 const partial=!code&&q.length>=2&&!/^(?:left|right)$/.test(q)
 const exact=[],other=[]
 for(const {names,aliases,entry} of labels??=build()){
   if(names.includes(q))exact.push({...entry,rank:code?1:.5})
   else if(aliases.includes(q))exact.push({...entry,rank:1.5})
   else if(partial&&other.length<12&&names.slice(3).some(n=>n.includes(q)))other.push({...entry,rank:5})
 }
 return exact.length?exact:other
}
