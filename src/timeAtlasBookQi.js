import {body,row,figure,circle,line,text,path,compare} from './timeAtlasStudyKit.js'
import {across,reading,original,tabs,evidence,cite,gold,rose,ink,mint,blue} from './timeAtlasSeminarKit.js'

const qiTerms=['一气','医学之气','狭义之气','气机','气化','所至命名']
function levels({term:i},c,controls){
 const qi=c.bookLessons.get('qi'),r=qi.rows[i]
 const ring=[109,77,43].map((n,j)=>circle(126,121,n,j===i?gold:ink,j===i?'#483727':'#102d30')+text(126,121-n+(j===2?43:17),qiTerms[j],j===i?gold:mint,14)).join('')
 const side=qiTerms.slice(3).map((v,j)=>[273,66+j*57,'term',j+3,v,i===j+3,84])
 return {title:qiTerms[i]+' · '+['范围','两面','功用','运动','变化','分布'][i],
  controls:controls+row('先辨范围','term',[...qiTerms.slice(0,3)],i,3),
  plot:figure('三圈表示词义范围，右边另问运动、变化和所至',243,ring+text(272,24,'再换问题',blue),side)+evidence(qi,i),
  caption:'先看圈内词义，再在右边选问题。图上大小不表示多少或强弱。',
  bodyText:['先看什么概念统摄全篇。','再看同一用词怎样进入人体的解释。','这里已把气和精、血、津、液并列。','取人体活动的方向。','换成生成或转化的问题。','按气所到之处命名。'][i]+(i===3?' 例如“升”只标出一个方向，还没有说何者化为何者。':i===4?' 下页的四种“化”按两端的用词分类。':''),
  contrast:'旁读AKH9TU9S、AKFGZ5SN · 作者在道家与养生语境另辨“炁”。只保留用字与层次差别。AK3PRUXL、AKQ8D756、AKXTJ58C 的研究方法讨论也不能当作物质测定。',
  refs:cite(r.bids)+'　AK3PRUXL、AKQ8D756、AKXTJ58C、AKX4ZC6R、AKH9TU9S、AKFGZ5SN · 本原、医学用语与字义',teachers:[original('qi',i)],
  ...across([reading('对照四种气化',28,{tab:1}),reading('查狭义气的功用',14,{qi:24})]),
  quiz:['要说明“升、降、出、入”，先看哪一层？',['气机','气化形式'],0,'气机说运动，气化说变化。']}
}
export const forms=[
 ['气','形','气血','读气参与生血。生血与推动血行是两个问题。','blood',5],
 ['形','气','精气','书中谈精气之间的转化。此处单取精化气的一面。','qi',8],
 ['形','形','精血','书中另有肾精、生髓、化血的解释，中间的“髓”要留下。','jing',6],
 ['气','气','诸气','从气到气，观察两端的用词。另读清气与水谷精气合参宗气的材料。','qi',6]
]
function changeView({form:i},c,controls){
 const [a,b,sample,explain,id,index]=forms[i]
 const item=c.bookLessons.get(id)
 const svg=text(159,22,'到 · 气',mint)+text(260,22,'到 · 形',mint)+text(47,82,'从气',mint)+text(47,158,'从形',mint)+
  path('M93 42 H307 M93 119 H307 M93 194 H307 M102 38 V199 M210 38 V199',ink,1.1)
 const pins=forms.map(([x,y,topic],j)=>[y==='气'?159:260,x==='气'?82:158,'form',j,x+'化'+y+'<strong>读'+topic+'</strong>',j===i,87])
 return {title:a+'化'+b+' · '+sample+'对读',controls,
   plot:figure('选择起点与终点交叉的一格',221,svg,pins)+compare('起点 · '+a,'从这一面读','终点 · '+b,'编者对读 '+sample)+evidence(item,index),
   caption:'横看起点，竖看终点。四格只表示类别。',
   bodyText:explain,contrast:'AK3PRUXL、AKX4ZC6R 并举四种形式，未逐格指定唯一例子。格下材料由编者另选，四格不能接成时间顺序。',
   refs:'AK3PRUXL、AKX4ZC6R、AKTA5PFK · 气化分类　'+cite(item.rows[index].bids)+' · 另读',teachers:[original('qi',4,'查四种气化'),original(id,index,'查'+sample+'对读')],
   ...across([reading('查'+sample+'两端的不同用法',28,i===3?{tab:2,kind:1}:{tab:3,pair:[1,0,3][i]}),reading('回到运动方向',28,{tab:0,term:3})]),
   quiz:['点到相邻一格，就表示下一阶段吗？',['表示下一步','只是在换分类'],1,'选择两个端点的词义。先后和中间环节要另找材料。']}
}
export const branches=['元气','宗气','营气','卫气']
export const how=['先天为本，后天充养','还要合入清气','直接取资','直接取资']
export const spread=['三焦通行','聚在胸中','脉内运行','脉外与肌表']
export const usage=['激发与推动','呼吸与行血','濡养与化血','卫外与温养']
function nourish({kind:i,ask:j},c,controls){
 const extra=['先天精气','自然清气','另读津液','另读宣发'][i]
 const qi=c.bookLessons.get('qi'),index=[i===0?8:i===1?6:7,9+i,9+i][j]
 const branchesSvg=branches.map((word,k)=>{
   const x=42+79*k
   return path('M160 42 Q160 60 '+x+' 90',i===k?gold:ink,i===k?3:1.3,k===0?'stroke-dasharray="5 4"':'')+text(x,76,['充养','相合','取资','取资'][k],i===k?gold:mint,13)
 }).join('')
 const pins=branches.map((word,k)=>[42+k*79,114,'kind',k,word,k===i,69])
 const detail=[how[i],spread[i],usage[i]][j]
 let layer=''
 if(j===1&&i>=2){
  layer=path('M27 189 H293 M27 235 H293',ink)+text(54,212,'脉内',mint,12)+text(54,166,'脉外',blue,12)+
   [166,212].map((y,k)=>circle(151,y,7,k===3-i?gold:ink,k===3-i?gold:ink)+text(214,y,k?'营气':'卫气',k===3-i?gold:mint)).join('')
 }else layer=text(160,178,detail,gold,18)
 return {title:branches[i]+' · '+detail,scene:body(...[[4,2],[2,3],[2],[3]][i]),
  controls:controls+row('固定水谷精气，换问题','ask',['生成','分布','功用'],j,3),
  plot:figure('四支并列，虚线标充养。下面单看所选一支',j===1&&i>=2?250:207,text(160,23,'水谷精气',gold,18)+branchesSvg+layer,pins)+
   compare('生成',how[i],extra,spread[i]+' · '+usage[i])+evidence(qi,index),
  caption:'分支没有先后。分布层的双线只表示脉的内外。人体标出文中提到的脏。',
  bodyText:how[i]+'。'+['从后天受养和先天所本分开查。','水谷精气不能单独说明宗气所自。','BK7AKF42 写营行脉内。','BKWYCWKG 引说还分脉外与肌表，保留这一层差别。'][i],
  contrast:'水谷精气相同，关系未必相同。图中线条不表示通量、浓度或现实中的管道。',
  refs:'AKX4ZC6R · 诸气　BKZRM4ZN、BKMPDWJG、BK7AKF42、BKCLSSBD、BKWYCWKG、BK4KLZGQ、BK33BEFK　'+cite(qi.rows[9+i].bids),teachers:[original('qi',index,'查'+qi.rows[index].from),original('qi',9+i===index?7:9+i,'另查'+qi.rows[9+i===index?7:9+i].from)],
  ...across([reading('换到诸气分类表',14,{qi:10+i}),reading('对照营卫分布',28,{tab:2,kind:i===2?3:2,ask:1}),reading('水谷与生血',28,{tab:3,pair:1})]),
  quiz:['水谷精气参与四者，是否都只写“直接生成”？',['是','还要分相合与充养'],1,'营卫直接取资，宗气还需清气，元气另有先天根源。']}
}
const pairs=[
 ['精气',[['相资','jing',4,'先天与后天','肾中精气'],['分说','jing',9,'精与气','各取侧重'],['化气','qi',8,'先天精气','元气']]],
 ['气血',[['脾化','blood',9,'营气与津液','成血'],['助行','blood',3,'肺朝百脉','为心行血助力'],['脾统','blood',8,'脾气固摄','约束血行'],['血养气','blood',6,'血','养气']]],
 ['津血',[['津入脉','fluids',2,'津与营气','合而成血'],['合说津液','blood',9,'营气与津液','血的组成']]],
 ['精血',[['经髓','jing',6,'肾精','化血'],['换问藏血','blood',1,'肝','贮调血']]]
]
function together({pair:i,readingNo:k},c,controls){
 const [subject,records]=pairs[i]
 const [label,id,index,from,to]=records[k],item=c.bookLessons.get(id),r=item.rows[index]
 const middle=i===3&&k===0?'生髓':label
 const main=i===1&&(k===0||k===2)
 const pin=main?body(2):id==='jing'?body(4):undefined
 return {title:subject+' · '+label,controls:controls+row('分别读','pair',pairs.map(x=>x[0]),i,4)+row('换关系','readingNo',records.map(x=>x[0]),k,records.length===4?2:records.length),
  scene:pin,
  plot:figure('固定一组词，分来源、运行或约束',144,line(52,68,268,68)+circle(160,68,38,ink)+text(160,68,middle,gold,14)+
    text(56,35,from,mint,14)+text(264,35,to,mint,14)+circle(52,68,6,ink,mint)+circle(268,68,6,ink,mint)+text(160,127,'本次只读这一条关系',blue,13))+evidence(item,index),
  caption:'连线表示问题的两端。生成、分布和约束需要分别举证。',
  bodyText:['把先后天相资、精与气的分说以及精化气，分别放回原来的问题。','生血追问水谷如何成为材料，助行追问怎样运行，统血追问怎样循脉而行。血养气则反向读。','AKX4ZC6R 取津入脉，BKMPDWJG 合称营气与津液。保留各自的原词。','以肾精经髓化血讨论来源，换到肝藏血则改问贮藏和调节。'][i],
  contrast:'先看这一条话里的主语和动词。相互联系仍要保留每个问题所需的中间环节。',
  teachers:[original(id,index),original('substances',{jing:2,blood:1,fluids:3,qi:0}[id])],
  refs:cite(r.bids)+'　'+['BKYNN3NF、BKNMM7ER、BKN8K89W、BKSVGBP2','BKZRM4ZN、BKMPDWJG、BKXGD8HN、BKXX377T、BKWJ5DF9、BKY5ZG5Q　AK352RVZ','AKX4ZC6R　BKMPDWJG','BK85ZMGA、BKFCU2CP、BKYBERYQ、BKEV8K4A、BK5UG5YL'][i],
  ...across([i===1?reading(label+' · 基础课',14,k===3?{tab:2,direction:1}:{tab:2,direction:0,job:[4,3,2][k]}):reading('查'+(i===2?'津':'精')+'的范围',14,{tab:1,fluid:i===2?3:0}),
     main&&reading(k===2?'脾统血':'脾运化',13,{organ:2,role:k===2?1:0}),reading('固定水谷精气',28,{tab:2,kind:2})]),
  quiz:['脾统血与脾参与生血能交换解释吗？',['可以','分别问约束和生成'],1,'统血侧重循脉的约束，生血则追问所从来。']}
}
export const conversion={
 version:28,initial:{tab:0,term:0,form:0,kind:2,ask:0,pair:1,readingNo:0},
 change(s,k,n){s[k]=n;if(k==='pair')s.readingNo=0},
 render(s,c){return [levels,changeView,nourish,together][s.tab](s,c,tabs(['气的层次','四种气化','水谷与四气','精气血津液'],s.tab))}
}
