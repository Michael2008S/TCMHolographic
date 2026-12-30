import {row,group,pick,figure,circle,line,text,path,compare} from './timeAtlasStudyKit.js'
import {across,reading,original,tabs,evidence,gold,mint,blue,ink} from './timeAtlasSeminarKit.js'

const methods=['望','闻','问','切']
const categories=[
 ['神',0,'记录精神与应答的整体表现。','BKGEZPBR、BK58FQUM'],['色',0,'色与泽分别记录，单给颜色不补光泽。','BK58FQUM'],
 ['形',0,'看形体、舌形。先记形状，不把形状改写成运动。','BK58FQUM、BKWJRQGX'],['态',0,'身之态与舌之态侧重动作、姿态。','BKWJRQGX'],
 ['听声音',1,'当场听见说话、呼吸或咳声。','BKWJRQGX'],['嗅气味',1,'记录实际嗅到的气味及其来源。','BKKWHPGN'],
 ['问叙述',2,'保留陈述者原话，分析时再分部位、性质和时间经过。','BKKWHPGN'],
 ['按诊',3,'软硬、冷热、润燥等属于触按所得。','BKKWHPGN、BKPA546U'],['脉诊',3,'脉位、节律等是书中形容指下感受的词。','BKPA546U、BKJ4XMBD']
]
export const promptMap=[3,6,4,6,5,7,1,8]
function records({clue:i,aspect:j},c,controls){
 const [statement,method,why]=c.clues[i],[label,m,hint,page]=categories[j],item=c.bookLessons.get('Q11')
 const headers=categories.map(x=>x[0])
 const plot=methods.map((word,k)=>circle(42+k*79,51,31,k===method?gold:ink)+text(42+k*79,51,word,k===method?gold:mint,17)).join('')
 return {title:'记录 '+(i+1)+' · '+methods[method]+'诊 / '+label,controls:controls+row('原课八条课堂记录','clue',c.clues.map((_,n)=>'记录 '+(n+1)),i,4)+row('另查观察角度','aspect',headers,j,3),
  plot:figure('上方金圈保留原记录来源，下方换读分项',146,plot+text(160,112,'分项 · '+methods[m]+'诊 · '+label,blue,16))+
   compare('课堂记录',statement,'记录来源',why)+compare('另查 · '+label,hint,'与原记录的关系',j===promptMap[i]?'对应此条':m===method?'同诊另一角度':'来源不同')+evidence(item,m+1),
  caption:'换记录时先选回对应角度。单换角度不会改写已经取得的记录。',
  bodyText:'观察经过与事后叙述要分开。病人或陪同者讲的内容保留为陈述，另行记录分析。',contrast:'材料为教学编写。这里只判断信息来源，不判断人的状态。',refs:'Ⅱ '+page+'　BKGEZPBR、BK58FQUM、BKWJRQGX、BKKWHPGN、BKPA546U、BKJ4XMBD、BKF5PQ2C、BKR4NQTR · 四诊',
  teachers:[original('Q11',m+1)],...across([reading('原课同一条',23,{clue:i,method}),reading('改换记录来源',38,{tab:1,subjectMatter:i===1||i===6?1:i===4?2:i===5?3:0,sourceMode:method===2?1:0}),
   m===0&&reading('另查面舌图式',30,{tab:Number(j>=2)}),j===8&&reading('看九项脉象词',38,{tab:2})]),
  quiz:[statement+'，按来源归哪一诊？',methods,method,why]}
}
const examples=[
 ['咳声',1,'在场听到一声咳。','当事人说刚才咳过。','有咳声的记录'],
 ['色泽',0,'当场看见脸色偏白。','同伴说刚才见到面色偏白。','有颜色描述，光泽未记'],
 ['气味',1,'当场嗅到室内有异味。','陪同者说屋里有异味。','有气味描述，来源未定'],
 ['触感',3,'记录者触及皮肤偏凉。','当事人说刚才摸起来偏凉。','有凉的描述，其他触感未记']
]
function witnesses({subjectMatter:i,sourceMode:j},c,controls){
 const [title,m,direct,told,short]=examples[i],method=[m,2,-1][j]
 const lines=methods.map((v,k)=>{
   const x=40+80*k,exists=k===method
   return circle(x,109,30,exists?gold:ink)+text(x,109,v,exists?gold:mint,17)+text(x,163,exists?'有记录':'未知',exists?gold:blue,13)+
    (exists?line(160,44,x,76,mint):'')
 }).join('')
 return {title:title+' · '+['直接取得','询问得知','记录撤下'][j],controls:controls+row('同一件事','subjectMatter',examples.map(t=>t[0]),i,4)+row('只换来源','sourceMode',['直接','转述','撤下'],j,3),
   plot:figure('四个来源分别保留。未记录仍为未知',190,text(160,21,title,gold,16)+lines)+compare('课堂记录',[direct,told,'未提供'][j],'材料支持到哪里',j===2?'没有可用记录':short),
   caption:'“未知”保留尚未取得的信息。撤下记录后，四栏全部回到未知。',
   bodyText:j===2?'没有记录时连取得信息的方式也不能确定。':'同一件事，记录来自'+methods[method]+'诊。问到的内容即使涉及声音，仍属问诊。',
   contrast:'缺失不等于没有这种表现。一条记录不生成证名。',refs:'BKGEZPBR、BK58FQUM、BKWJRQGX、BKKWHPGN、BKPA546U、BKJ4XMBD、BKF5PQ2C、BKR4NQTR · 来源分类，例句由观络编写',
   teachers:[original('Q11',j===2?5:method+1)],...across([reading('原课对读 · 咳声',23,{method:1,clue:2}),reading('同一钟声的思考次序',34,{moment:0})]),
   quiz:['只听对方说昨天咳过，如何归类？',['闻诊','问诊'],1,'取得的是叙述。']}
}
// The nine axes follow BRXS5L88. The next seven examples in that passage
// skip momentum and arrival/departure. Do not invent symmetric antonyms.
export const dimensions=[
 ['脉位','深浅',['浮','沉'],['参照较浅','参照较深']],
 ['至数','快慢',['迟','数'],['同宽内标记较疏','同宽内标记较密']],
 ['形态','宽细',['大','细'],['较宽','较细']],
 ['力量','强弱',['虚','实'],['无力','有力']],
 ['流畅度','通涩',['滑','涩'],['连贯','艰涩']],
 ['紧张度','绷紧与舒缓',['紧','缓'],['绷紧','较松']],
 ['气势','书中另借洪脉谈波涛之势'],
 ['来去','洪脉举例中，着眼于来时较强、去时渐弱'],
 ['节律','间歇',['结','促','代'],['较慢而有歇','较快而有歇','有规律地歇']]
]
export const dimensionLabels=dimensions.map(([title],i)=>'第'+(i+1)+'栏 · '+title)
function marks(list,y){
 return list.map(a=>circle(95+a,y,4.4,blue,mint)).join('')
}
function glyph(i,n,y){
 if(i===0)return line(94,y-15,253,y-15,ink)+line(94,y+15,253,y+15,ink)+line(102,n?y+9:y-9,245,n?y+9:y-9,mint,4)
 if(i===1)return marks(n?[0,21,42,63,84,105,126,147]:[0,49,98,147],y)
 if(i===2)return line(95,y,248,y,mint,n?3:16)
 if(i===3)return [0,1,2].map(k=>circle(112+60*k,y,12,blue,n?mint:'none',n?2.5:1.5)).join('')
 if(i===4)return n?path('M94 '+y+'h153',mint,4,'stroke-dasharray="29 9 8 6 19 6"'):line(94,y,247,y,mint,4)
 if(i===5)return n?path('M94 '+(y-9)+'q74 40 153 0',mint,3):line(94,y,247,y,mint,3)
 return marks([[0,30,90,120,150],[0,13,26,39,52,91,104,117,130,143],[0,18,54,72,108,126]][n],y)
}
function words({dimension:i,format:f,motion},c,controls){
 const [title,key,list,meanings]=dimensions[i],empty=!list
 const moving=!empty&&f===0&&motion===1
 controls+=row('九个方面分栏读','dimension',dimensionLabels,i,2)
 let plot
 if(empty){
   plot=compare('原文列项',title,'成组明例','待补，保留空位')+compare('多象例 · 洪',key,'范围','单个例子不能补成一组对照。')
 }else{
   controls+=row('呈现','format',['抽象图形','只读文字'],f,2)
   if(!f)controls+=group('读图游标 · 默认静止',pick('motion',1-motion,moving?'暂停游标':'播放游标',moving))
   const end=32+list.length*67
   let drawing=list.map((word,j)=>{
    const y=j*67+55
    return text(40,y,word,gold,18)+glyph(i,j,y)+text(289,y,['甲','乙','丙'][j],blue,14)
   }).join('')
   drawing+='<g class="studyScan">'+line(89,24,89,end-18,gold,2,'stroke-dasharray="4 3"')+circle(89,16,4,gold,gold)+'</g>'
   const cards=list.map((l,n)=>'<div><b>'+l+'</b>'+meanings[n]+'</div>').join('')
   plot=(f?'':figure(title+'仅按词义并排，竖线是读图游标',end,drawing))+'<div class="studyPair">'+cards+'</div>'
 }
 return {title:title+' · '+(empty?'对读待补':list.join('、')),controls,plot,play:moving,
   caption:empty?'按原段顺序列九项，其中七项紧接着给出成组举例。':f?'纯文字对读，按原文次序。':'横向游标帮助逐列比较。图符的大小、疏密、间距均无测量单位，游标速度只为阅读。',
   bodyText:empty?key+'。':key+'。'+['两条细线是相同的深浅参照。','标记数量只提示相对快慢。','只换条带的宽细。','以空心与实心提示力度。','连续与断续只比拟通涩，另查节律所说的间歇。','拉直或放松一条线，比拟紧张度。','','','三列均有歇止，书中又从快慢和歇止规律分说。'][i],
   contrast:'词义示意，不模拟实际脉搏波。读图无法替代指下触感，不能用于自测、判断疾病或指导诊疗。',
   refs:'BKKWHPGN、BKPA546U、BKJ4XMBD · 九个方面与举例',teachers:[original('Q11',4)],
   ...across([reading('一个名称的多个特征',38,{tab:3,mixed:empty?2:0}),reading('另查脉中胃气',29,{tab:2,meaning:4})]),
   quiz:empty?['这一项在原段有成组明例吗？',['有','未单列'],1,'另在多象的段落看到洪脉。']:
     [list.join('、')+'在这里对读哪方面？',[title,dimensions[(i+1)%9][0]],0,'此处只看'+key+'。']}
}
export const mix=[
 ['濡','脉位较浅','形细、力弱','固定细和弱，与弱脉只换深浅。'],
 ['弱','脉位较深','形细、力弱','与濡的区别在此例落到脉位。'],
 ['洪','形态与气势','力量与来去','同一名称里既说形态较大，也借波涛讲气势。再把来时的强和去时的弱对比着看。'],
 ['弦细数','弦、细、数','三个名称相兼','弦的比喻、细的形态、数的至数，分别保留。'],
 ['细略滑','细、滑','程度词“略”','“略”限定后一项，不能从文字读出刻度。']
]
export function multiple({mixed:i,wrist,arm},c,controls){
 const [name,a,b,n]=mix[i],[,label,p]=c.organLink(1).tissue
 const scene=wrist?{spot:[[arm?-p[0]:p[0],p[1],p[2]],gold,(arm?'右':'左')+label,'区域示意'],legend:'只示腕部，不标寸关尺或下指点'}:undefined
 return {title:name+' · '+(i<3?'一名多象':'相兼用语'),controls:controls+row('多种特征如何合读','mixed',mix.map(t=>t[0]),i,3)+row('分开看参照','wrist',['词义','腕部区域'],wrist,2)+(wrist?row('换侧','arm',['左','右'],arm,2):''),
  scene,plot:figure('同和异分别核对，文字没有量纲',154,path('M66 110V51H254V110',ink)+text(160,24,name,gold,18)+text(78,125,a,mint,15)+text(242,125,b,blue,15))+
   compare('比较范围','左右、寸关尺、浮中沉属于另外的观察条件。','背景','原文还提季节、昼夜与饮食。未知的条件不补全。'),
  caption:'切腕部仅借旧图说明区域。没有真实的人体记录。',bodyText:n,contrast:'文字、比喻和触感分开。单一来源无法代替四诊合参。',
  refs:'BKPA546U、BKJ4XMBD、BKF5PQ2C、BKR4NQTR　BK88H9ED、BKAG9M59 · 另读脉有胃气',teachers:[original('Q11',5)],
  ...across([reading('只换一个方面',38,{tab:2,dimension:i===2?7:i===3?1:i===4?4:0}),reading('回看原课按弦的记录',23,{method:3,clue:7})]),
  quiz:['“濡”与“弦细数”同属几个名称并列吗？',['同样','不同'],1,'一个名称可含多个方面，几个脉名也可并列出现。']}
}
export const signsLesson={
 version:38,initial:{tab:0,clue:2,aspect:4,subjectMatter:0,sourceMode:0,dimension:0,format:0,motion:0,mixed:0,wrist:0,arm:0},
 change(s,k,n){
   s[k]=n
   if(k==='clue')s.aspect=promptMap[n]
   if(k!=='motion')s.motion=0
 },
 render(s,c){return [records,witnesses,words,multiple][s.tab](s,c,tabs(['分项观察','来源可撤','脉象辨词','一名多象'],s.tab))}
}
