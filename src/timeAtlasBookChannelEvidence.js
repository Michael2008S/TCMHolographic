import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {figure,line,text,circle,pick} from './timeAtlasStudyKit.js'
import {ledger,on} from './timeAtlasSeminarInquiry.js'
import {reading} from './timeAtlasSeminarKit.js'
import {decide,detail} from './timeAtlasBookSteps.js'
import {pointPairScene} from './timeAtlasBookPointAndLine.js'

const kinds=['正经','经别','经筋','皮部']
const pairs=[[1,4],[0,2],[3,4]]
const identity=[['都非本经','没有一张题签与所查经相符。'],['一张相符','只核到一处。列名相同也得再看属于哪一经。'],['两张相符','两个点都能在这条经的点表查到。']]
const extent=[['仅看说明','当前层缺可用的独立点线材料。'],['只标核到的点','只复用已有点位。两点之间如何经过仍缺根据。'],['可读本经表线','有独立的本经表线，不能据此反推点线的发现顺序。']]
function problem(s,c){
 const {channel:i,source:j,side,position:p,mixed,layer,mask:m,line:l}=s
 const slots=pairs[p].map((column,k)=>{
   const row=k&&mixed?(j+1)%12:j
   return {row,point:c.shuRows[row].points[column],has:on(m,k)}
 })
 const matches=slots.filter(x=>x.has&&x.row===i),count=matches.length
 const ids=slots.map(x=>x.has?x.point.code:'-').join(',')
 const hasAlias=slots.some(x=>x.has&&x.point.alias)
 const band=layer?0:l===1?2:count?1:0
 const cue=[null,c.network.divergences[i].join('、'),c.network.sinews[i].join('、'),c.network.skinHint[i]][layer]
 const archive=l===1?i:(i+1)%12
 const title=c.short[i]+' · '+kinds[layer]
 const dots=slots.map(({point,row,has},k)=>{
   const x=76+k*168,tone=has?'#96ead7':'#779796'
   return circle(x,30,9,tone,has?tone:'none')+text(x,60,has?point.name+' · '+point.role:'未给点签',tone,14)+
    text(x,82,has?c.short[row]+' · '+point.code:'只留题位',tone,12)
 }).join('')
 const color='#dfc187'
 const proof=l?line(36,168,284,168,color,2):line(36,168,110,168,color,2)+line(210,168,284,168,color,2)
 const board=figure('两张点签与另查的表线。点签按题位排，点距无含义。',216,
   dots+proof+text(160,193,l?c.short[archive]+' · 另有表线':'表线 · 中段未给',color,14),
   slots.map((x,k)=>[76+k*168,120,'mask',m^(1<<k),'甲乙'[k]+(x.has?' · 收起':' · 补回'),x.has,112]))
 const scene=band===2?{routes:[i],lights:[],legend:'独立表线 · 不由两点推算'}:band===1?
   pointPairScene(matches.map(({point})=>c.markedPoint(point.code,side,point.alias?'按表候选':'核到的点'))):undefined
 if(scene?.mark&&matches.some(x=>x.point.alias))scene.legend='按编号标表内候选 · 省称待核'
 return {focus:title,subject:'先核点签，再查可画范围',
  controls:options(s,['channel','换所查经，手里点签不动',c.short,4])+
   '<div class="studyLinks">'+pick('source',i,'改从'+c.short[i]+'取签',i===j)+'</div>'+
   options(s,['position','甲、乙取哪两列',pairs.map(cols=>cols.map(k=>c.shuRows[j].points[k].role).join('与'))],
    ['mixed','乙签所在行',['与甲同行','换别经同列']],['line','独立查表线',['中间有缺','给本经','给别经']],
    ['layer','待显示的层',kinds,4],['side','点位镜像',['左侧','右侧']]),
  diagram:done=>board+ledger([['现在问',title,cue||'只核所查经的本层资料'],done&&['可确认',extent[band][0],extent[band][1]]])+
   detail(hasAlias?'此处按完整穴名和编号核对表内项。仅凭省称无法确定唯一所指，位置按候选提示。':'两张点签与表线分开摆。改从本经取签时仍按乙签的换行设置。'),
  questions:[decide('point'+i+ids,'所给点签里，几张属于'+c.short[i]+'？',count,identity,i+p),
    decide('range'+i+ids+layer+l,'本次所查图层，最多能显示到哪一步？',band,extent,l+1)],
  before:'先读经名和点签，另查所给表线。相同的五输角色不能确定同一条经。',
  instruction:'把乙换成别经同列。再锁住两张点签换经，最后只换左右侧，对照三维能留下什么。',
  after:'这里试读已有表线和点位。经脉命名及取时另有讨论，都不能补足体表几何。经别、经筋、皮部只显示文字范围。',
  sources:[['PBRDFJGFD','BRPY2MCQ'],['PBRB9EZRK','BR3EDHEZ'],'PBRDN85XR',layer?['PBR6UFUV7','BRAYA48H']:null,l===2?['PBRGHNLMK','BRCB2ZV8']:null].filter(Boolean),
  witnesses:['Q08.0 读五输列',c.shuRows[j].yin?'Q08.1 阴经':'Q08.2 阳经',layer&&'R38.1 结构须另证'].filter(Boolean),
  scene,links:[reading('另题 · 查本经的荥与合',197,{channel:i,side,layer:[0,1,3,4][layer],file:3,atlas:Number(l===1)})],
  quiz:['两经同一列的点签交换了，首先核什么？',['左右侧','所属经与编号','两点间距'],1,'同列说的是角色，在册身份仍须逐个核。']}
}
export const channelEvidence=caseLesson(235,{channel:0,source:0,side:0,position:0,mixed:0,mask:3,line:0,layer:0},problem,
 s=>({channel:(s.channel+1)%12,source:s.channel,position:(s.position+1)%3,mixed:1-s.mixed,line:(s.line+1)%3}),
 '经络与辨察',['课堂沿用已登记的经穴与表线资料。','点签和表线分查，正经与附属层分查。','只按所查层和所属经显示可核的材料。','缺线留缺，不补画结构。换侧只换点位的显示。'])
