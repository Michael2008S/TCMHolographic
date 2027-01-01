// Prompt: prompts/six-spatial.prompt.md

import {sixSlots} from './timeAtlasSixWindowsData.js'

export const rows=Object.keys(sixSlots)
export const modes=['太阳 · 头项','少阳 · 口咽目','三栏记录']
export const routes=[
 {id:'BL',short:'足太阳',name:'足太阳膀胱经'},
 {id:'SI',short:'手太阳',name:'手太阳小肠经'}
]
export const places=[
 {site:'口',word:'苦',act:'说话时张合',idea:'借火味说苦',line:'苦写的是滋味。'},
 {site:'咽',word:'干',act:'吞咽',idea:'借近火易干作比',line:'咽干没有交代饮量。'},
 {site:'目',word:'眩',act:'眨眼',idea:'借动摇联想风与火',line:'眩写的是眼前的感受。'}
]
const neck={site:'头项',word:'拘紧、疼痛',idea:'借足经贯通上下举例，手经仍可对看',line:'拘紧和疼痛要读文字。'}
export const records=[
 {id:'Self',title:'自述',value:'我觉得怕冷',ask:'问怕冷',question:'能确认自觉怕冷吗？',line:'怕冷见于自述。'},
 {id:'Seen',title:'观察',value:'旁人见他加衣',ask:'问加衣',question:'能确认加衣吗？',line:'加衣见于他人观察。'},
 {id:'Meter',title:'测量',value:'36.6 ℃',ask:'问读数',question:'能确认具体读数吗？',line:'数值见于测量。'}
]

export function startSpatial({name,branch},mode=Number(name==='少阳')){
 return {kind:'sp',name,branch,mode,route:0,spot:0,side:false,wide:false,map:true,
   mask:false,more:false,columns:[true,true,true],ask:0,answer:null,guide:false}
}

// The trial row belongs to the time preview. Only a passage lookup may
// replace it with the row that owns the words above the preview.
export function spatialTrace(s){
 if(s.kind!=='sp'||s.mode===2||s.mask)return
 return s.mode?{name:'少阳',clue:s.spot}:{name:'太阳',clue:1}
}
export function hasMap(s,concealed=false){
 return s.map&&s.mode!==2&&!(concealed&&s.mode===0)
}
export function changeSpatial(s,id,concealed=false){
 if(typeof id!=='string')return s
 const picture=hasMap(s,concealed)
 if(id==='spGuide')return {...s,guide:!s.guide}
 if(s.mode!==2){
   if(id==='spMap'&&(!concealed||s.mode===1))return {...s,map:!s.map}
   if(id==='spTurn'&&picture)return {...s,side:!s.side}
   if(id==='spScale'&&picture)return {...s,wide:!s.wide}
   if(id==='spMask')return {...s,mask:!s.mask,more:false,answer:null}
   if(id==='spMore'&&!s.mask)return {...s,more:!s.more}
 }
 const match=/^(spMode|spRoute|spSpot|spCol|spAsk|spAnswer|spName|olHour)([0-5])$/.exec(id)
 if(!match)return s
 const i=+match[2]
 switch(match[1]){
  case 'spMode':return modes[i]&&s.mode!==i?{...startSpatial(s,i),guide:s.guide}:s
  case 'spRoute':return !s.mode&&picture&&routes[i]&&i!==s.route?{...s,route:i}:s
  case 'spSpot':return s.mode===1&&places[i]&&i!==s.spot?{...s,spot:i,answer:null}:s
  case 'spAsk':return s.mode===2&&records[i]&&i!==s.ask?{...s,ask:i,answer:null}:s
  case 'spCol':return s.mode===2&&records[i]?{...s,columns:s.columns.map((v,j)=>i===j?!v:v),answer:null}:s
  case 'spAnswer':return i<2&&s.answer!==i?{...s,answer:i}:s
  case 'spName':{
   const name=rows[i],slot=sixSlots[name]
   return name===s.name?s:{...s,name,branch:slot.includes(s.branch)?s.branch:slot[0]}
  }
  case 'olHour':{
   const branch=sixSlots[s.name][i]
   return branch&&branch!==s.branch?{...s,branch}:s
  }
 }
 return s
}

// Project only the revealed evidence. The screen, spoken guide and live
// region consume this projection, never a previous answer or the raw lesson.
export function spatialReading(s,concealed=false){
 const out={}
 let direct
 if(s.mode===2){
   const q=records[s.ask]
   direct=s.columns[s.ask]
   out.question=q.question
   out.values=records.map((r,i)=>s.columns[i]?r.value:null)
   out.reason=direct?'这一问有'+q.title+'作依据。其余两栏各答各的问题。':
    '缺的是'+q.title+'。其他栏不能替代它，也不能据此说没有。'
   if(s.guide)out.line=direct?q.line:'本问所需的一栏已遮。'
 }else{
   const focus=s.mode?places[s.spot]:neck
   direct=!s.mask
   out.site=focus.site
   if(direct){
     out.word=focus.word
     if(s.more){
       out.idea=focus.idea
       if(s.mode)out.act=focus.act
     }
   }
   if(hasMap(s,concealed)){
     out.region=s.mode?focus.site==='目'?'眼部':focus.site+'部':'颈后'
     out.frame=(s.side?'侧面':s.mode?'正面':'背面')+' · '+(s.wide?'全身':'局部')
     if(!s.mode)out.legend=routes[s.route].name
     if(s.guide)out.mapLine=out.legend||out.region
   }
   out.question='能从文字读出这处的感受吗？'
   out.reason=direct?'描述里写着“'+out.word+'”。收起人体，这几个字仍在。':
    '部位只回答在哪里。缺了描述，不能靠位置猜出感受。'
   if(s.guide)out.line=direct?focus.line:'只见部位，描述已遮。'
 }
 out.mark=s.answer==null?'未作答':s.answer===Number(!direct)?'答对了':'再想一想'
 if(s.answer==null)delete out.reason
 return out
}
