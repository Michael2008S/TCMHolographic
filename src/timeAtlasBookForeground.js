import {row,group,pick,figure,circle,line,text,compare} from './timeAtlasStudyKit.js'
import {workshop,reading,original,gold,mint,blue,ink,rose} from './timeAtlasSeminarKit.js'

const clues=[
 ['date','时候','按历已入秋','历注','ARZYWCQ5 ARULRLUR'],
 ['weather','天气','当晚有雨','同地日志','AR9276ZT'],
 ['leaf','物候','此树仍未落叶','现场观察','ARGS3S42 AR9276ZT']
]
const record=(s,c)=>c.stories[1][1]+(s.prior?c.stories[1][2+s.person]:'平素未记。')
const words=(i,n)=>!n?'未记':n===2?'已记落叶':clues[i][2]
function material(s,c){
 const quote=record(s,c)
 const active=clues.filter(([key])=>s[key])
 const pins=[],art=clues.map(([key,label,,source],i)=>{
   const y=81+58*i,on=s[key],tone=on?i===2&&on===2?rose:mint:ink
   pins.push([55,y,key,on?0:1,label+(on?' −':' ＋'),!!on,91,tone])
   return (on?line(101,y,150,y,tone,2,'class="studyTrace"'):'')+
     circle(152,y,4,tone)+text(237,y-10,words(i,on),on?gold:blue)+text(237,y+11,on?source:'仍未知',on?mint:blue,12)
 }).join('')
 const labels=active.map(t=>t[1]).join('、')||'尚无外候'
 return {title:'昨晚怕冷 · '+labels,controls:row('同一句问得的记录','person',['甲','乙'],s.person,2)+
    group('平素与物候各自留存',pick('prior',1-s.prior,s.prior?'撤平素':'补平素',!!s.prior)+pick('leaf',2,'改记已落叶',s.leaf===2)),
  plot:figure('三条独立记录，点左侧增减。实线为有记录，未记则断开',234,
    text(160,19,'问得 · 昨晚怕冷',gold,18)+text(160,44,'记录项目　　　　　　　　资料来源',blue,12)+art,pins)+
    compare('原话 · 内候',quote,'外候 · '+active.length+' 项',active.map(([k])=>words(clues.findIndex(t=>t[0]===k),s[k])).join('，')||'日期、天气、树叶均未知'),
  caption:'课堂续写。历注只给季节位置，天气与草木各有自己的记录。增减一项，只改变这一条线。',
  bodyText:s.leaf?(s.date?'可把历法与这一棵树并看。树叶的记录仍不能代表当地全部物候。':'可描述这一棵树，不能凭它填上历法位置。'):'物候未记。既不能说叶已落，也不能说叶未落。'+(s.weather?'雨的记录仍在。':'天气也未记。'),
  contrast:'问得“昨晚怕冷”，只知道当事人如何回忆。此刻感受仍未知。一次感受、年龄或性别都不能独立判证。',
  bids:'ARGDPG62 ARBMTNJ4 ARBCKWGC '+active.map(t=>t[4]).join(' '),refs:'课堂改编 · BK7US3YA、BK93TBF6、BKL6NJJX、BK97GREM、BK87Z6TK',
  teachers:[original('Q11',3),original('R28',1)],
  links:[reading('甲乙三时 · 同一句怕冷',39,{story:1,visit:1,prior:s.prior}),reading('换听咳声 · 问与闻',38,{tab:1,sourceMode:1})],
  quiz:s.leaf?['叶的记录能说明什么？',['一地气温','这棵树的状态','当事人的证'],1,'仅有一棵树的一次观察。历注、天气与人的感受都另有来源。']:
   ['物候栏空白，能说树还没落叶吗？',['能','不能'],1,'没填只表示未记录。要说没落叶，需要一条明确的观察。']}
}
const layers=[
 ['总候与分候','一项所见','相关诸候','书中把症状看成可见的一项。把同阶段有关的各项合起来考虑，才谈得上总候。','ARJBU4VZ ARGDPG62'],
 ['显候与隐候','眼前表现','可能被忽略的背景','平素、年龄、性别、特殊生理状态都可能在背景里。作者还把节候偏离常位而未被察觉的情形列作外候中的隐候。','ARBMTNJ4 AR9276ZT'],
 ['内候与外候','人体','环境','前者含病理表现与体质等，后者含气候（包括时候）、地候和物候。同一材料可换提问角度。','ARBCKWGC ARZYWCQ5 ARULRLUR ARSX72Q6 ARGS3S42 BRXPH4UR']
]
function classify(s,c){
 const [name,a,b,bodyText,bids]=layers[s.angle]
 return {title:name,controls:row('保留材料，换提问','angle',layers.map(t=>t[0]),s.angle),
  plot:compare(a,[record(s,c),'昨晚怕冷 · 问得',record(s,c)+'年龄未记。'][s.angle],b,
    [s.date||s.leaf||s.weather?'须并看已有的各项记录。':'尚缺环境记录。',s.prior?'平素另有叙述。':'体质、年龄未知。',
    clues.map(([k,label],i)=>label+' · '+words(i,s[k])).join('，')+'。地候未记。'][s.angle])+
    compare('换一个比喻','只看动爻','再问背景','时、位、承、乘与应'),
  caption:'“显隐”问是否突出，“内外”问所指范围。两者可以重叠，不用填满四格。',bodyText,
  contrast:'动爻是作者借来的比喻。不能把人事材料分派给卦位，再据此推断疾病。',bids:bids+' ARCYN95P',
  teachers:[original('R15',2),original('R16',0)],links:[reading('爻位与相应',31,{rule:3}),reading('图 339 · 体质与证',39,{tab:1})],
  quiz:['隐候只限人体吗？',['只限人体','还有外候'],1,'作者也谈到可能被忽略的气候与物候变化。']}
}
function blind({sample,flip,reveal},c){
 const cold=!sample,a=cold?c.stories[1][1]:'同一件事 · 咳声'
 const list=cold?['问得昨晚怕冷，按历入秋。','问得昨晚怕冷，按历入秋，另见此树叶未落。']:['听到一声咳嗽。','当事人说刚才咳过。']
 const sources=cold?['叙述、历注','叙述、历注、物候']:['闻得','问得']
 return {title:'两次记录 · '+(cold?'原话不变':'换咳声'),controls:row('换材料','sample',['怕冷','咳声'],sample,2)+
   group('先判断，再核对',pick('flip',1-flip,'交换两份')+pick('reveal',1-reveal,reveal?'盖住来源':'揭开来源',!!reveal)),
  plot:compare('记录一',list[flip],'记录二',list[1-flip])+(reveal?compare('来源一',sources[flip],'来源二',sources[1-flip]):''),
  bodyText:a+'。先找两份记录共同支持的部分，再找只能在一栏成立的判断。',caption:'编者盲比。左右两份不表示病程的先后。',
  contrast:'两次材料的差异不能用来填补缺失记录。',bids:cold?'ARGDPG62 ARGS3S42 BRXPH4UR':'BRPY7GWB BREFFWTG',teachers:[original('Q11',cold?5:2)],
  links:[reading('直接听见和转述',38,{tab:1,sourceMode:flip})],
  quiz:[cold?'哪份有物候观察？':'哪份直接听见咳声？',['记录一','记录二','都没有'],cold?1-flip:flip,cold?'只有明确写树叶的那一份有物候。':'亲耳听到与听人转述属于两种来源。']}
}
export const foreground=workshop(43,{prior:0,person:0,date:1,weather:0,leaf:1,angle:0,sample:0,flip:0,reveal:0},
 'PARJBU4VZ PARP57T8Q PARSX72Q6 PBRTXWN6V',[['逐条增减',material],['分清三问',classify],['盲比',blind]],
 (s,k,n)=>{s[k]=n;if(k==='sample'||k==='flip')s.reveal=0})
