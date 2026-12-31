import {organLink} from './timeAtlasOrgans.js'
import {names,color,body,light,partner,row,figure,line,text,circle,group,linked} from './timeAtlasStudyKit.js'

import {roles} from './timeAtlasStudyRoles.js'
export {roles}

export const dispositions=[
 ['BKLLVUB8、BK68HK6J、BK288VVJ、BKV6AULU、BK7ABYYH、BKGYXSES、BKHGFV22、BKNXUGA5','体阴用阳','藏血养体，取阴的濡养。疏泄条达，取阳的活动。','主升发','借木气萌发读向上的一面。','喜条达','枝条舒展比喻气机畅达，和抑郁相对。'],
 ['BKQUEK4D、BKYJ7752、BKXTG34C、BK8V548L','阳脏','属火，借阳的温煦和活动讲心的作用。','性通明','通侧重心脉畅达，明侧重心神清明。','欲软宜降','作者由柔和与下降谈心火，和肾水的上济对读。'],
 ['BK3A8RVU、BKH4EMBP、BKGYUUYW、BKHJQ2LH','主升清','水谷精微上输，借方向说明分工。','主升举','用升举来谈维持脏腑位置的传统解释。','喜燥恶湿','从运化需要的条件来读，再对照胃喜润恶燥。'],
 ['BK8D3E7K、BK65K79V、BK76BH5E','华盖','取上方覆盖之形，比喻肺居上焦。','娇脏','从外通鼻窍、接触外界讲其娇嫩。','清肃','宣与降并用，作者以清肃下降为常。'],
 ['BKHW8Q7Q、BKVH9F6P、BKYMSHEX、BKTFWCXU、BKHBTBKT、BKTVCK7Y、BK3X4LFR、BKTLYGCL、BKMF48HG、BKUUCRCW、BKMSMVY5、BKJG9P4W、BKXWHYAZ、BKRU8B8S、BKG9FPHR、BKU3UYY6、BKQFTDTV、BKD6S3ZS、BKZ8ERBP、BKK7UDP2、BKEWKRTB、BKMP68U2','主闭藏','把封藏与肝的疏泄放在一起，可见藏与泄互相配合。','阳须守位','作者借水中之阳讲潜藏和守位。','命门之说','历代有右肾、两肾之间等说法。命门学说、GV4 穴名与内丹图像须分读。']
]
// 窍、体及表里参照来自观络原有定位。华、志、液等关联词不另造三维靶点。
export const correspondences=[
 ['BKNXUGA5、BKS8TEGQ、BKBSSU2L、BKCLPXG7、BKY9X3ZB、BKQ3LYEF、BK2MXSPG、BKXAKD7B、BKD8VQS2、BKNGPS5G、BK9QCM8M、BKPS9GTG、BK9JMJ4L、BKCS2LMV、BKTU725R、BK2D5FHM、BKM3TR6L、BK6CQMFE','目','筋','爪','怒','泪','肝与胆同谈疏泄，还可用将军之谋虑和中正之决断对读。'],
 ['BK8V548L、BKN9S3ET、BKUEXSFP、BK5EAG56、BKRXRUB4、BK294LD9、BKSVW7HD、BK74EE9C、BK7XMK9X','舌','脉','面','喜','汗','心主血脉，小肠承接食物，还要化物、辨清浊。表里经脉的络属和两者各自主司应分开读。'],
 ['BKHJQ2LH、BK3Y4JAD、BKL97BVT、BK9GMNT6、BK4C9EGZ、BKYYAYK2、BKF8V4G3、BK5TJQN7、BK88H9ED、BKAG9M59、BKFVYUV4、BKLVL28B、BKXETFYN','口','肌肉与四肢','唇','思','涎','胃受纳、脾运化。升清与降浊、脾喜燥与胃喜润说明两种配合。'],
 ['BK76BH5E、BKWYCWKG、BKNGZ4E5、BKQ6JZMP、BK2X9KLC、BKLZBPDV、BKLQLVXF、BKJPDWPQ、BKV2H56F','鼻','皮','毛','悲（忧）','涕','肺气肃降与大肠传导可以对读。作者从气机论其联系，表里经线只标经名关系。'],
 ['BKMP68U2、BKC3BRHG、BKSFY7HB、BKQDNU4P、BKSNSVNV、BKHQ8EFF、BKYH3RT6、BK8DNX4B、BK55KTSM','耳及二阴','骨与髓','发','恐','唾','肾主气化，膀胱贮尿与排尿。后者借气化来解释，三维只示相对位置。']
]
const aspects=['在窍','在体','其华','在志','在液','表里']
const explain=[
 '从与外界相通的窍来讲联系。人体标一处邻近区域。',
 '看所合的形体组织。以一处身体区域代表，不能限定在这里。',
 '“华”取外在荣华之意，与在窍、在体分栏读。不可据外观自行判断脏腑状况。',
 '五志归类的是情志，另有五神一组。这里不做情绪测量。',
 '五液按传统联属分类。涎和唾在书中分列，此处不判断液体成分。'
]
const breaths=[
 ['呼吸','呼出浊气','吸入清气','先读一呼一吸，方向以出入为主。'],
 ['精微津液','向上、向外布散','向下、向内通降','同是水谷精气与津液，一处谈布散到外，一处谈通降到内。要把脾的上输也接进来。'],
 ['卫气与清肃','宣散卫气于表','清肃呼吸道','第三组分列两种作用。清肃说的是清除异物，不要把卫气画成向下的异物。']
]
const checks=[
 ['肝藏血与肝疏泄，哪一个侧重贮调？',['疏泄','藏血'],1,'藏血讲贮藏和调节，疏泄讲调畅。'],
 ['“心主血脉”中的脉起什么作用？',['运行的通道','五神之一'],0,'血是运行的对象，脉表示通道。'],
 ['统血侧重哪一个动作？',['生化','约束'],1,'生血问来源，统血问约束。'],
 ['宣发肃降中，同一对象向外布散又向内通降的是？',['精微津液','呼出浊气'],0,'呼吸讲浊气出、清气入。精微津液可以向外也可以向内。'],
 ['肾纳气的“纳”怎么读？',['空气流入肾','摄纳与维系'],1,'它讨论的是肺肾的功能关系。']
]
function fan(i,center,labels){
 const x=[53,160,267],y=[143,168,143],c=color(i)
 return figure(center+'的三个阅读角度',198,
   x.map((a,n)=>line(160,53,a,y[n],c,1.3)).join('')+
   circle(160,53,46,c,'#123335')+circle(160,53,40,c,'none',.5)+text(160,53,center,c,18)+
   labels.map((l,n)=>`<rect x="${x[n]-51}" y="${y[n]-18}" width="102" height="36" rx="18" stroke="#426c67" fill="#0b2527"/>`+text(x[n],y[n],l)).join(''))
}
function render({organ:i,part,role,aspect,breath}){
 const g=names[i],link=organLink(i),c=color(i),entry=roles[i][role]
 let controls=row('选一脏','organ',names,i,5)+row('换个角度','part',['主功能','生理特性','联属'],part,3)
 let title,bodyText,contrast,refs,plot,labels,scene=body(i),caption='分支表示同一概念的不同线索。'
 if(part===0){
  controls+=row('读一项功能','role',roles[i].map(x=>x[0]),role,2)
  title=g+entry[0];refs=entry[1];bodyText=entry[6];contrast=entry[7]
  plot=fan(i,entry[2],entry.slice(3,6))
  if(i===3&&role===1){
   const [subject,a,b,detail]=breaths[breath]
   controls+=row('宣与肃分别作用于什么？','breath',breaths.map(x=>x[0]),breath,3)
   plot=figure('宣发向上向外，肃降向下向内',152,
    line(99,76,38,21,'#f6ca82',2)+line(221,76,282,131,'#85cdfe',2)+
    text(38,21,'↖','#f6ca82',27)+text(282,131,'↘','#85cdfe',27)+
    text(160,23,'宣发 · '+a,'#f6ca82',16)+text(160,76,subject,c,20)+text(160,129,'肃降 · '+b,'#85cdfe',16))
   caption='据表 383 换对象，比较两栏意思。';bodyText=detail
  }
  if(i===4&&role===2||i===3&&role===3)scene=body(i,i===4?3:1)
 }else if(part===1){
  const [p,a,b,d,e,f,h]=dispositions[i]
  title=g+'的生理特性';refs=p;plot=fan(i,g+link.phase,[a,d,f])
  bodyText=`<b>${a}</b>　${b}</p><p><b>${d}</b>　${e}</p><p><b>${f}</b>　${h}`
  contrast='这里说的是藏象学说中的倾向。三维形状本身不能证明这些倾向。'
 }else{
  const [p,...values]=correspondences[i]
  labels=[...values.slice(0,5),link.pair]
  const pins=[[160,25],[263,78],[263,168],[160,221],[57,168],[57,78]]
  const label=labels[aspect]
  title=g+' · '+aspects[aspect]+'为'+label;refs=p
  plot=figure(g+'的联属，选分支对读',246,
   pins.map(([x,y],n)=>line(160,123,x,y,n===aspect?c:'#416765',n===aspect?2.8:1)).join('')+
   circle(160,123,41,c)+text(160,123,g+link.phase,c,22),
   pins.map(([x,y],n)=>[x,y,'aspect',n,aspects[n]+'<strong>'+labels[n]+'</strong>',aspect===n,98,c]))
  caption='选一个分支。换脏时保留这一栏。'
  bodyText=aspect===5?values[5]:explain[aspect]
  contrast='以'+g+'为中心，先比较形体（'+labels[1]+'）、外华（'+labels[2]+'）和窍（'+labels[0]+'）。再换成五液与五志，分别读到'+labels[4]+'和'+labels[3]+'。只有表里这一问会选到'+link.pair+'。'
  if(aspect<2){
   const [,region,p]=aspect?link.tissue:link.sense
   scene.spot=[p,'#8de5cf',region+'示意',aspects[aspect]+' · '+(i===4&&!aspect?'耳':label)]
  }
  if(aspect===5)scene={lights:[light(i),partner(i)],routes:link.channels,legend:'金紫线 · 表里两经　亮色 · 脏腑参照'}
 }
 const job=['1.0','0.1','2.1','3.3','2.0'].indexOf(i+'.'+role)
 const links=part===0&&job>=0?[{version:14,selection:{tab:2,job}}]:[]
 const at=({'3.1':4,'3.2':4,'2.0':3,'4.1':1,'0.0':0})[i+'.'+role]
 if(part===0&&at!=null){
   const switchTopic=i===3&&role===1&&breath!==1
   links.push({version:15,selection:{route:i===4?2:i===0?5:0,at},why:switchTopic?'换题 · 以下只读精微津液':'同题 · 水液的转输',switchTopic})
 }
 if(part===0&&role===roles[i].length-1||part===2&&aspect===3)links.push({version:16,selection:{tab:2,cell:i+(part===2?5:0)}})
 const related=links.length?group('横向比较',links.map(({version,switchTopic},n)=>linked(n,switchTopic?'换到精微津液':({14:'看气血协作',15:'看水液运行',16:'对读五神五志'})[version])).join('')):''
 return {controls,title,plot,caption,bodyText,contrast,related,links,refs:'Ⅱ '+refs,scene,subject:g+'象',quiz:checks[i]}
}
const words={}
roles.forEach((items,organ)=>items.forEach(([label],role)=>{
 const name=names[organ],state={organ,role,part:0}
 words[name+label]=state
 if(!/^(主|藏)/.test(label))words[name+'主'+label]=state
}))
Object.assign(words,{'肺主气':words.肺主气司呼吸,'肺司呼吸':words.肺主气司呼吸,'肺主宣发肃降':words.肺宣发肃降,'宣发肃降':words.肺宣发肃降,'肺通调水道':words.肺行水,'肾主纳气':words.肾纳气})
export const zang={
 version:13,name:'五脏藏象',initial:{organ:3,part:0,role:1,aspect:0,breath:1},words,
 change(s,key,n){if(key==='organ'&&s.organ!==n)s.role=0;s[key]=n},
 render
}
