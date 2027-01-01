// Prompt: prompts/six-gates.prompt.md

import {sixSlots} from './timeAtlasSixWindowsData.js'

export const names=Object.keys(sixSlots)
export const modes=['同组','交接','表里','排行','同名']

// The two arcs face one another. A pivot governs both ends of its own arc.
// Screen position is deliberately independent of the indices in the clock.
export const arcs=[
 {group:'三阳',process:'释放',left:'太阳',right:'阳明',pivot:'少阳'},
 {group:'三阴',process:'收藏',left:'厥阴',right:'太阴',pivot:'少阴'}
]
export const turns=[
 {from:'阳明',to:'太阴',note:'先收束释放，再启动收藏。',motion:3},
 {from:'厥阴',to:'太阳',note:'先收束收藏，再启动释放。',motion:2}
]
export const roles={
 太阳:{word:'开',action:'启动释放',example:'从向外宣发受限来读，材料把卫外与水液气化两方面放在一起讨论。'},
 少阳:{word:'枢',action:'调节开合',example:'从太阳与阳明两端的表现回看调节。只数少阳篇的条目，会漏掉这层联系。'},
 阳明:{word:'合',action:'收束释放',example:'以收降不利为线索，分读热势与腑气不降。两处着眼点不同。'},
 太阴:{word:'开',action:'启动收藏',example:'用内收不足来解释温养受限，再回提纲查腹满、进食和下利分别怎样写。'},
 少阴:{word:'枢',action:'调节开合',example:'这里借水与火如何相济来谈调节，再分看寒化和热化两种解释。'},
 厥阴:{word:'合',action:'收束收藏',example:'用藏而难出来解释内郁。与阳明收降不利对读，留意两个合各要结束什么。'}
}
const naturalTurn=name=>{
 const i=turns.findIndex(t=>name===t.from||name===t.to)
 return i<0?null:i
}
export function startGates({name,branch}){
 return {kind:'gt',name,branch,mode:0,masked:false,guess:null,answer:null,open:false,
   example:false,turn:null,check:null,limb:null}
}

export function changeGates(s,id){
 if(id==='gtMask')return {...s,masked:!s.masked,guess:null}
 if(s.masked){
   if(id==='gtGuess0'||id==='gtGuess1')return {...s,guess:+id.at(-1)}
   return s
 }
 if(id==='gtClose'&&s.open)return {...startGates(s),limb:s.limb,folded:true}
 if(id==='gtRetry'&&s.folded&&!s.mode)return {...s,folded:false}
 if(id==='gtExample'&&s.open&&!s.mode)return {...s,example:!s.example}
 const m=/^(gtMode|gtName|gtAnswer|gtFlow|gtCheck|gtLimb|olHour)([0-5])$/.exec(id)
 if(!m)return s
 const i=+m[2]
 switch(m[1]){
  case 'gtName':{
   const name=names[i],slot=sixSlots[name]
   if(s.name===name&&s.turn===(s.mode===1&&s.open?naturalTurn(name):null))return s
   return {...s,name,branch:slot.includes(s.branch)?s.branch:slot[0],example:false,
     turn:s.mode===1&&s.open?naturalTurn(name):null}
  }
  case 'gtMode':
   if(!modes[i]||s.mode===i)return s
   return {...s,mode:i,turn:i===1&&s.open?naturalTurn(s.name):null,check:null,example:false,
     folded:i===1?false:s.folded}
  case 'gtAnswer':
   if(s.mode>1||s.open||i>2)return s
   return {...s,answer:i,folded:false,open:i===0,turn:i===0&&s.mode===1?naturalTurn(s.name):null}
  case 'gtFlow':return s.open&&s.mode===1&&i<2?{...s,turn:i}:s
  case 'gtCheck':return s.open&&s.mode===1&&i<2?{...s,check:i}:s
  case 'gtLimb':return s.mode===2&&i<2?{...s,limb:i}:s
  case 'olHour':return i<3?{...s,branch:sixSlots[s.name][i]}:s
 }
}

// Do not infer a relationship from a visual neighbour. The two catalogues
// below are the same ones that drive the host's labelled 3D route overlays.
export function gateRelation(s,context,hideRoutes=false){
 if(s.masked)return {pair:'',peers:[]}
 const {name,mode,limb}=s
 const arc=arcs.find(a=>[a.left,a.pivot,a.right].includes(name))
 if(mode===0){
   const ends=[arc.left,arc.right]
   if(roles[arc.left].word==='合')ends.reverse()
   const peers=ends.filter(n=>n!==name)
   return {pair:peers.join('、'),peers,
     detail:name===arc.pivot?name+'同时调节本组的开与合。枢没有单独的时刻。':
       name+'与'+peers[0]+'分掌开合，'+arc.pivot+'调节两端。'}
 }
 if(mode===1){
   if(!s.open)return {pair:'先辨两个开',peers:[],detail:'说明两个开各自的对象，再读交接方向。'}
   const turn=turns[s.turn]
   if(!turn)return {pair:'枢调本组',peers:[],detail:name+'调节本组开合。两处交接另选一例演示。'}
   const {from,to,note}=turn
   return {pair:from+'合 → '+to+'开',peers:[from,to],detail:note,turn}
 }
 const {kin,rankMate,checkedPairings,hours}=context
 const index=kin.findIndex(k=>k[0]===name)
 const row=kin[index]
 if(mode===3){
   const peer=kin[rankMate(index)]
   return {pair:name+row[2]+' · '+peer[0]+peer[2],peers:[peer[0]],
     detail:row[1]+'与'+peer[1]+'在六子里同排行。这里只比较长、中、少。'}
 }
 if(hideRoutes)return {pair:'配经已遮住',peers:[],detail:'回到时相对读，显示配经后再核对经名。'}
 const channel=id=>hours.find(h=>h.id===id).name
 if(mode===4)return {pair:row.slice(3).map(channel).join('、'),peers:[],
   detail:'手足各有一条同名经。两项分列，不拼成一条经线。'}
 if(limb==null)return {pair:'先选手足',peers:[],detail:'手经与手经相配，足经与足经相配。'}
 const ids=checkedPairings(index,limb,false)
 const peer=kin.find(k=>k[3+limb]===ids[1])
 return {pair:ids.map(channel).join(' ↔ '),peers:[peer[0]],
   detail:'按经脉表里资料配对。点“看六子六经”可在三维图上查看这两条经线。'}
}

export function gateDestination(s,hideRoutes=false){
 const paired=s.mode===2&&s.limb!=null&&!hideRoutes
 return {rule:paired?1:0,limb:paired?s.limb:0,motion:turns[s.turn]?.motion??4}
}
