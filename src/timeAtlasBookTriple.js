import {numberedTerm,row,pick,group,figure,text,line,path,compare,body} from './timeAtlasStudyKit.js'
import {workshop,reading,original,evidence,gold,blue,mint,ink,rose} from './timeAtlasSeminarKit.js'
import {waterMap,pathways,routeInfo} from './timeAtlasBookWater.js'

const layers=['气','水液','精微']
const paragraph=i=>row('同一份补读材料 · 前三页联动','passage',['收起该处','展开该处'],i,2)
function overlays({waterPoint:w,mask:m,passage:p},c){
 const item=c.bookLessons.get('jiao'),on=i=>!!(m&(1<<i))
 const records=layers.flatMap((_,i)=>on(i)?[item.rows[i+1]]:[])
 const old={route:3,at:5,notes:0}
 pathways.change(old,'waterPoint',w)
 const additions=[p&&on(1)&&['BRFTK7TK','分清浊后，浊中之清经三焦上归于肺。'],
  p&&on(0)&&['BRDJ3W2F','心阳离火喻明火，肾火坎阳喻暗火。上下相通用来解释气化。'],
  p&&on(0)&&on(1)&&['BRK2AX9V','少阳为枢。作者由气机枢转再说气运则液转。']].filter(Boolean)
 return {title:'图 338 · '+c.waterNodes[w][0]+' · '+records.length+' 层',
  controls:paragraph(p)+group('点一次撤下，再点放回',layers.map((name,i)=>pick('mask',m^(1<<i),name,on(i))).join('')),
  plot:waterMap(old,c,routeInfo(old,c),'选择水液节点，对照三焦的不同角色')+
   figure('三行对应图外的三种功能。遮住一行只撤这行的解释',161,layers.map((label,i)=>{
    const y=28+52*i,r=item.rows[i+1]
    return text(42,y,label,on(i)?gold:ink,15)+(on(i)?line(83,y,116,y,mint,2):'')+text(211,y,on(i)?r.to:'已撤下',on(i)?mint:ink)
   }).join('')),
  caption:'原图只选节点，不加线。下栏分读三种功能。该处的补述还要有相应功能层才能展开。',
  bodyText:(records.map(r=>r.verb+'，'+r.to+'。').join('')||'三层全撤，保留原图。')+
   (additions.length?additions.map(([b,s])=>b+' '+s).join(' '):' 暂无本页补述。'),
  contrast:'第二册图 338 没有心。图线原有的“升”字保留，文字解释另列。不要把气或精微另画成水液路径。',
  bids:['BRLQRANP','BR7BX93T',...records.flatMap(r=>r.bids),...additions.map(([b])=>b)].join(' '),
  teachers:[original('R24',0),...(on(1)?[original('waterJiao',p?2:0)]:[]),original('jiao',m?Math.log2(m&-m)+1:0)],
  links:[reading('原图反查 · '+c.waterNodes[w][0],29,old),reading('同问通道',17,{lens:2})],
  quiz:['收起正文，哪项还在原图上？',['心阳节点','升字','明暗两火'],1,'图线与正文分别核对，心阳仅见于图外。']}
}
const candidates=['功能说','消化系统','脂膜说','胰腺说','淋巴相关说']
const status=['未述','作者有述','提出疑问']
function substitute({candidate:i,passage:p,job:j},c){
 const lesson=c.bookLessons.get('Q26')
 const marks=!i?[1,1,1]:i===1?[2,2,1]:[0,0,0]
 const note=!i?'按功用列三栏。作者以房屋空间、弹簧间隙比喻用处，再追问是否需要独立实体。':
   i===1?'本段以消化吸收为假设前提，随即追问如何兼顾气机和行水。“有述”只指写到这个前提。':'BRBNJDFA 列举这个名称并提出整体质疑，未给它逐项打分。按栏保留未述。'
 return {title:candidates[i]+' · '+layers[j]+' · '+status[marks[j]],
  controls:paragraph(p)+row('换进同一张表','candidate',candidates.map(numberedTerm),i,3),
  plot:figure('逐栏回到作者所提的问题。未述只限本处',221,layers.map((name,k)=>{
   const y=39+70*k,v=marks[k]
   return line(112,y,146,y,k===j?gold:ink,2)+text(222,y,status[v],[blue,mint,rose][v],16)
  }).join(''),layers.map((name,k)=>[57,39+k*70,'job',k,name,k===j,91]))+
   evidence(lesson,j+1),
  caption:'下方教师行列出原先要解释的功用。表格只记候选在指定句子中的表述。',
  bodyText:note+' '+['BRG2BE67','BRGPMAC8','BRRDXB5G'][j]+' 单看'+['气行与固定管道','液行与专属脏器','精微与消化吸收'][j]+'的提问。'+
   (p?' BRMHU29W 再把有形说整体换入，问原来的解释能否保持。这一问没有逐格给出答案。':''),
  contrast:'“未述”不表示否定。空间比喻和替换提问都不足以认定一个新脏器。',
  bids:['BRLRD39N',['BRG2BE67','BRGPMAC8','BRRDXB5G'][j],'BRRDXB5G','BRBNJDFA','BRRE9E56',...lesson.rows[j+1].bids,...(!i?['BR6DA5VR','BRKV6LW4','BR7M9NDU','BRMKYBQS','BRZPBHYT']:[]),...(p?['BRMHU29W']:[])].join(' '),
  teachers:[original('Q26',i?4:5),...(p?[original('R36',2)]:[])],links:[reading('另问六腑中的三焦',29,{tab:3,pair:5})],
  quiz:['整段提出替换疑问，能给每格都写否定吗？',['不能','可以'],0,'先找有没有分别讨论这项。']}
}
function pivot({passage:p,gate:i},c){
 const terms=['太阳','阳明','少阳'],letters=['开','合','枢']
 return {title:p?terms[i]+' · '+letters[i]:'原句收起 · 暂不连读',controls:paragraph(p)+
   (p?'<button class="gtOpen" data-six-gates="'+terms[i]+'" aria-haspopup="dialog">另读材料 · 两组开合枢</button>':''),
  plot:figure('保留原文开合枢三个字，撤据后只留三阳名',159,terms.map((name,k)=>{
   const x=54+106*k
   return (p?path('M'+x+' 65 V96',k===i?gold:ink,2):'')+text(x,124,p?letters[k]:'待核',p?mint:ink,19)
  }).join(''),terms.map((name,k)=>[54+106*k,34,'gate',k,name,i===k,92])),
  caption:'三项按本段次序并排。点选不改变原字。',
  bodyText:p?terms[i]+'为'+letters[i]+'。这里写“合”。书中就手少阳三焦经谈少阳为枢，再从气机说到水液。':'展开材料 BKCHHANX，才可以核对该句的三个字。',
  contrast:'不据这一处补写三阴，也不把一个功能字改作三维器官。',bids:p?'BRRE9E56 BRK2AX9V':'BRRE9E56',
  teachers:p?[original('jiao',12),original('R36',0)]:[original('Q26',0)],
  links:[reading('另读经名',17,{lens:0})],
  quiz:p?['此段阳明后是哪一字？',['合','阖'],0,'依本段字面读“合”。']:['只看水液原图能抄出这一句吗？',['能','要回正文'],1,'原图不含这句。']}
}
function liver({context:i},c){
 const item=c.bookLessons.get('R21'),r=item.rows[i]
 return {title:r.from+' · '+r.to,controls:row('锁定肝位置','context',['问部位','问温病分类'],i,2),
  plot:figure('改变强调的分类栏，形体参照不动',156,['上焦','中焦','下焦'].map((name,k)=>{
   const y=25+k*52
   return text(46,y,name,k===i+1?gold:ink)+(k===i+1?line(93,y,126,y,mint)+text(212,y,i?'肝系病证':'肝胆',mint,16):'')
  }).join(''))+evidence(item,i),scene:body(0),
  caption:'图中三行表示分类。人体只供认位置。',bodyText:i?'从温病学的分层方式看，作者根据肝肾的联系，把肝系病证放在下焦讨论。':'按部位读肝胆，书中列在中焦。',
  contrast:'提问和分类对象都换了。肝的形体位置保持不动。',bids:r.bids.join(' '),teachers:[original('R21',i),original('jiao',i+10)],
  links:[reading('回到五种语境',17,{lens:i?4:3,region:1}),reading('换读三焦辨证',40,{tab:1,frame:2})],
  quiz:['改列下焦，随之改变的是？',['肝位置','分类对象和语境'],1,'部位与病证分开。']}
}
export const tripleWorkshop=workshop(51,{mask:7,waterPoint:8,passage:0,candidate:0,job:0,gate:2,context:0},
 'PBRLRD39N PBRRE9E56 PBREJFLJ7 PBR9Z9SWP',[['图与叠片',overlays],['替换提问',substitute],['对原字',pivot],['肝的归类',liver]])
