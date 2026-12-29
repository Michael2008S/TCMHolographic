import {channels} from './routes.js'
import {edges} from './graphData.js'
import {row,pick,group,linked,figure,text,line,circle,path,compare} from './timeAtlasStudyKit.js'
import {markedPoint,main,short,sideLabels} from './timeAtlasStudyChannels.js'

// AKADT2EC 表 395、411 与 BK2RSGVM、BKZ9FZAV 表 406、347 同表两读。水名据 BKB4HWEB、BKRWRE87。
// Never infer the five points by walking a sequential numeric ID range.
const spec=[
 ['LU','河水','金',11,10,9,8,5],['LI','江水','金',1,2,3,5,11],
 ['ST','海水','土',45,44,43,41,36],['SP','湖水','土',1,2,3,5,9],
 ['HT','济水','火',9,8,7,4,3],['SI','淮水','火',1,2,3,5,8],
 ['BL','清水','水',67,66,65,60,40],['KI','汝水','水',1,2,3,7,10],
 ['PC','漳水','相火',9,8,7,5,3],['TE','漯水','相火',1,2,3,6,10],
 ['GB','渭水','木',44,43,41,38,34],['LR','渑水','木',1,2,3,4,8]
]
const imagery=['取泉眼初出的形象','借细流渐行作比','取水流灌注之意','比作沿水道而行','由支流归入汇合处来读']
const aliases={
 GB44:'表中简称“窍阴”。依足少阳井穴读作 GB44 足窍阴。GB11 头窍阴是另一穴，简称对应待专业复核。',
 BL66:'表中简称“通谷”。依足太阳经读作 BL66 足通谷。KI20 腹通谷属足少阴，简称对应待专业复核。'
}
export const shuRows=spec.map(([id,river,element,...numbers])=>{
 const yin=channels[id].name.includes('阴')
 const sequence=yin?'木火土金水':'金水木火土'
 const points=numbers.map((n,index)=>{
   const code=id+n
   const point=channels[id].points.find(p=>p.id===code)
   return {code,name:point.name,role:'井荥输经合'[index],image:'出溜注行入'[index],phase:sequence[index],index,alias:aliases[code]}
 })
 return {id,river,element,yin,sequence,points}
})
const examples=[
 ['LU10','按位置','书中把鱼际列为以所在部位命名的例子。拇指根掌侧的隆起形似鱼腹，“际”点出边际。这个取名理由和荥、火两项另有依据。'],
 ['GB20','借作用取象','风池的“池”借汇聚取象，作者从传统功能命名的角度解释“风”。此处只谈名字，不能据此推定疗效。'],
 ['GB11','功位兼取','“头”先点明所在的区域。书中还从耳窍关联读其名。表中简称“窍阴”的井穴另指足部。'],
 ['HT7','功位兼取','书中把心藏神与门的出入意象放在一起，借此解释名称。换到五输表，它又在心经输穴一栏。']
]
const checks=[
 ['肺经从井读到合，能连续增加编号来找吗？',['能','不能'],1,'这里读 LU11、LU10、LU9、LU8、LU5。角色与经穴编号各自保留。'],
 ['手太阴肺经配金，鱼际作为荥穴配什么？',['火','金','水'],0,'阴经五输从木起，荥位配火。经的配属另看。'],
 ['河水在这一页配的是什么？',['一条经','鱼际一个穴'],0,'外合十二经水按经来读。穴名与五输水象是另外两层。'],
 ['哪一处是胆经五输表“窍阴”的候选？',['头窍阴','足窍阴'],1,'同名省称要回到经名、手足与角色核对。']
]
const labels=['经穴编号','五输角色','外合经水','穴名取象']
function diagram(entry,which,byRole){
 const list=byRole?entry.points:entry.points.slice().sort((a,b)=>a.code.localeCompare(b.code,'en',{numeric:true}))
 let drawing='',pins=[]
 list.forEach(({code,role,phase,index,name,image},i)=>{
   const y=29+52*i
   if(i<4)drawing+=line(37,y,37,y+52,'#69c8c5',byRole?2+2*i:1.5)
   drawing+=circle(37,y,17,index===which?'#f4ce85':'#75bfb5')+text(37,y,byRole?image:code.slice(2),'#b8f6f2',15)
   drawing+=text(271,y,byRole?code:role+' · '+phase,index===which?'#ffda92':'#a5c1be',15)
   pins.push([146,y,'shu',index,byRole?role+' · '+name+' · '+phase:code+'　'+name,index===which,158])
 })
 return figure(byRole?'五输按水象从出到入':'同五个穴按编号从小到大排列',266,drawing,pins)
}
function riverMap(i){
 const inner=i===8?'心主（心包）':short[i].slice(0,-1)
 return figure('同一条经分读内属和外合',225,
  line(160,66,70,155)+line(160,66,250,155)+text(160,38,main[i],'#ffda91',20)+circle(160,66,5,'#ffce89')+
  text(63,118,'内属','#c4dcd9',14)+text(255,118,'外合','#c4dcd9',14)+text(76,175,inner,'#f4cc80',18)+text(247,175,shuRows[i].river,'#85d6e8',20)+
  path('M190 201q14 -8 28 0t28 0t28 0t28 0','#85bcce',1.6))
}
function render({tab,channel:i,shu:n,side,sample}){
 const {id,river,element,yin,sequence,points}=shuRows[i]
 const q=points[n]
 let controls=row('同一经脉，切换读法','tab',labels,tab,2)
 if(tab!==3)controls+=row('选经 · 换经保留五输角色','channel',short,i,4)
 if(tab!==2)controls+=row('参照侧','side',sideLabels,side,2)
 const base={controls,quiz:checks[tab]}
 if(tab===2)return {...base,subject:short[i],title:short[i]+' · 外合'+river,plot:riverMap(i),
   caption:'内属与外合共用经名，两边分别说明。',scene:{lights:[],routes:[i],legend:'金线只标正经，不给河流定位'},
   bodyText:'《灵枢·经水》以江河水系来对读十二经。此处保留书中“'+river+'”的写法。作者引张景岳从水象谈气血的类比，不在此推定现代河道。',
   contrast:'水名归于经。不能据此给单穴配河，也不能从两条河的名字推得脏腑表里。',
   refs:'BKB4HWEB、BKRWRE87 · 引《灵枢·经水》、张景岳《类经》'}
 if(tab===3){
   const [code,kind,desc]=examples[sample],scene=markedPoint(code,side,'穴名示例'),name=scene.mark.name
   const pins=examples.map(([key],j)=>[82+156*(j%2),54+100*Math.floor(j/2),'sample',j,markedPoint(key).mark.name+'<strong>'+key+'</strong>',sample===j,124])
   return {...base,title:name+' · '+kind,subject:name,scene,bodyText:desc,
    plot:figure('依命名角度比较四个例子',210,line(82,54,238,154)+line(82,154,238,54),pins),
    caption:'选穴名换例。四项分属三种读法。',contrast:'名称可说明古人怎样取象。实际位置、编号与命名依据需分别核对。',
    refs:'BKHNNXF3、BKKRPR26 · 鱼际的形名参读上海中医药大学所刊《智利父子“闯”中医》'}
 }
 const scene=markedPoint(q.code,side,tab===1?q.role+'穴 · '+q.phase:'经穴编号')
 const edge=edges.find(e=>e.from===q.code&&e.relation==='归属'&&e.to===id)
 const reason=tab===1?imagery[n]+'。'+(yin?'阴':'阳')+'经依井荥输经合读作'+sequence+'。同一穴同时有本经和五输两套配属。':
  '编号取自观络原有经穴目录。只筛出五输五穴后，号码可以不连续，数值升序也未必是井到合的顺序。'
 const facts=compare(short[i]+' · '+element,(yin?'阴经':'阳经')+' / '+sequence,q.name+' · '+q.phase,q.role+'穴 / 第 '+(n+1)+' 位')
 return {...base,scene,title:q.code+' '+q.name+' · '+q.role+'穴',subject:q.name,plot:diagram(shuRows[i],n,tab===1)+facts,
  caption:tab===1?'水象从出到入，线宽只作比喻。':'同五穴按编号升序，跳号处还有其他经穴。',
  bodyText:reason,contrast:q.alias||'切到另一种读法，青色选点和人体侧别保持不动。换经可以比较同一角色的配属。',
  related:group('同一角色对读',pick('counter',i^1,'换到'+short[i^1]+'的'+q.role+'穴')+linked(0,'固定例 · 肺金中之水')),links:[{version:20,selection:{},why:'固定示例 · 不沿用原穴的配行'}],
  refs:'AKADT2EC · 表 395、411　BK2RSGVM、BKZ9FZAV · 表 406、347。'+(edge?edge.id+' 只证经穴归属。':'本地图谱归属待查。')}
}
function change(s,k,n){
 if(k==='counter')s.channel=n
 else s[k]=n
}
const words={'经水':{tab:2},'十二经水':{tab:2},'五输穴':{},'五腧穴':{},'井荥输经合':{},'五输穴五行':{},'鱼际为什么叫鱼际':{tab:3},'鱼际穴名':{tab:3},'穴名取象':{tab:3}}
examples.forEach(([key],sample)=>words[markedPoint(key).mark.name+'为什么叫'+markedPoint(key).mark.name]={tab:3,sample})
shuRows.forEach(({points},channel)=>{
 words[short[channel]+'五输穴']={channel}
 words[short[channel]+'外合经水']={tab:2,channel}
 points.forEach(({name},shu)=>words[name+'属于什么五输穴']={channel,shu})
})
export const rivers={name:'经水与五输',version:19,initial:{channel:0,shu:1,tab:1,side:0,sample:0},words,render,change}
