import {figure,row,compare,text,path} from './timeAtlasStudyKit.js'
import {reading,gold,mint,blue} from './timeAtlasSeminarKit.js'
import {multiple} from './timeAtlasBookSigns.js'
import {inquiry,on,sources,ledger,arrow,tag,fork} from './timeAtlasSeminarInquiry.js'

const phrases=['受纳通降','胃气上逆','脾胃小肠','诸气别称','脉有胃气','舌苔所由','正气之称']
const names=['功能','方向','合称','诸气','脉象','舌苔','正气']
function scope({meaning:i},c){
 const r=c.bookLessons.get('stomach').rows[i]
 const steps=[[48,38],[48,114],[158,38],[268,38],[48,190],[268,190],[268,114]]
 const dots=steps.map(([x,y],k)=>tag(x,y,names[k],k===i?gold:mint,80)).join('')
 const lines=arrow(90,38,115,38)+arrow(200,38,225,38)+arrow(268,57,268,94)+
  path('M268 133V152H48',blue)+arrow(48,152,48,170)+arrow(268,152,268,170)
 return {title:phrases[i]+' · '+names[i],controls:row('选一句作替换','meaning',phrases,i,2),
  plot:figure('胃的功能外展为合称，再及诸气、正气，脉与苔是表现。方向一项单列。',218,
   lines+dots+text(158,114,'另说气机方向',blue))+compare('用这一义替换',r.to,'教师行',r.group),
  bodyText:r.note+' 作者还把脉象和正气两种说法放在同一段里讨论。',caption:'箭头读作词义的外展与表现。方向一项单列，不编成第八义。',
  contrast:'词义、观察项目、六经篇次分别计数，不能依次配对。',bids:r.bids.join(' ')+' BRLCQHHN BR6RY8B6 BRNMSPHP BRV3HWXD',rows:[[0],[0],[1],[1,4],[2,4],[3],[4,2]][i],more:'Q13 F06',
  links:[reading('回七义原位',29,{tab:2,meaning:i}),reading('改问观察缺哪项',71,{tab:1,meaning:i})],
  quiz:[phrases[i]+'，这处优先按哪一义替换？',names,i,r.to+'。'+r.note]}
}
const fields=['食欲','脉象','舌苔','神色']
function signs({mask,arm},c){
 const missing=fields.filter((_,k)=>!on(mask,k))
 const why=(on(mask,1)?'脉词还在。':'脉象记录暂藏。')+'解释“脉有胃气”的原段仍在。'+(missing.length?'四项中还缺'+missing.join('、')+'。':'本组四项都已列。')
 return {title:'四项观察 · '+(missing.length?'缺'+missing.length+'项':'齐列'),controls:sources('课堂举例 · 只收起观察记录',mask,fields)+row('在腕区查脉词','arm',['不定位','左腕','右腕'],arm,3),
  plot:compare('词义仍在','从脉的节奏读和缓之意','观察记录',4-missing.length+' / 4')+
   ledger(fields.map((name,k)=>[name,on(mask,k)?['进食意愿如常','脉来不急，节奏舒缓','本例记为如常','面部有光泽'][k]:'本项未列','',on(mask,k)])),
  scene:arm?multiple({mixed:0,wrist:1,arm:arm-1},c,'').scene:undefined,
  bodyText:why,caption:'腕区只供找图。四项来自同一组举例，未录与异常分开。',
  contrast:'练习检查记录的完整性，不能从一词推知预后。',bids:'BRV3HWXD BRCS7LLL',rows:[2,5,3],
  links:[reading('回脉词',58,{tab:3}),reading('看课堂腕区图',38,{tab:3,wrist:Number(!!arm),arm:arm===2?1:0})],
  quiz:['还保留脉象义，四项记录是否齐全？',['词义也丢失','仍有缺项','记录齐全'],missing.length?1:2,why]}
}
const parts=['太阳','阳明','少阳','太阴','少阴','厥阴']
// Each entry belongs to a passage. Even within a heading there can be two explanations.
const cases=[
 [['桂枝汤','BRKHEB53','和营卫','从营卫所自出，再谈调和胃气。']],
 [[3,'BRFFAQVX','缓其寒','作者先虑大寒，再说顾护胃气。'],['调胃承气汤','BRHWF7UY','甘缓和中','从缓下与承顺说到方名。']],
 [[7,'BRBHWJRC','和中','文中把和中、和营卫放在诸药相协的讨论里。']],
 [['小建中汤','BRHAC46N BRMLF67S','建中','作者从中气与生化之源释名。'],[5,'BRBU9C4W BRMLF67S','重振中焦','从中焦写到清升浊降。']],
 [['四逆汤等','BRFW4RTJ BR62VLD8','温中调中','三方同段，下文再解释。']],
 [['乌梅丸','BR8UKVMF','调中斡旋','在寒热并举处谈和胃。此处据校读结果作厥阴。']]
]
function essays({part:i,other:j},c){
 const options=cases[i],entry=options[j],caption=n=>typeof n==='number'?c.layouts[n][0]:n
 const [id,bid,verb,why]=entry,name=caption(id),ref=i?cases[0][0]:cases[1][0]
 const answers=[verb,ref[2],'两条理由可以互换'].sort()
 return {title:parts[i]+'篇 · '+name,controls:row('按六经篇次找段','part',parts.map(name=>name+'篇'),i,3)+(options.length>1?row('同一篇还有一例','other',options.map(r=>caption(r[0])),j,2):''),
  plot:fork('固定顾胃这一问，比较段落里的理由','顾胃',[[verb,name],[ref[2],caption(ref[0])]])+
   compare(name,bid,caption(ref[0]),ref[1]),bodyText:why+' 对读另一段。'+ref[3],
  caption:'当前段在上，参照段在下。先读第二册这里的用词，再换到方意图。',
  contrast:'六段只是篇目索引。共用顾胃这一问，不能互换方名或从病类选方。',bids:bid+' '+ref[1]+' BRJP5SGE',rows:[0,1],more:'Q13',
  links:[reading('同名六经另读',59,{termNo:i}),i===0&&reading('桂枝汤九应',65),typeof id==='number'&&reading('回方意图 · '+name,24,{tab:3,chart:id,spot:0}),id>=5&&reading('圆转 · '+name,66,{chart:id})],
  quiz:['哪句属于当前上栏原段？',answers,answers.indexOf(verb),name+' · '+why]}
}
export const gastricMeanings=inquiry(71,{meaning:4,mask:15,arm:0,part:0,other:0},'PBR6RY8B6 PBRJVZJXF PBR3M7QX5 PBRV3HWXD PBR8EP3WC PBRLCQHHN PBRJP5SGE PBRHAC46N',
 'stomach.0 stomach.2 stomach.4 stomach.5 stomach.6 Q11.4',
 [['词义外展',scope],['四项观察',signs],['六段方论',essays]],(s,k,n)=>{
  if(k==='part')s.other=0
  s[k]=n
 })
