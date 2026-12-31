import {row,group,pick,figure,circle,line,text,path,polar,compare} from './timeAtlasStudyKit.js'
import {across,reading,original,tabs,evidence,gold,rose,ink,mint,blue} from './timeAtlasSeminarKit.js'

// Figure 87 labels just these spokes. Empty spokes have no age or stage.
export const stages={0:'生',2:'长',5:'壮',8:'老',11:'已'}
const nodes={0:'冬至',2:'立春',3:'春分',5:'立夏',6:'夏至',8:'立秋',9:'秋分',11:'立冬'}
const compass=['冬夜 · 北坎 · 太阴','春晨 · 东震 · 少阳','夏午 · 南离 · 太阳','秋夕 · 西兑 · 少阴']
const labels=['人生 · 图 370','月相 · 图 446','书图月序','四象 · 图 394','时辰 · 图 425']
const world=i=>Math.floor((i+1)/3)%4
const point=(i,r)=>polar(i+6,12,r,160,166)
export const phaseAt=i=>i===5?'全明':i===11?'全暗':i===2||i===8?'半明':i<5?'趋盈':'趋缺'
// Draw a qualitative bright edge only. This is not a lunar date calculator.
function moon(i,x,y){
 const r=10
 const base=circle(x,y,r,blue,i===5?'#f7f0cf':'#0d252b')
 if(i===5||i===11)return base
 const side=i<5?-1:1,half=(i<5?2-i:i-8)*side*6
 return base+`<path d="M${x} ${y-r} a10 10 0 0 ${Number(side>0)} 0 20 Q${x+half} ${y} ${x} ${y-r}Z" fill="#f7f0cf"/>`
}
export function disc(x,y,r,eye=5){
 const half=r/2,arc='a'+half+' '+half+' 0 0 ',a='#12242a',b='#f7f0cf'
 return circle(x,y,r,mint,a)+'<path d="M'+x+' '+(y-r)+arc+'1 0 '+r+arc+'0 0 '+r+'a'+r+' '+r+' 0 0 1 0-'+(2*r)+'" fill="'+b+'"/>'+
   circle(x,y-half,eye,a,a)+circle(x,y+half,eye,b,b)
}
function wheel(i,y,scale){
 let art=circle(160,166,99,ink)+disc(160,166,41)
 const pins=[]
 for(let n=0;n<12;n++){
   const selected=i===n,color=selected?gold:y.opposite(i)===n?blue:ink
   art+=line(...point(n,43),...point(n,65),color,selected?5:1)
   const [x,b]=point(n,84)
   if(selected)art+=circle(x,b,scale===4&&y.cycle[n].length>1?21:19,color)
   if(scale===1)art+=moon(n,x,b)
   else{
     const entry=[stages[n]||'·','',y.months[n],n%3?'·':'冬春夏秋'[n/3],y.cycle[n]+'卦'][scale]
     art+=text(x,b,entry,selected?gold:mint,scale===4&&entry.length>2?12:15)
   }
   pins.push([...point(n,131),'spoke',n,y.branches[n],selected,43])
 }
 return figure('子在下，卯在左。点地支保留一根径线再换刻度',332,art,pins)
}
function clockChoices(c){
 return (c.clocks?.length?c.clocks:c.clock?[c.clock]:[]).map((t,j)=>pick('byHour',j,(c.clocks?.length>1?'甲乙'[j]+' · ':'')+t.hour.label+'带入')).join('')
}
function dial({scale:k,spoke:i},c,controls){
 const y=c.yi,b=y.branches[i],hour=c.hours[y.hourAt(i)],count=y.count(y.stamp(i)),other=y.opposite(i),q=world(i)
 const meaning=[stages[i]||'此位未标',phaseAt(i),y.months[i]+'月',i%3?'非四正':compass[q].slice(0,2),hour.span][k]
 const pair=[['五字在原图只占五个位置','复起一阳，乾至六阳，转入姤以后阴画渐多。作者借一周的增减喻人生，空位未添分期。'],
  ['按图 446 明暗读盈亏','同一径线上还有月序和地支。此处以明暗示图意，不换算朔望、日期或真实月相。'],
  ['按图中十一月至十月排序','外圈只标八节，内圈为十二消息卦。'+(nodes[i]?'这一径线另标'+nodes[i]+'。':'这一径线未单标节名。')+'第二册图 435 重列同图，正文由复和震讲起。'],
  ['图 394 只列四正',i%3?'这里夹在两正位之间。可按下方四正比较太极、四象和后天卦。':'四时与一日按取向并读。四正所标后天卦只有三画，和同一方向的六画消息卦分读。'],
  ['依图 425 与时序钟的时辰范围对读','按地支找时辰，再核对对应的经名。带入按钮只取时序页所选时刻的地支，手选图位也不会改变钟表。']][k]
 const current=hour.name+' · '+hour.label
 controls+=row('固定径线 · 切刻度','scale',labels,k,2)+row('四正','cardinal',['北 · 子','东 · 卯','南 · 午','西 · 酉'],i%3?-1:q,4)+
  group('带入钟表 · 保留刻度',clockChoices(c)+pick('acrossDial',other,'隔六位 · '+y.branches[other]))
 const teacher=c.bookLessons.get('R30'),n=k===0||k===4?3:i<6?0:1
 const fig=k===0?'图 370':k===3?'图 394':k===4?'图 425':'图 446'
 return {title:fig+' · '+b+' · '+y.cycle[i]+' · '+meaning,controls,
  plot:wheel(i,y,k)+compare(y.cycle[i]+' · '+count+' 阳',y.months[i]+'月 · '+(i%3?'四正之间':compass[q]),'对径 '+y.cycle[other]+' · '+(6-count)+' 阳',k===4?current:'这一径线逐画相错')+
   compare('人生比拟 · 图 370',stages[i]||'此位未标','月相示意 · 图 446',phaseAt(i))+evidence(teacher,n),
  caption:pair[0]+'。金线指当前位，淡蓝线指隔六位，点表示本层未标。',bodyText:pair[1],
  contrast:'乾在巳，图 370 的“壮”在这里。图 394 的夏午在正南，午位的消息卦已换姤。共用方向不能抹掉两图的取舍。',
  refs:'AKFKBU3W、AKPFVK39、AKDL2CWD、AKTA8BXL、AKRC4BB7、AKSTDSZJ、AKFNPLV2、AK3R3F8P、AKHUHLNA、AKBPKMDK、AKEE4XFL、AK6KDQ4Q、AKZXP6D8、AKRSZ975、AKWLP68X、AKZ4MT5L、AKUPSEVZ、AK6MG3X7、AK285AEV、AKBMNESK　BKCS2LMV、BKTU725R、BK2D5FHM、BKWKM626',
  teachers:[original('R30',n),original('R30',2,'隔六位的依据')],
  ...across([reading('用六画核对 · '+y.cycle[i],31,{pattern:parseInt(y.stamp(i),2)}),
    i%3===0&&reading('同一季节 · 看消长',21,{tab:1,move:4,season:(q+3)%4}),
    reading('换读图 331 的土',32,{tab:1,spoke:i,earth:2})]),
  quiz:['图上同一径线说明共用哪一项？',['真实日期','图中方位'],1,'月相、月份、钟表和人生各有自己的刻度。']}
}
const earthRules=[
 ['居中','方位','土居中而载四行，四时共看。图 394 另说藏坤，不把中央移到西南。',1],
 ['长夏','五时','五时表列春、夏、长夏、秋、冬，另给长夏一格。这里不从图 331 反算起止日期。',0],
 ['四季之末','季月','辰未戌丑分别是三、六、九、十二月。依图 331 分读四季的末月，不把整季都涂成土。',2],
 ['各十八日','另一口径','书中另引一季末取十八日的说法，四次合七十二日。十八日与整个月分属两种口径。',1]
]
function earth({earth:k,spoke:i},c,controls){
 const [name,term,bodyText,index]=earthRules[k],months=[4,7,10,1]
 let chart='',pins=[]
 if(k===1){
   for(const [n,l] of ['春','夏','长夏','秋','冬'].entries())chart+=circle(36+62*n,94,28,ink)+text(36+62*n,94,l,n===2?gold:mint,16)
 }else{
   chart+=circle(160,140,49,ink)+text(160,140,k===3?'四 × 十八':k===2?'辰未戌丑':'居中 · 土',gold,15)
   for(let n=0;n<4;n++){
     const [x,y]=polar(n-1,4,111,160,140),m=months[n]
     chart+=line(...polar(n-1,4,49,160,140),...polar(n-1,4,k===3&&n%2===0?68:80,160,140))
     if(k===2)pins.push([x,y,'spoke',m,'春夏秋冬'[n]+' · '+c.yi.branches[m],i===m,74])
     else chart+=text(x,y,'春夏秋冬'[n]+(k===3?'末十八日':''),mint,14)
   }
 }
 return {title:'脾土 · '+term+' · '+name,controls:controls+row('分清四种口径','earth',earthRules.map(a=>a[0]),k,2),
  plot:figure('四时与五时有不同分法',k===1?184:280,chart,pins)+evidence(c.bookLessons.get('Q24'),index),
  caption:k===2?c.yi.branches[i]+' · '+c.yi.months[i]+'月，'+(months.includes(i)?'是图中季月。':'未落在四个季月。点选一处可带回圆图。'):'换的是所据规则，图形不计时长。',
  bodyText,contrast:'空间方位、五时、整个月和十八天不能相加为同一个年表。',refs:'AK285AEV、AKBMNESK　BKNMU9CC、BK3EP4WF、BKMFENTY、BKBPTDWZ、BKAK9AFL、BKXPTDCT、BKXETFYN、BKG972S4 · 图 331',
  teachers:[original('Q24',index)],...across([k===2&&reading('带回'+c.yi.branches[i]+'位',32,{scale:2,spoke:i}),reading('长夏在表 448 的位置',27,{season:2})]),
  quiz:['能把四季末月和各十八天累加吗？',['不能','可以'],0,'原段另列两种口径。']}
}
function weather({context:j},c,controls){
 const item=c.bookLessons.get('R28')
 const graphic=[0,1].map(i=>{
   const x=84+i*152
   return circle(x,93,58,j!==0?mint:ink)+text(x,17,i?'秋':'春',gold,16)+text(x,92,'20 °C',gold,19)+
    (j?path(i?'M184 53L202 71l-9 -2 M288 133l-18 -18l9 2':'M118 71L136 53l-9 2 M50 115l-18 18l9 -2',mint)+text(x,177,i?'作者说收':'作者说开',mint,15):'')
 }).join('')
 return {title:'同温不同背景 · '+['只给读数','加入季节','回查根据'][j],
  controls:controls+row('同一读数','context',['温度计','季节语境','查凭据'],j,3),
  plot:figure('春秋两个书面例，温度计读数相同',200,graphic)+(j===2?evidence(item,2):compare('书中例','春秋同温','另读 R28',item.rows[j].to)),
  caption:'取第二册的春秋例。两图的温度始终相同。',bodyText:['保留温度计读数，暂时放下开合的解释。','作者谈春发秋收时又换用腠理开合来比较。这是作者对语境的说明。','另看第一册讨论常位与时地的段落。换背景时，还要查资料来源、人数和概率。'][j],
  contrast:'气象实测、时序常位仍由原页面独立控制。此例从书中取值，未读取天气、体感或个人记录。',refs:'BKPFHUN8、BKDYXFSS、BKRRPMAG　AKZYBG57、AKK4EX7F、AKRC69VR、AKWC9U8X、AK7D4GVD、AKHQQZLL、AKATUKXN、AKSLA629、AKCB74U2',
  teachers:[original('R28',j),original('R07',j===0?0:j===1?2:1)],...across([reading('换一个前提',26,{tab:3}),reading('看同季三例',27,{tab:1})]),
  quiz:['20 °C 来自哪里？',['当地实测','书中例子'],1,'两个相同读数用于比较语境。']}
}
function timing({timing:k,side:i},c,controls){
 const kind=[3,5,2][k],[name,a,b,x,y,bodyText,contrast,page]=c.imbalance[kind]
 const [one,two]=k===0?[x,y][i].split(' · '):k===1?(i?['阴证','阳证']:['阳证','阴证']):[i?'阴虚在先':'阳虚在先','累及另一方']
 const chart=k===0?circle(160,115,99,blue)+circle(160,115,54,gold)+text(160,115,one,gold,18)+text(160,46,two,blue,15):
  circle(72,114,61,ink)+circle(248,114,61,ink)+path('M134 114H185l-9 -6',gold)+
  text(72,114,one,gold,16)+text(248,114,two,blue,16)+text(72,30,'先',mint,16)+text(248,30,'后',mint,16)
 return {title:name+' · '+[a,b][i],controls:controls+row('辨别时间结构','timing',['同时内外','前后转化','先后互损'],k,3)+row('交换两面','side',[a,b],i,2),
  plot:figure(name+'的时间关系',230,chart)+compare('格拒','看同刻的内外','转化 / 互损','分时点辨性质或累及'),
  caption:k?'箭头只表示先后，两端距离没有时长含义。':'同一时刻，里外两层同时看。',bodyText,contrast,
  refs:'Ⅰ '+page+'',...across([reading('回到失调辨义 · '+name,21,{tab:2,kind,side:i})]),
  quiz:['同一时刻内外表现相反，先查哪一组？',['格拒','转化'],0,'转化另需两个阶段。']}
}
export const scales={
 version:32,initial:{tab:0,spoke:5,scale:0,earth:0,context:0,timing:0,side:0},
 change(s,k,n,c){
   if(k==='cardinal')s.spoke=3*n
   else if(k==='acrossDial')s.spoke=n
   else if(k==='byHour')s.spoke=c.yi.indexAt(c.clocks?.[n]||c.clock)
   else s[k]=n
 },
 render(s,c){return [dial,earth,weather,timing][s.tab](s,c,tabs(['换刻度','脾土配时','同温两读','先后与同时'],s.tab))}
}
