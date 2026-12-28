import {names,row,figure,circle,line,text,path,compare} from './timeAtlasStudyKit.js'
import {across,reading,original,tabs,evidence,cite,gold,rose,ink,mint,blue} from './timeAtlasSeminarKit.js'

const issues=[
 ['记忆与魄志','存留','辨记',
  '《灵枢·本神》从意的存留说志。按图 442，记起钟声可放在这一步。','《朱子语类》谈记忆辨别时归到魄。作者试分本底与经意而存的记忆，同时说两者难以截然分开。','BKRZCLF5、BKHZREX2、BKHS8NHX、BKHW8Q7Q','R29',1],
 ['意的来处','意起','意藏',
  '《灵枢·本神》从心有所忆说意，讲这一念怎样形成。','张景岳《类经》由营舍意说脾藏意。作者区分意的发生与寄寓。','BK8TWF6P、BKPMNYL5、BKNJ394L、BK3A8RVU','F08',0],
 ['思的两义','加工','情志',
  '图 442 从所存材料到加工、概括，下一步是虑。','作者在脾系象中又单说情志意义的思。此处才讨论其与气结的关系。','BKPMNYL5、BK3Y4JAD、BKL97BVT','F08',3],
 ['魂与魄','随神','并精',
  '《灵枢·本神》用随神往来说魂，书中借《类经》谈梦中变幻。','《类经》从形体动作、痛痒谈魄。作者比较两者侧重，允许精神与形体反应并见。','BKEV8K4A、BKM2XR72、BKQRAJGJ、BKAMCEQT、BKRZCLF5、BKHZREX2、BKL33GKA、BKGS3D9Y','F14',3],
 ['定魂与定魄','定魂','定魄',
  '第一册所引文字作“定魂”。读引文时保留这一字。','作者借习用语和兑肺提出“定魄”的拟读。按语只表示疑问，原字仍须校勘。','AKKZ36Z2　BKAMCEQT','R37',1],
 ['志的两用','记存','志向',
  '先读意所存留之物，属于思考次序中的志。','另一层志指有所立。作者借凝固比坚定。再遇“在志为恐”的志，又是情志的分类名。','BKPMNYL5、BKHS8NHX、BKHW8Q7Q、BKYH3RT6、BK8DNX4B','R29',2]
]
const issueFor=[3,1,0,2,2,5]
const scenes=['听到钟声','想到放学铃','记起钟声','思量节奏','推想变动','核对作息']
function bell({moment:i},c,controls){
 const item=c.bookLessons.get('thinking'),[word,verb,meaning,story]=c.thinking[i]
 const pos=[[53,41],[160,41],[267,41],[267,205],[160,205],[53,205]]
 const j=issueFor[i],mind=c.bookLessons.get('mind')
 const prompts=['任物是图心，偏感觉和动作的角度还可另读魄。',mind.rows[10].note,mind.rows[11].note,mind.rows[7].note,
  '虑是就已有材料想得更远，不能再给这一瓣分配一脏。','智在此指如何处理所遇之事。图中各瓣并非五神目录。']
 const graphic=path('M52 41H267V205H53',ink)+path('M94 41l-7 -4 M267 128l-5 -8 M94 205l7 -5',blue,2)+
  path('M129 136 Q139 130 139 110 A21 21 0 0 1 181 110 Q181 130 191 136 Z M151 141Q160 154 169 141',gold)+
  text(63,120,word+' · '+verb,mint,14)+text(224,120,'课堂故事',blue,14)
 const dest=i===1||i===2||i===3?[2,4,2][i-1]:null
 return {title:scenes[i]+' · '+word+' · '+verb,controls,
  plot:figure('从左上按顺序读六步，图心的心先读，智在末端',250,graphic,
   pos.map(([x,y],m)=>[x,y,'moment',m,(m+1)+' · '+c.thinking[m][0]+'<strong>'+c.thinking[m][1]+'</strong>',m===i,84]))+
   compare('课堂故事',story,'过程解释',meaning)+evidence(item,i),
  caption:'图 442 原图以心为中心，周围五瓣。本图按文字顺序展开成六步，听钟故事由观络另编。',
  bodyText:prompts[i],contrast:'任物到处物是一条思维次序。五神所藏、五志所应、古籍注解各有自己的问题。',
  refs:'BK8TWF6P、BKPMNYL5、BKSP7239　'+issues[j][5],teachers:[original('thinking',i),original(issues[j][6],issues[j][7])],
  ...across([reading('并看 · '+issues[j][0],34,{tab:1,firstIssue:j,otherIssue:j===0?2:0,moment:i}),
   dest!==null&&reading('同字换问 · '+word,34,{tab:2,organ:dest,moment:i}),
   reading('转读元神和识神',34,{tab:3,moment:i,reference:1}),reading('原课同一步',16,{tab:3,stepIndex:i})]),
  quiz:['图 442 的五瓣能逐一改标为五脏吗？',['不能','可以'],0,'过程与所藏是两种分类。']}
}
function voices({firstIssue:a,otherIssue:b,moment:i},c,controls){
 const labels=issues.map(t=>t[0])
 const card=j=>{
   const [name,l,r,x,y,refs]=issues[j]
   return compare(name+' · '+l,x,name+' · '+r,y)+'<small class="studyWitness">'+refs+'</small>'
 }
 const chart=[a,b].map((j,k)=>{
   const [name,l,r]=issues[j],y=39+k*77,color=k?blue:mint
   return line(56,y,264,y,ink)+circle(47,y,32,color)+circle(273,y,32,color)+
    text(47,y,l,color,14)+text(273,y,r,color,14)+text(160,y-17,name,gold,15)+text(160,y+16,k?'乙':'甲',color,13)
 }).join('')
 return {title:labels[a]+' / '+labels[b],controls:controls+row('并读甲','firstIssue',labels,a,3)+row('并读乙','otherIssue',labels,b,3),
  plot:figure('两组异说同时展开，连线仅表示对读',155,chart)+card(a)+card(b),
  caption:'同一问题并排读。若选到另一行正在读的题目，两行交换。',bodyText:'回到听钟故事　'+c.thinking[i][3]+' 先分辨术语指哪一层，再查古籍、注家或作者按语。',
  contrast:'异说不互相覆盖。保留推测的语气，也不把校字意见当作定本。',refs:issues[a][5]+'　'+issues[b][5],
  teachers:[a,b].map(j=>original(issues[j][6],issues[j][7],labels[j]+' · 查原行')),
  ...across([reading('回到故事 · '+scenes[i],34,{moment:i}),[a,b].includes(0)&&reading('另查肺藏魄',34,{tab:2,organ:3,moment:i}),
   [a,b].includes(2)&&reading('思与气结',34,{tab:2,organ:2,moment:i})]),
  quiz:[a,b].includes(4)?['作者拟读“定魄”能直接覆盖所引的“定魂”吗？',['可以','仍需校勘'],1,'保存当前版本的字面，另列作者的推测。']:['同一字在不同段落是否都沿用一种解释？',['都相同','须先查问题'],1,'看说话者与提问层次，保留不同读法。']}
}
const verbs=['上','缓','结','消','下']
const movementRefs=['BKBSSU2L、BKCLPXG7','BKN9S3ET、BKUEXSFP','BK3Y4JAD、BKL97BVT','BKLQLVXF','BKYH3RT6、BK8DNX4B']
const glyph=[
 'M160 124V48l-6 9M160 48l6 9','M125 78Q144 65 160 78T195 78M125 97Q144 84 160 97T195 97',
 'M127 84C127 37 195 129 195 84S127 129 127 84','M135 55L115 36 M185 55L205 36 M135 114L115 133 M185 114L205 133',
 'M160 48V124l-6 -9M160 124l6 -9'
]
function moods({organ:a,moment:i},c,controls){
 const item=c.bookLessons.get('mind'),s=item.rows[a],e=item.rows[a+5],m=verbs[a],g=names[a]
 const feeling=e.to+(a===3?'（正文并提忧）':'')
 return {title:g+'藏'+s.to+' · 在志为'+e.to+' · 气'+m,controls:controls+row('对读同一行','organ',names,a,5),
  plot:figure('从所藏和所应两问到书中所配的气机动词',203,
    circle(52,84,38,ink)+circle(268,84,38,ink)+text(52,22,'五神 · 藏',mint,15)+text(268,22,'五志 · 应',blue,15)+
    text(52,84,s.to,mint,21)+text(268,84,e.to,blue,21)+path(glyph[a],gold,3)+text(160,156,e.to+'则气'+m,gold,18)+text(160,186,'书中用语 · BKL97BVT',blue,13))+
   compare(g+'藏'+s.to,s.note,g+'应'+feeling,e.note)+evidence(item,13),
  caption:'图符只提示气机动词。五志一栏按表 344，动词回看脾系象的合述和各脏分述。',
  bodyText:'课堂故事　'+c.thinking[i][3]+' 这一句没有指明情绪，切换五脏只查书中的配属。',contrast:'五志的“志”是类名。所藏与所应分开，不能由一种情绪推断脏腑状态。',
  refs:cite(s.bids)+'　BKNMU9CC、BKBSSU2L、BKSP7239、BKL97BVT、'+movementRefs[a],
  teachers:[original('mind',a,'五神所藏'),original('mind',a+5,'五志所应'),original('D13',a)],
  ...across([reading('带回课堂故事',34,{moment:i}),reading('原课五志 · '+g,16,{tab:2,cell:a+5}),reading('文化对读 · 内经图',34,{tab:3,reference:3,moment:i,organ:a})]),
  quiz:['“在志为恐”与“藏志”里的志同义吗？',['同义','分属两问'],1,'前者指情志类别，后者指五神的一项。']}
}
function context({moment:i,reference:j,organ:a},c,controls){
 const note=c.inscriptions.find(s=>s[0]==='五脏与胆的神名')
 const rows=[
  ['两个心','血肉','神明','李梴《医学入门》分说有形与统摄。作者进一步追问“心”是在说实体，还是代称精神活动。','BK2ZD5N9、BKWAZLAK、BKW9WMXN、BKKA8QXQ、BKZCTL3P、BKVY6U4C、BKJ3BJR7、BK4ZW9DU','F05',2],
  ['元神与识神','先天','后天','张锡纯用无思无虑说元神。作者把注意、回想、判断放在识神一面。谈到学术传统时，元神还被借来比喻思想根基。','BK4ZW9DU、BKKGQYAV、BKFSEFTS、BK8TWF6P、BKPMNYL5、BKSP7239、BKQ28QL3、BKBPGVAZ、BKWTRMLG、BKQUEK4D　AKK3G43T','spirit',2],
  ['心脑之辨','神明之心','脑','李时珍从元神之府说脑。作者按功用比较脑与神明之心。并读历史论述时，先问各家怎样使用“心”字。','BKKA8QXQ、BKZCTL3P、BKVY6U4C、BKJ3BJR7、BK4ZW9DU、BKERKCSG、BK3G6FQ5、BKMESNT7、BK3VJWDV','F05',3],
  ['内经图题记','题记','神名',note[3],'BKEV8K4A、BKM2XR72、BKQRAJGJ、BK2ZD5N9、BKNJ394L、BKRZCLF5、BKHS8NHX · 另参观络《内经图》“'+note[0]+'”','mind',a]
 ]
 const [name,x,y,bodyText,refs,id,n]=rows[j],teacher=c.bookLessons.get(id)
 const story=j===3?compare('重绘本题记',note[1],'文化图像',note[2]):compare('课堂故事',c.thinking[i][3],'提问',[ '这里用心指哪一层？','哪些活动牵涉后天思虑？','作者按功用比较的是什么？'][j])
 return {title:name,controls:controls+row('换语境','reference',rows.map(r=>r[0]),j,2),
  plot:figure('两种论述的对读，不表示空间位置',144,
   circle(75,72,58,ink)+circle(245,72,58,ink)+text(75,72,x,gold,15)+text(245,72,y,mint,15)+text(160,72,'与',blue,14))+story+evidence(teacher,n),
  caption:j===3?'图里的神名有其文化语境。下方另看两册里的五神分类。':'此处只比较用语。点击听钟可换回原来的叙事步骤。',
  bodyText,contrast:'图像、传统术语、形体和课堂比喻分开阅读。听钟的感受与判断没有被定位到心或脑的模型。',refs,
  teachers:[original(id,n),j===1&&original('spirit',0,'与学术传统的比喻对读')].filter(Boolean),
  ...across([reading('回到听钟 · '+scenes[i],34,{moment:i}),reading('对读五神分类',34,{tab:2,moment:i,organ:a})]),
  quiz:['能把题记中的神名直接用作形体标记吗？',['能','不能'],1,'神名是传统图像材料。']}
}
export const bellLesson={
 version:34,initial:{tab:0,moment:2,firstIssue:0,otherIssue:2,organ:4,reference:0},
 change(s,k,n){
   if(k==='firstIssue'&&s.otherIssue===n)s.otherIssue=s.firstIssue
   if(k==='otherIssue'&&s.firstIssue===n)s.firstIssue=s.otherIssue
   s[k]=n
   if(k==='moment'){
    s.firstIssue=issueFor[n]
    if(s.firstIssue===s.otherIssue)s.otherIssue=(s.firstIssue+1)%issues.length
   }
 },
 render(s,c){return [bell,voices,moods,context][s.tab](s,c,tabs(['听钟','异说并读','五志与气机','心脑与题记'],s.tab))}
}
