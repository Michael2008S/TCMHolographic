import {row,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {gold,blue,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const labels=['甲手记','乙问答','丙转抄','另测','散页','节律']
const names=['甲','乙','丙']
const notes=[
 ['甲感到，甲写下','本人记录','感受来自甲本人。','只是转述','甲没有引用别人的话。'],
 ['乙问甲，乙记答话','问得转述','乙记下的内容仍来自甲。','乙也感到','能复述，不表示乙有同样感受。'],
 ['丙从乙的问答抄来','转抄问答','丙只转写了乙的记录。','丙又问甲','未见丙直接发问的记录。'],
 ['乙看室温计，乙登记','现场读表','仪表示数由乙亲自读到。','复述甲感受','它描述的是房间。'],
 ['未署名，来路待查','来路不明','记录者和取得方式都未交代。','新增体验','单凭字迹不能多算一人。'],
 ['课外旁注，没有时点','概念比方','这里分说身体、呼吸和心神，借节拍说协调。','呼吸实测','未登记任何一次实际观察。'],
 ['读数撤回，所记留空','没有读数','不能从感受反推出仪表记录。','补录同温','即使另一次有数据也不能移用。']
]
const angles=['甲能说自己的感受。要知道读表经过，得问乙。','乙能说自己问了什么。甲当时的感受仍须引述甲。','丙只拿到抄本。想知道问答的经过，还要向乙核对。']
function problem({time,viewer,slip,sampled,late}){
 const meter=time?late:sampled
 const now=time?'午后':'清早',feeling=time?'不觉得冷':'觉得冷',name=names[viewer]
 const j=slip===3&&!meter?6:slip
 const [method,label,why,miss,hint]=notes[j]
 const first=ask(labels[slip]+'的内容怎样取得？',j,[label,why],[miss,hint],
   j===3?['丙的抄本','室温计的记录有自己的来路。']:['直接读表','要有仪表记录才可这样说。'])
 const number=meter?2:1
 const second=ask('只数'+now+'可核的独立观察',number,[meter?'两路':'一路',meter?'一路是甲的体验，另一路是乙对室温的记录。':'只剩甲的那次体验能核实。'],
   meter?['一路','读表这件事有单独的来源。']:['两路','乙问与丙抄都没有增加新的观察。'],
   ['三路以上','一条记录在几张纸上出现，仍可能同源。'])
 const witnesses=['Q11.0 合看来源']
 if(j===1||j===2)witnesses.push('Q11.3 追问材料')
 if(j===2||j===4)witnesses.push('Q11.5 缺项')
 if(j===3)witnesses.push('R07.0 读表')
 if(j===6||j===4||j===0)witnesses.push('R07.1 体验')
 if(j===5)witnesses.push('F13.3 三个侧面','F13.0 治节')
 const descriptions=[feeling,'答 · '+feeling,'抄 · '+feeling,'室温 21 ℃','记有凉意','身息心如合拍','原格空白']
 return {subject:'谁观察谁记录',focus:name+'的视角 · '+now,questions:[first,second],
   controls:row('只核这一回','time',['清早','午后'],time,2)+row('换谁来说明','viewer',['体验者甲','提问者乙','抄写者丙'],viewer,3)+
    row('第一问 · 指定一栏','slip',labels,slip,3)+row(now+'的室温记录',time?'late':'sampled',['撤回','保留'],meter,2),
   diagram:done=>{
     let art=''
     for(const [i,period] of ['清早','午后'].entries()){
       const lit=time===i,has=i?late:sampled,tone=lit?mint:ink,y=26+i*45
       art+=text(32,y,period,tone)+tag(117,y,'甲 · '+(i?'不觉冷':'觉冷'),tone,108)+tag(249,y,has?'乙 · 21 ℃':'读数空白',has&&lit?blue:tone,124)
     }
     art+=line(9,98,311,98,ink)
     for(let i=0;i<3;i++){
       const x=53+107*i,tone=viewer===i?gold:mint
       art+=tag(x,132,labels[i],tone,84)
       if(i)art+=line(x-65,132,x-42,132,mint)
     }
     const tail=done?'本次可核 '+number+' 路':'横线连接传话的纸张'
     art+=text(160,167,tail,gold)
     return figure('两次记录。正在读'+now+'。甲'+feeling+'。乙'+(meter?'记下室温 21 ℃。':'的读数空缺。')+tail,183,art)+
       compare(labels[slip]+' · '+descriptions[j],method,name+'能说什么',angles[viewer])
   },
   before:'上方两次记录分开算。先查指定栏的来路，再数选中时点有几路可独立核对。金色边框表示谁在说。',
   instruction:'散页和节律旁注都放在手记之外。换到另一个人说话，可以改变所知的范围，不会新增观察。',
   after:'只核可追溯的体验和读数。室温记录不能代写一个人的感受。身、息、心的节律说法只作旁读。',
   sources:['PAR5B42JJ',['PBRUURDSG','BRK87WJ6'],...(j===5?[['PBRATJRRX','BR63XPZ6'],['PBRATJRRX','BR9PGAZW']]:[])],witnesses,
   links:[reading('换声响看来源',89,{tab:1,via:Number(j===1||j===2)}),
     j===5?reading('读治节',54,{tab:1}):reading('同温与所感',32,{tab:2,context:time}),
     reading('把记录交给下一人',164,{time,viewer:(viewer+1)%3,slip,sampled,late})],
   quiz:['乙问了一遍，丙又照抄，原先甲的一次感受算几次体验？',['一次','两次','三次'],0,'转述次数和体验次数分开核算。']}
}
export const observationOrigins=evidenceLesson(164,{time:0,viewer:0,slip:0,sampled:1,late:1},problem,(s,k,n)=>{
 if(k==='nextPair'){s.slip=(s.slip+1)%labels.length;s.viewer=(s.viewer+1)%3;return}
 if(!['time','viewer','slip','sampled','late'].includes(k))return false
 const last=s.time?s.late:s.sampled
 s[k]=n
 if(k==='viewer')return false
 if(k==='slip')return 'first'
 if(k!=='time'&&last===(s.time?s.late:s.sampled))return false
 if(s.slip!==3||last===(s.time?s.late:s.sampled))return 'second'
},'观察辨机',[
 '甲乙丙与室温数值均为虚构。治节旁注只讨论传统比拟。',
 '感受、仪表、问答、抄本各有取得方式。',
 '按当前时点逐一核对来路。同一条问答被抄走后仍共用来源。',
 '无署名的纸条待问。撤下测量的一格不自动补值。'
])
