import {row,figure,line,text,circle,polar,compare,body,partner} from './timeAtlasStudyKit.js'
import {mint,blue,gold,ink,reading} from './timeAtlasSeminarKit.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const locks=['方向','卦名','脏腑']
const plates=['后天主图','先天辅助']
const topics=['五行主配','形体取象','另问职分']
const examples=[
 ['心与火','心','主表读离火与心。同位再取别的意象，理由要另写。','F04.0 心的职分','PBRLTFD4D',1],
 ['脾与土','脾','主表读坤土与脾。换到居中的说法就要另列位置。','F06.0 脾的职分',['PBRLTFD4D','BRWTGAPE'],2],
 ['肾与水','肾','取坎为水来讲肾主水。内外的画法又可用来讨论藏的意思。','F16.0 水液','PAR27GGJW',4],
 ['肾纳气','肾','另从坎的中画借意，讨论肺气归肾。由水的名称不能得出纳气的过程。','F17.0 纳气',['PAR27GGJW','AR3EHK7J'],4],
 ['肺另配火','肺','另有从形与位置谈火的分配。本课主表仍按金来读肺。','R19.1 旁读异配',['PBRLTFD4D','BR3JFYJX'],3],
 ['肺的宣发','肺','只挑向外宣散这一面借作比方，不能用一个动作替换整脏归类。','R19.2 一项兼性',['PARN4BTKW','ARX2HXVS'],3],
 ['肺的阴阳','肺','另问肺在某组阴阳分法中的位置，先查所用的说法。','R20.1 阴阳另论',['PARDPWDVH','ARJRZYFU'],3]
]
function directionQuestion({lock:l,dir:i,plate:p,aux,match},yi){
 const names=yi.grid(p),g=yi.later[i],o=yi.organs[i],n=names.indexOf(g)
 if(p&&!aux)return ask('只看展开的图，能查所选的辅助图吗？',i,['要先恢复','主图不能补写另一图的排列。'],
  ['可照主图','同一方向不保证对应同一个符号。'],['挪动脏位','图表开关不改变人体位置。'])
 if(l===2){
   const missing=p||!match
   const count=yi.organs.filter(x=>x===o).length
   const item=k=>[k+' 处',k===count&&!missing?'同名项分别计，保留主表原来的位置。':'只有当前图及归类表中相应的格才可计入。']
   const empty=['本栏不计',p?'此处先天图只供参看，不把主表的脏腑挪过来。':match?'主表正在显示。':'配属一行已经撤回。']
   return ask('只看选中的图，'+o+'有几处配属可查？',i+p,missing?empty:item(count),item(3-count),missing?item(count):empty)
 }
 const at=k=>[l?yi.direction[k]:names[k],plates[p]+'的'+yi.direction[k]+'标有'+names[k]+'。']
 const j=l?n:i
 return ask(l?'沿用'+g+'，在所查的图中移到哪方？':'锁住'+yi.direction[i]+'，当前所查是哪一卦？',i+p,at(j),at((j+2)%8),at((j+6)%8))
}
function disc(s,yi,p,x,done){
 const {dir:i,plate,aux,lock,match}=s
 const selected=plate===p,color=selected?gold:blue
 let art=text(x,13,plates[p],color)+circle(x,105,69,selected?gold:ink)
 if(p&&!aux)return [art+text(x,105,'已收起',ink),'辅助图已收起']
 const grid=yi.grid(p),summary=[]
 for(let j=0;j<8;j++){
   const hit=lock===0?i===j:lock===1?yi.later[i]===grid[j]:!p&&match&&yi.organs[j]===yi.organs[i]
   const [a,b]=polar(j+6,8,53,x,105)
   const tone=done&&hit?gold:p?blue:mint
   const name=lock===2&&!p&&match?yi.organs[j]:grid[j]
   summary.push(yi.direction[j]+'方'+name)
   art+=text(a,b-7,yi.direction[j],tone,11)+text(a,b+7,name,tone,14)
   if(done&&hit)art+=circle(a,b+1,16,gold,'none')
 }
 return [art+text(x,105,p?'参':'主',color),summary.join('，')]
}
function basis(s,yi){
 const {dir:i,topic:q,caseNo:k,shape,match}=s
 const g=yi.later[i],o=yi.organs[i],mark=yi.physical[g],phase=yi.element[i]
 const label=mark==='目'?'眼区':mark==='股'?'大腿':mark
 const site=o==='胃'?{lights:[partner(2)]}:body([0,0,1,2,3,3,4][i])
 const old=reading('回方位看两处土',125,{tab:0,dir:i})
 if(q===2){
   const [title,name,hint,row,source,organ]=examples[k]
   const cross=name!==o
   const right=cross?['对象不同','方向仍在'+yi.direction[i]+'，主表此处配的是'+o+'。']:
     k<3?['可按主配','所问对象和五行配属都与当前格相合。']:['另取理由','对象虽同，当前问题还须单独的取义。']
   const miss1=cross||k>=3?['可按主配','还要看主表同一格能否直接回答这个问题。']:['另取理由','本题只查主表的一项。']
   const miss2=cross?['另取理由','先核对对象，换到同一脏才能继续问。']:['对象不同','表中这一处确实指向'+o+'。']
   const question=match?ask('按这一方的主配，能直接讲「'+title+'」吗？',k+i,right,miss1,miss2):
    ask('主配已撤，能做这一格的对象核对吗？',k,['缺主配','先把方位与脏腑的配对表放回。'],['用口象补','形体与脏腑各有取法。'],['按方位猜','没有给出本题约定的主表配属。'])
   return {question,topic:title,hint,source,row,scene:match&&!cross?site:undefined,
    link:k>=4?reading('肺的不同读法',109,{tab:0,basis:k===4?0:k===5?2:1}):
     reading('原脏职分',13,{part:0,organ,role:k===2?1:k===3?2:0})}
 }
 const given=q?shape:match
 const answer=q?mark:o+phase
 const detail=q?'形象借'+mark+'来讲。'+(g==='兑'?'取上画中断，好比张口。':'这是形体类比。'):'这道题固定后天表。'+phase+'与'+o+'在一格。'
 const need=q?'缺形态':'缺配属'
 const question=ask('另用后天'+g+'，只问'+topics[q]+'。',i*2+q,
   given?[answer,detail]:[need,'本栏收起后，不能拿相邻分类填上。'],
   [q?o+phase:mark,q?'这要用五行主配。':'这要另问形体。'],given?[need,'当前所需的一栏还在。']:[answer,'题中已撤去这条理由。'])
 const row=i<2?'R09.2 肝与木':i===2?'F04.0 心的职分':i===4||i===5?'R19.0 肺与金':i===6?'F16.0 水液':'Q24.2 比较土的时位'
 return {question,row,topic:q?'看形体':'查五行',hint:given?detail:'缺少所问的一栏，先补条件。',
   source:q?g==='兑'?['PARW6767U','AR3JVYV4']:['PAR5FGJXK','AR35GA39']:i===4?['PARN4BTKW','ARX2HXVS']:['PBRYCMYEK','BRDSNDAZ'],
   scene:given?q?{spot:[yi.locks[g],gold,label]}:site:undefined,link:old}
}
function problem(s,c){
 const {dir:i,lock:l,plate,match,shape,topic:q,caseNo:k}=s,yi=c.yi,g=yi.later[i]
 const obj=[yi.direction[i],g,yi.organs[i]][l]
 const b=basis(s,yi)
 const words=yi.bits[g]
 return {focus:'锁'+locks[l]+' · '+obj,subject:'主配和旁读',scene:b.scene,questions:[directionQuestion(s,yi),b.question],
   controls:row('先锁住什么','lock',locks,l)+row('主图定位','dir',yi.direction,i,4)+
    row('第一问只查','plate',plates,plate,2)+row('辅助图','aux',['收起','展开'],s.aux,2)+
    row('第二问另查','topic',topics,q)+(q===2?row('固定方向另换对象','caseNo',examples.map(e=>e[0]),k,3):'')+
    row('五行主配','match',['撤去','保留'],match,2)+row('形体线索','shape',['撤去','保留'],shape,2),
   diagram:done=>{
     const [left,a]=disc(s,yi,0,80,done),[right,d]=disc(s,yi,1,240,done)
     let art=left+right+line(12,190,308,190,ink)+text(68,218,'另查 · '+g,blue)
     if(shape)for(let j=0;j<3;j++){
       const y=230-j*12
       art+=words[j]==='1'?line(128,y,192,y,mint,5):line(128,y,154,y,mint,5)+line(166,y,192,y,mint,5)
     }else art+=text(160,218,'形已撤',blue)
     art+=text(255,218,match?(done?yi.organs[i]+yi.element[i]:'配属在表'):'配属撤回',gold)
     return figure('南上，东左。主图'+a+'。'+d+'。另查'+g+(shape?['，画组',...[...words].map(v=>v==='1'?'连':'断')].join('、'):'，已撤形态'),251,art)+
      compare('所查图 · '+plates[plate],'固定'+obj+'。'+(l===2?'按同一脏腑名找齐各处。':'先辨要跟着走的是什么。'),
       '另问 · '+b.topic,done?b.hint:'以主图原来的方位为准。只用当前所需那一栏。')
   },
   before:'两圈都按南上东左读。按脏腑查，主图会改列同名项。先天图在这里仅用来辅助对看。右边不是另一张人体定位图。',
   instruction:'换图不挪动真实器官。第二问始终回到主图原来一格，形体和五行的理由可以各自撤回。',
   after:'同一方向可以换到不同的卦。同一个卦也可另查形象。两图名称不能代替形成时间的证据。人体只用于提示位置。',
   witnesses:[b.row],sources:['PBRYCMYEK',['PAR5FGJXK','AR6SW2QX'],'PARDPWDVH','PAR8P4DWE',b.source,...(q===1&&g==='兑'?['PARN4BTKW','PARW6767U']:[])],
   links:[b.link,reading('回到画组',181,{node:8+parseInt(words,2)}),reading('同一方改问'+locks[(l+1)%3],182,{dir:i,plate,aux:s.aux,match,shape,topic:q,caseNo:k,lock:(l+1)%3})],
   quiz:['关掉辅助图，主配表的依据会跟着消失吗？',['会','不会','看先天卦位'],1,'两张图在本题里承担不同的任务。']}
}
export const compassLocks=evidenceLesson(182,{dir:4,lock:0,plate:0,aux:1,topic:0,caseNo:0,match:1,shape:1},problem,(s,k,n)=>{
 if(k==='nextPair'){s.dir=(s.dir+1)%8;s.topic=(s.topic+1)%3;return}
 if(!['dir','lock','plate','aux','topic','caseNo','match','shape'].includes(k))return false
 s[k]=n
 if(k==='dir'||k==='match'&&s.lock===2&&s.topic!==1)return
 if(k==='lock'||k==='plate'||k==='aux'&&s.plate||k==='match'&&s.lock===2)return 'first'
 if(k==='aux'||k==='match'&&s.topic===1||k==='shape'&&s.topic!==1)return false
 return 'second'
},'图式查读',[
 '按当前约定取后天为主，另一圈只作辅助。异说另有取义。',
 '方位查格，卦名查方向，脏腑查全部同名项。形体取象另查一栏。',
 '主配用所选表格。借兑的上画说口，需要形态线索。',
 '撤图不借另一图补位。撤形体不借归金来画口。两图的形成先后另待材料。'
])
