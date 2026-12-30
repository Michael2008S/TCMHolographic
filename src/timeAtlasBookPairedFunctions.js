import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {decide,detail} from './timeAtlasBookSteps.js'
import {figure,line,text,light,partner} from './timeAtlasStudyKit.js'
import {ledger,on} from './timeAtlasSeminarInquiry.js'
import {reading} from './timeAtlasSeminarKit.js'

const pairs=[
 {id:1,left:'心',right:'小肠',channels:['手少阴','手太阳'],task:'承接食物，分清浊。',join:'谈血的生成时，把心气与小肠所取的精微放在一起。',back:'同谈化血，是否已经说明心怎样影响小肠？',sources:[['PBRET5Y3Q','BR45K654'],'PBRVCDCVG',['PBRET5Y3Q','BR45K654']]},
 {id:3,left:'肺',right:'大肠',channels:['手太阴','手阳明'],task:'把糟粕向下传送。',join:'肺的肃降有助于大肠传导。',back:'大肠传导通畅也有利于肺气下降。',sources:[['PBRCF2QNR','BRDXNLZ5'],'PBRCF2QNR','PBRVAM5UP']},
 {id:4,left:'肾',right:'膀胱',channels:['足少阴','足太阳'],task:'贮存与排出尿液。',join:'用肾的气化和固摄说明膀胱如何开合。',back:'能否反过来说开合调节肾的气化？',sources:[['PBR7YC3R8','BRR4VZQR'],['PBR7YC3R8','BRMLKTUS'],['PBR7YC3R8','BRR4VZQR']]}
]
const layers=['络属','职分','相助']
function overlay(r,m){
 const buttons=[]
 let svg=''
 for(let i=0;i<3;i++){
   const active=on(m,i),tone=active?['#9addff','#ffe2a1','#8ae2c6'][i]:'#829c9c',y=i*61+30
   const [l,h]=i===0?r.channels:i===1?['单问',r.right]:[r.left,r.right]
   svg+=line(65,y,255,y,tone,1.6,active?'':'stroke-dasharray="4 4"')+text(35,y,l,tone)+text(285,y,h,tone)
   buttons.push([160,y,'mask',m^(1<<i),layers[i]+(active?' · 收起':' · 补回'),active,134,tone])
 }
 return figure('三层可以单独收放。横线表示并读，虚线表示缺说明。',184,svg,buttons)
}
function problem(s){
 const {pair:i,mask:m,reverse:d,liquid:q}=s,r=pairs[i],fluid=i===0&&q
 const base=on(m,0),task=on(m,1),join=on(m,2),other=i===1
 const known=join?d&&!other?1:0:2
 const what=fluid?'从吸收水液一面讲主液。':r.task
 const check=d?r.back:r.join
 const label=r.left+'与'+r.right
 return {focus:label+' · 三层分读',subject:label+'怎样相联',
  controls:options(s,['pair','选一对',pairs.map(p=>p.left+'和'+p.right),1],['reverse','协作所问',['先读一向','反过来问']],...(i?[]:[['liquid','小肠的职分',['清浊分判','主液']]])),
  diagram:done=>overlay(r,m)+ledger([
   ['络属',base?'在经脉关系中互为表里。':'未给配对说明。',null,base],
   ['职分',task?what:'未给本职说明。',null,task],
   ['相助',join?r.join:'未给联系说明。',join&&d?r.back:null,join]])+
   detail(done&&other?'传导还可另问胃气等条件，不能只从肺来解释。':'横线表示本题一起读的项目。反问不会自动生成一条新关系。'),
  questions:[decide('layers'+i+(m&3)+Number(fluid&&task),'只看前两层，能直接核实哪几项？',base&&task?0:base||task?1:2,[
    ['两项都在','配对与本职各有说明。'],['仅核一项',base?'配对没有替腑写明本职。':'已有本职说明，但没给经脉配对。'],['两项均缺','相助一栏不能代替前两栏的记录。']],i),
   decide('cooperate'+i+d+Number(join),(d?'反过来问，':'就第一种读法，')+'能核到哪一步？',known,[
    ['有说明支持',known===0?check:'只据题面核查本次所问。'],['只留原说','只有原来的关系。反过来提问没有得到另一条说明。'],['相助暂缺','两边并列和腑的本职都不能补这层关系。']],d+1)],
  before:'把表里关系、腑的职分和两者如何相助分成三层。',instruction:'先只留络属，再加职分。最后单独打开相助，换到另一端发问。',
  after:'肺与大肠的两个方向分别有据。心、小肠同谈化血，以及肾与膀胱的开合，都不能随意倒读。三维只供认位置。',
  sources:[base?r.sources[0]:null,task?fluid?'PBR4PGSR7':r.sources[1]:null,join?r.sources[2]:null,
   other&&join&&d?['PBRVAM5UP','BRL2ET73']:null,other&&join?'PBRLP9CSL':null,...(!m?[i===0?'PBRET5Y3Q':i===1?['PBRCF2QNR','BR8CCLA3']:'PBR7YC3R8']:[])].filter(Boolean),
  witnesses:['pair.'+r.id+' '+label,fluid&&'fluids.3 液与津',other&&join&&'Q21.0 两向核对'].filter(Boolean),
  links:[reading('大小肠的不同所问',67),reading('另看表里',36)],
  scene:m?{lights:base||join?[light(r.id),partner(r.id)]:[partner(r.id)]}:undefined,
  quiz:['只说两经互为表里，能补上几条具体协作说明？',['一条','两条','一条也不能'],2,'还要说清楚谁在什么条件下帮助了谁。']}
}
export const pairedFunctions=caseLesson(231,{pair:0,mask:7,reverse:0,liquid:0},problem,
 s=>({pair:(s.pair+1)%3,mask:(s.mask+6)%8,reverse:1-s.reverse}),
 '脏腑协作与形神',['图示传统经脉关系与脏腑分工。','同一条材料可谈两层，逐层核它说了什么。','双向说明要分别落实，单有配对不能代证。','未给出说明时保持空位。没有画出物质通道。'])
