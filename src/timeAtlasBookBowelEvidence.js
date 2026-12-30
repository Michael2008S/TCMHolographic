import {numberedTerm,row,pick,group,compare,body,partner} from './timeAtlasStudyKit.js'
import {inquiry,sources,on,present,witnesses,fork} from './timeAtlasSeminarInquiry.js'
import {reading} from './timeAtlasSeminarKit.js'
import {pathways,waterMap,routeInfo} from './timeAtlasBookWater.js'

const ids=['BR4PGSR7','BRZ8XZ6P','BRCF2QNR']
const statements=['小肠主液','大肠主津','大肠传导','津液各只归一肠']
function compareTexts(s,c){
 const {mask,claim,route,at}=s
 const trace=routeInfo(s,c),where=c.waterNodes[trace.end],role=where[4]
 const support=[present(mask,ids.slice(0,2)),on(mask,1)?ids[1]:'',on(mask,2)?ids[2]:'']
 const yes=support[claim],beyond=claim===3,why=beyond?'在脾运化的语境中分别说到两肠，不能读成唯一归属。':
  yes?'可查 '+yes+'。'+['专段单说小肠，并称处同时提及两肠。','脾运化水液一段明说两肠配合。','传导一段另有自己的主语。'][claim]:
  ['小肠专段和两肠并称均已收起。','需另查 BRZ8XZ6P。大肠传导不能代替主津。','需另查 BRCF2QNR。提到主津不等于说明传导。'][claim]
 const active=present(mask,ids)
 const ordered=[...new Set([...(yes?yes.split(' '):[]),...active.split(' '),'BRLQRANP','BRL53LV9'])].filter(Boolean)
 const status=beyond?'越出原段':yes?'有据':'待查'
 return {title:statements[claim]+' · '+status,scene:typeof role==='number'?body(role):role?{lights:[role]}:undefined,
  controls:sources('三处正文 · 单独收放',mask,['小肠专段','两肠并称','大肠传导'])+
   row('固定图 338 · 换一句查证','claim',statements.map(numberedTerm),claim,2),
  plot:witnesses(support.map((b,i)=>[statements[i],b,b.includes(' ')?'两处分别支持':'正文可查']))+
   waterMap(s,c,trace,'沿用第二册图 338 · 点小肠或大肠换题，其余节点只换位置'),
  caption:'金色保留图 338 的原路线。当前停在'+where[0]+'。图外三处文字不添箭头。',
  bodyText:why,contrast:'待查只指当前保留的材料。图上的分清、别浊与正文的主津、主液要分开核对。',
  bids:ordered.join(' '),rows:[0,1],
  links:[reading('水液课同一处 · '+where[0],29,{route,at}),reading('从肺肾回看这一段',48,{tab:1,route,at}),
   reading('同号图分册',25,{tab:2,volume:1}),reading('比较津与液',14,{tab:1,fluid:claim===1?3:4})],
  quiz:['现有文字怎样支持“'+statements[claim]+'”？',['本组待查','一处可证','两处分别可证','说得过满'],beyond?3:!yes?0:yes.split(' ').length,why]}
}
const actions=['受盛','化物','泌清','别浊']
const owner=[1,2,2,1],names=['未归','胃','脾']
const one=(value,i)=>Math.floor(value/3**i)%3
function verbs({verb:v,sort}){
 const placed=actions.map((_,i)=>one(sort,i))
 const groups=names.map((name,k)=>actions.filter((a,i)=>placed[i]===k).join('、')||'—')
 const wrong=placed.findIndex((val,i)=>val&&val!==owner[i])
 const note=wrong>=0?'再看“'+actions[wrong]+'”。'+(owner[wrong]===1?'沿受纳或通降去找。':'沿运化或升清去找。'):
   placed.includes(0)?'先选动词，再放在胃或脾一侧。可逐个改放。':'四词已归位。受盛、别浊接胃，化物、泌清归到脾的运化升清。'
 return {title:'小肠四词 · '+actions[v],scene:{lights:[...body(2).lights,partner(2)]},
  controls:row('选动词','verb',actions,v,2)+row('放到哪一侧','put',names,placed[v],3),
  plot:fork('小肠四词依作者解释归入两侧','小肠',[['受纳通降','胃'],['运化升清','脾']])+
   compare('胃的一侧',groups[1],'脾的一侧',groups[2])+group('待归 · '+groups[0],pick('clearSort',0,'清空归位')),
  caption:'先区分经文中的官名和作者的功能归类。图示只标归类。',
  bodyText:note,contrast:'BRVCDCVG 引经，下一段另说脾胃。ARAA4UVS 只作同一对象换分法的旁读。',bids:'BRVCDCVG BRRNLNSZ ARAA4UVS BRL53LV9',rows:[1,0],
  links:[reading('再核小肠分路',15,{route:0,at:2})],
  quiz:['按作者这段解释，'+actions[v]+'接到哪一侧？',['胃','脾'],owner[v]-1,owner[v]===1?'受盛与别浊承接胃的受纳与通降。':'化物与泌清从脾的运化升清读。']}
}
function reverse({way:i,words:w}){
 const name=i?'大肠传导':'肺之肃降',target=i?'呼吸调匀':'传导通畅',bid=i?'BRKZFQ5F':'BRVAM5UP'
 return {title:name+' · '+(w?'读条件':'只看两端'),controls:row('换起点','way',['肺','大肠'],i,2)+row('只改材料','words',['收起解释','列出解释'],w,2),
  plot:fork('肺与大肠分别取一项条件',name,[['条件之一',target,w]]),
  caption:'两个方向各查一段。不从一条线反推另一条。',bodyText:w?bid+' 从'+name+'讨论'+target+'。':'仍有大肠主职，具体的相互条件待查。',
  contrast:'这两段不说明两肠主津与主液的归属。',bids:(w?bid+' ':'')+'BRCF2QNR',rows:[3,2],
  links:[reading('回表里分读',29,{tab:3,pair:3,way:i})],
  quiz:['从'+name+'读到'+target+'，依据在哪？',['本屏未列','BRVAM5UP','BRKZFQ5F'],w?1+i:0,'本问取 '+bid+'，传导主职本身不能说明方向。']}
}
export const bowelEvidence=inquiry(67,{route:0,at:2,mask:7,claim:0,verb:0,sort:0,way:0,words:1},'PARAA4UVS PBRVCDCVG PBR4PGSR7 PBRZ8XZ6P PBRCF2QNR PBRVAM5UP PBRL53LV9',
 'fluids.3 water.16 pair.3 Q21.0',
 [['三段辨据',compareTexts],['四词归位',verbs],['交换主语',reverse]],(s,k,n)=>{
  if(k==='waterPoint'){
   pathways.change(s,k,n)
   if(n===2||n===3)s.claim=Number(n===3)
  }else if(k==='put')s.sort+=(n-one(s.sort,s.verb))*3**s.verb
  else if(k==='clearSort')s.sort=0
  else s[k]=n
 })
