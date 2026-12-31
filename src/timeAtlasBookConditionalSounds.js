import {row,figure,text,line,compare,pick,group} from './timeAtlasStudyKit.js'
import {sound} from './timeAtlasBookConditions.js'
import {mint,gold,blue,ink,rose,reading} from './timeAtlasSeminarKit.js'
import {arrow,tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

// Index by the established six-by-five grid. A separate register lists
// usable observations for ONE question per column. No name generates facts.
const columns=['水','木','金','土','火']
const conditions=['形质','数量','处所','对象']
const prompts=[
 ['水','生','木','水还可用来比滋养吗？'],
 ['金','克','木','木在本例中怎样承受金的修削？'],
 ['金','克','木','这种金可借来讲削木吗？'],
 ['土','克','水','这一条谈的是挡水吗？'],
 ['水','克','火','这一种火遇水会怎样？']
]
const cases=[
 [
  [0,{1:'水势较小',2:'沿涧流动',3:'润木'},'虽小也可借来讲滋润。',['PARKHCTC9','ARM6Q8LG']],
  [2,{1:'水势较大',3:'另谈与火相对'},'这里换了对象，不能替木作答。','PARKHCTC9'],
  [3,{},'本题只取名称。',['PARKHCTC9','ARM4EDST']],
  [2,{2:'从高处说雨水',3:'另谈火势'},'另有水火的说法，未交代木能否承受。',['PARKHCTC9','ARVUY627']],
  [0,{0:'清水',3:'木可受养'},'这一例可谈养木。另换朽木还要重问。',['PARKHCTC9','AR6HU56P']],
  [1,{1:'水量过大',3:'木难承受'},'过量时不能照搬滋养的说法。',['PARKHCTC9','ARGT582V']]
 ],[
  [2,{0:'多有弯曲',3:'另提修削'},'形状有描述，本栏没有说明能否作梁。',['PAR833EDG','ARUCQ6C9']],
  [0,{0:'堪作梁材',3:'以锋刃修削'},'可把修削和成材放在一起读。',['PAR833EDG','ARL53V48']],
  [0,{1:'木多',3:'锋刃相对'},'数量和所用的器物都要保留。','PAR833EDG'],
  [1,{0:'柔弱',3:'同遇锋刃'},'可能折损，不能照搬成梁的解释。',['PAR833EDG','ARBMSNE3']],
  [2,{0:'取弯曲的一面'},'有形状说明，缺当前对象和承受条件。',['PAR833EDG','ARUCQ6C9']],
  [2,{1:'数量另有讨论'},'与大林比较时仍要核对受力条件。','PAR833EDG']
 ],[
  [2,{2:'在水中'},'缺少同木接触的条件。',['PARS53PWT','ARFG2C6N']],
  [1,{0:'薄而少锋',3:'拿来削木'},'缺少锋锐，原来的例子不成立。',['PARS53PWT','ARNQZNVF']],
  [2,{0:'遇热易改形',3:'本项谈火'},'所给的材料能谈火，未说明能否削木。',['PARS53PWT','AREC58WR']],
  [2,{2:'夹在沙中',3:'另谈炉火'},'置身的环境和所问对象不同。',['PARS53PWT','AR3XU898']],
  [0,{0:'坚而有刃',3:'可接触的木材'},'以锋利修削木材，在这个条件下可作比。',['PARS53PWT','ARFA3BDF']],
  [2,{0:'重在装饰',3:'借光显耀'},'能说明显耀，不能由此恢复锋刃。',['PARS53PWT','AR7MWZYT']]
 ],[
  [2,{2:'在墙面'},'承载什么还要另问，没给挡水例。',['PAR4SWTKH','ARE37YH2']],
  [0,{0:'厚而坚',3:'以水势为对照'},'这一例取其能拦阻的一面。',['PAR4SWTKH','ARCLEZ5K']],
  [2,{0:'沙质',3:'另谈生金'},'论生金不能代查制水。','PAR4SWTKH'],
  [1,{2:'在路旁',3:'水反过来润土'},'这里改问水怎样帮助土，不能只留下克这条边。',['PAR4SWTKH','ARSMFRH2']],
  [2,{2:'在驿路',3:'另谈木'},'所在是一个条件，还欠挡水的材料。',['PAR4SWTKH','ARE37YH2']],
  [3,{},'本题未再列挡水的条件。',['PAR4SWTKH','ARE37YH2']]
 ],[
  [1,{2:'在高处',3:'雷雨相伴'},'此处谈相伴，不能只读成克制。',['PARA3ZBQ7','ARN33G6N']],
  [3,{},'本题只有这一格的名称。',['PARA3ZBQ7','ARSH2F5H']],
  [0,{0:'火势微',3:'与水直接相遇'},'此例可以讨论水对火的限制。',['PARA3ZBQ7','AR6GLZZC']],
  [2,{2:'高处的火光'},'水的处所还未交代，不能隔空比较。','PARA3ZBQ7'],
  [1,{1:'火势已盛',2:'山下',3:'少量的水'},'还要比较双方的量，不能少了这些条件。',['PARA3ZBQ7','ARMSSB58']],
  [2,{2:'山头',3:'另谈燃势'},'只见位置和燃势，没有给水的条件。',['PARA3ZBQ7','ARWM9HBL']]
 ]
]
const answers=['可举本例','另有变化','资料待核','只列名称']
function assess(col,index,mask){
 const [kind,details,note,source]=cases[col][index]
 const fields=Object.keys(details).map(Number)
 const given=fields.filter(j=>mask&(1<<j))
 const missing=fields.filter(j=>!(mask&(1<<j)))
 const state=!given.length?3:missing.length?2:kind
 const why=!given.length?'当前没有另给条件，不能拆字补证。':missing.length?'还需补查'+missing.map(j=>conditions[j]).join('、')+'。':note
 const name=sound(index,col).name
 const about=given.map(j=>details[j]).join(' · ')||'只有名称'
 const selection=[answers[state],why]
 const opt=j=>[answers[j],['须有针对该关系的明确举例。','须有相反、受阻或改问另一层的材料。','要看给出的内容究竟能否回答本题。','本项已另外列出条件。'][j]]
 return {state,fields,about,name,source,question:ask('「'+name+'」的材料够说到哪里？',index+col+state,selection,opt(state===0?1:0),opt(state===2?3:2))}
}
function problem({col,main,peer,mask}){
 const [a,verb,b,question]=prompts[col],items=[main,peer].map(n=>assess(col,n,mask))
 const names=cases[col].map((_,n)=>sound(n,col).name)
 const witnesses=['R40.0 查完整表']
 if(items.some(p=>p.state>1))witnesses.push('R40.2 未给与限定')
 if(col===0){
   witnesses.push('methods.2 水量的条件','R14.0 通常关系')
   if([main,peer].includes(5))witnesses.push('R14.1 水势过大')
   if(!(mask&8))witnesses.push('R14.2 还要问木')
 }
 if(col===1)witnesses.push('methods.1 木的不同取义')
 return {focus:a+verb+b+' · 比两种'+columns[col],subject:'五行常例和条件',
   questions:items.map((p,j)=>({...p.question,label:'甲乙'[j]+'签 · '+p.question.label})),
   controls:row('同列六项','col',columns,col,5)+row('甲签','main',names,main,3)+row('乙签','peer',names,peer,3)+
     group('两边共用的条件开关',conditions.map((x,j)=>pick('field',j,x+(mask&(1<<j)?' · 收':' · 添'),!!(mask&(1<<j)))).join('')+
       pick('resetFields',0,mask?'只留名称':'放回条件',null)),
   diagram:done=>{
     let art=tag(65,25,a,mint,86)+tag(255,25,b,blue,86)+arrow(108,25,211,25,mint)+text(160,11,verb,mint,12)+
       text(160,69,question,gold,14)+line(10,88,310,88,ink)
     items.forEach((p,k)=>{
       const x=81+158*k,tone=k?blue:mint
       art+=tag(x,121,'甲乙'[k]+' · '+p.name,tone,143)
       for(let j=0;j<4;j++){
         const seen=mask&(1<<j)&&p.fields.includes(j),dx=x-54+j*36
         if(seen)art+=line(x,139,dx,158,tone)
         art+=text(dx,173,conditions[j],seen?tone:ink,13)
       }
       if(done)art+=text(x,204,answers[p.state],p.state===1?rose:gold)
     })
     return figure(a+verb+b+'。'+items.map(p=>p.name+'。'+p.about).join('。'),done?222:189,art)+
        compare('甲 · '+items[0].name,items[0].about,'乙 · '+items[1].name,items[1].about)
   },
   before:'上面是通常关系。先看所问，再查两边各有哪些附加条件。细线只接到本例真正列出的项目。',
   instruction:'可举本例表示符合当前问题。另有变化表示出现例外或转换了关系。另有描述却答不了这一问，选资料待核。没有附加说明时只列名称。',
   after:'只留下总图，会丢失条件。常例说明一种关系，不能替每个格子补写解释，更不能依此推断个人情况。',
   sources:['PARLRDAC9','PARPFF86J','PARPRF6XN',...items.map(p=>p.source)],witnesses,
   links:[reading('回到甲签原格',33,{tab:3,col,stemPair:main}),reading('回到乙签原格',33,{tab:3,col,stemPair:peer}),
     col===0?reading('水木条件',33,{tab:2,trial:0,sample:main===5?1:0}):reading('方向与接触条件',83,{tab:1,water:Number(col===2&&main===0)})],
   quiz:['单靠一列同属金的名称，可以都当作削木工具吗？',['可以','须另查形质','按名称长短'],1,'锋刃、是否接触等条件要逐条提供。']}
}
export const conditionalSounds=evidenceLesson(175,{col:2,main:4,peer:1,mask:15},problem,(s,k,n)=>{
 if(k==='nextPair'){s.col=(s.col+1)%5;s.main=(s.main+1)%6;s.peer=(s.peer+1)%6;s.mask=15;return}
 if(k==='field'||k==='resetFields'){
   const old=s.mask
   s.mask=k==='field'?s.mask^(1<<n):s.mask?0:15
   const [a,b]=[s.main,s.peer].map(i=>Object.keys(cases[s.col][i][1]).some(j=>(old^s.mask)&(1<<j)))
   return a?b?undefined:'first':b?'second':false
 }
 if(!['main','peer','col'].includes(k))return false
 s[k]=n
 if(k!=='col')return k==='main'?'first':'second'
},'五行时位',[
 '格名来自原有三十项。物象条件是按本题问题整理的传统举例。',
 '上排给通常关系，下排列各自有记录的条件。',
 '能举例须见对象与条件。条件不同，常例容许有变化。',
 '只列名称表示本题未给条件。其他角度有记录也不越界补写。'
])
