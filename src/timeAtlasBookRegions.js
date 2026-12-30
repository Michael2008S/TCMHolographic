import {row,figure,circle,line,text,path,compare,names} from './timeAtlasStudyKit.js'
import {across,reading,original,tabs,gold,mint,rose,blue,ink} from './timeAtlasSeminarKit.js'

// 形体位置沿用医易同观的粗略锚点。左右只发生在成对的眼区与手部。
// 不从书中分区推导模型顶点，不接受照片、测量或个人记录。
function location(s,{yi:{locks}}){
 if(s.plane)return
 const [point,name,flip]=[[locks.乾,'头面'],[locks.兑,'口部'],[locks.离,'眼区'],[locks.离,'眼区',s.eye],[locks.艮,'手部',s.hand]][s.tab]
 const label=flip==null?name:(flip?'右':'左')+name
 return {spot:[s.tab===2?[0,point[1],point[2]]:flip?[-point[0],point[1],point[2]]:point,gold,label,'形体参照'],legend:'仅示'+label+'大致位置 · 分区见二维图'}
}
const toOrifice=(organ,label)=>reading(label,13,{organ,part:2,aspect:0})
const observe=reading('另读望诊的材料范围',23,{tab:0,method:0,clue:0})
const round=(x,y,r,on)=>circle(x,y,r,on?gold:ink,on?'#845639':'#103431',on?2.2:1.2)
export const faceCoords=[[98,139],[160,60],[160,142],[222,139],[160,211]]
export const faceOutline=path('M160 21 C96 21 65 57 75 120 Q66 113 65 127 Q65 151 83 152 C86 184 123 239 160 240 C197 239 234 184 237 152 Q255 151 255 127 Q254 113 245 120 C255 57 224 21 160 21Z',mint)+
   path('M90 83 Q112 73 139 86 M181 86 Q208 73 230 83 M94 96 Q115 85 136 97 Q114 106 94 96 M184 97 Q205 85 226 96 Q206 106 184 97 M155 97 L149 147 Q160 154 171 147 M132 174 Q160 164 188 174 Q160 185 132 174',ink)+circle(115,96,4,mint,ink)+circle(205,96,4,mint,ink)

function face({sector:i,fromBook:b,viewpoint:v},c,controls){
 const title=b?'Ⅱ 图 360':'Ⅰ 图 334'
 const places=['图左颊','额','鼻','图右颊','颏']
 const coords=faceCoords
 const [x,y]=coords[i]
 const left=v?'人体右侧':'书图左边',right=v?'人体左侧':'书图右边'
 const outline=faceOutline
 const marks=coords.map(([a,h],j)=>round(a,h,16,i===j)+text(a,h,names[j],j===i?gold:mint)).join('')
 return {title:title+' · '+places[i]+'与'+names[i],controls:controls+row('两册面图','fromBook',['Ⅰ 图 334','Ⅱ 图 360'],b,2)+
  row('坐标说明','viewpoint',['书图左右','正面观看'],v,2)+row('固定面部区域','sector',['图左颊','额','鼻','图右颊','颏'],i,3),
  plot:figure('按书图排布，切换观看说明，标签不对调',279,outline+marks+text(56,262,left,blue)+text(264,262,right,blue)+
    line(x,y+17,x,y+24,gold,2))+compare(title,places[i]+' · '+names[i],b?'第二册旁读':'第一册图 323',b?'心的所华，与分区另读':'震离坤兑坎'[i]+' · '+'木火土金水'[i]),
  caption:v?'面向人体时，画面左方对着人体右侧。这里解释观看方向，书图原字不动。':'图左肝，图右肺。图面左右、正文称谓和人体侧别分开读。',
  bodyText:b?'第二册从心的所华转到多脏分区。与第一册换图核对，额、颏、鼻和两颊的标法相同。':'第一册先以五行、五脏与卦位并排，再把四方和中央投在面上。正文左颊、右颊的说法与图面位置分别保留。',
  contrast:'切换坐标不会把肝、肺移到三维人体的面颊上。只读图式，不能由面色判断脏腑情况。',
  refs:b?'BK8V548L、BKN9S3ET · 图 360　AKUM32DA · 对读':'AKUM32DA · 图 323、334　BKN9S3ET · 对读',teachers:[original('pair',6),original('Q11')],
  ...across([reading('另读心之外华',13,{organ:1,part:2,aspect:2}),observe]),
  quiz:['图左的字能直接标为人体左侧吗？',['能','先辨观看方向'],1,'图页位置与人体侧别使用不同参照。']}
}
export const tongueZones=['舌根','舌中','舌边','舌尖']
function tongue({fromBook:b,tongueZone:i,whole},c,controls){
 const title=b?'Ⅱ 图 319':'Ⅰ 图 340'
 const refs=['肾','脾（胃）','肝胆','心（肺）']
 const zones=[[160,59],[160,129],[70,141],[160,213]]
 const outline=path('M66 50 Q160 6 254 50 C259 178 223 247 160 247 C97 247 61 178 66 50Z',rose,2.7)+path('M160 68 Q164 117 157 184',ink,1.2,'stroke-dasharray="4 5"')
 const lines=path('M79 92 Q160 113 241 92 M104 64 Q97 180 132 207 M216 64 Q223 180 188 207 M105 185 Q160 173 215 185',ink,1.3)
 const pins=whole?[]:zones.map(([x,y],j)=>[x,y,'tongueZone',j,tongueZones[j],i===j,65])
 const marker=i===2?round(223,141,14,true)+text(223,141,'边',gold):''
 const label=whole?'整体 · 心开窍于舌':tongueZones[i]+' · '+refs[i]
 return {title:whole?label:title+' · '+label,controls:controls+row('先选所问','whole',['局部分区','开窍关系'],whole,2)+(whole?'':row('换图保留区域','fromBook',['Ⅰ 图 340','Ⅱ 图 319'],b,2)),
  plot:figure('整舌与根中边尖两层，舌边合读两侧',267,outline+(whole?circle(160,139,47,rose)+text(160,139,'整舌',gold,20):lines+marker),pins)+
   compare(whole?'问开窍':title,label,whole?'换问分区':'对照图中文字',whole?'另查根、中、边、尖':['根候肾','中候脾胃','两边同读肝胆','尖合心肺'][i]),
  caption:whole?'收起分区标记，单看心与舌的关系。':'切换两册仍指同一区域。图中括注与正文合称分开保留。',
  bodyText:whole?'“开窍”讲传统联属。切换到分区，同一张舌图还被用来说明多脏的对应。':b?'第二册用躯干的上、下、边、中解释分配的思路。此处保留了图中文字中的括注。':'第一册借局部看整体，图 340 标根、中、边、尖。第二册又在心开窍于舌一节回到此图。',
  contrast:'整舌和局部是两个问题。此图没有苔色、脉象或个人诊断功能。',
  refs:whole?'BKN9S3ET、BKUEXSFP、BK5EAG56、BKRXRUB4 · 心开窍于舌':b?'BKRXRUB4 · 图 319　AK6CNYFE · 对读':'AKFVQRHY、AK6CNYFE · 图 340　BKRXRUB4 · 对读',
  teachers:[original('D12',1),original('Q11')],
  ...across([toOrifice(1,'查心与舌的联属'),reading('另读舌苔与胃气',29,{tab:2,meaning:5}),observe]),
  quiz:['心开窍于舌能否排除图上其他对应？',['可以','两层可并读'],1,'开窍问联属，分区另有其取象依据。']}
}
export const wheels=[['胞睑','肉轮','脾胃'],['内外眦','血轮','心与小肠'],['白睛','气轮','肺与大肠'],['黑睛','风轮','肝胆'],['瞳神','水轮','肾与膀胱']]
const eyeShape='M26 103 Q153 -8 294 103 Q164 194 26 103Z'
function wheel({part:i},c,controls){
 const [area,name,link]=wheels[i]
 const color=n=>n===i?gold:ink
 const plate=path('M36 77 Q149 -20 284 77 M48 135 Q162 219 274 135',color(0),i===0?8:2)+
   '<path d="'+eyeShape+'" fill="'+(i===2?'#d4b27b':'#759a92')+'" stroke="'+mint+'" stroke-width="2"/>'+
   circle(160,98,43,color(3),i===3?'#9d763c':'#1c4f4b',3)+circle(160,98,19,color(4),i===4?'#bd9048':'#091d23',2)+
   [30,290].map(x=>circle(x,103,6,color(1),color(1))).join('')+text(160,207,area+' · '+name+' · '+link,gold,17)
 return {title:name+' · '+area,controls:controls+row('依部位选五轮','part',wheels.map(t=>t[0]),i,3),
  plot:figure('五轮按眼睑、两眦、白睛、黑睛与瞳神区分',232,plate),
  caption:'高亮只示所选区域。整体眼图不指定左右。',bodyText:'第一册将'+area+'列为'+name+'，联系'+link+'。'+(i===0?'第二册图 325 专标眼睑与脾。':'第二册从肝开窍于目再谈五脏与目。'),
  contrast:'五轮按部位问，八廓按方位读。两眦是两端，不能按方位将它们自动拆成两轮。',
  refs:'AKZURP28 · 五轮　BKCLPXG7、BKY9X3ZB、BKL97BVT · 图 325 专示肉轮',teachers:[original('D12',0)],
  ...across([toOrifice(0,'查肝开窍于目'),reading('换到右眼八廓',30,{tab:3,eye:1})]),
  quiz:['五轮的肉轮对应图中哪一处？',['眼睑','瞳神'],0,'可核对第二册图 325 标出的上下眼睑。']}
}
// 以部位为索引。两个图解和两种文字解释分别核对，保留异说。
const orbit=['肝','胆','心','脾','肠','肺','肾','胃']
const walls=['清净廓 · 肝与胆','养化廓 · 肝络与中焦','胞阳廓 · 心与小肠','水谷廓 · 脾与胃','关泉廓 · 肾络与下焦','传导廓 · 肺与大肠','津液廓 · 肾与膀胱','会阴廓 · 命门与上焦']
const palmFig=['肝','胆','心','脾','肺','肠','肾','脾','图心未标']
const palmText=['肝','胆','心','脾','肺','大肠','肾','胃','中宫 · 劳宫与心']
const around=['图左','左上','上方','右上','图右','右下','下方','左下','中宫']
const handShape='M113 351 Q103 303 70 279 C43 256 44 199 19 172 C-4 146 20 122 48 146 L74 174 L78 58 Q82 27 109 41 L111 92 L115 27 Q130 -1 149 26 L151 84 L156 41 Q176 15 192 43 L194 102 L201 69 Q215 52 230 72 C247 171 248 261 216 311 L214 352'
function compass(s,c,controls){
 const palm=s.tab===4,side=palm?s.hand:s.eye,i=palm?s.palmCell:s.eyeCell,bookSide=palm?0:1
 const mapped=side===bookSide
 const mirror=j=>side?(4-j+8)%8:j
 const here=i===8?8:mirror(i),key=c.yi.later[i]||'中宫'
 const origin=(palm?'掌':'眼')+(side?' · 右':' · 左')
 const current=palm?palmFig:orbit,other=palm?palmText:walls
 const value=(s.gloss?other:current)[i]
 controls+=row('保留所选卦名，按本节说明换侧',palm?'hand':'eye',palm?['左掌 · 图 449','右掌 · 推演']:['左眼 · 推演','右眼 · 图 382'],side,2)+row('分开图注与本段文字','gloss',['图中标字',palm?'正文另读':'引文八廓'],s.gloss,2)
 const x0=palm?(side?143:177):160,y0=palm?212:156,rad=palm?98:113
 let under=palm?'<g'+(side?' transform="translate(320 0) scale(-1 1)"':'')+'>'+
   path(handShape,mint,2.2)+path('M80 93 Q127 82 149 90 M153 93 L193 101 M73 172 Q90 242 134 257 M213 288 Q163 313 114 293',ink)+'</g>':
   circle(x0,y0,137,ink)+path('M99 156 Q160 95 221 156 Q160 217 99 156Z',mint)+circle(x0,y0,26,mint)+circle(x0,y0,8,mint,mint)
 const pins=c.yi.later.map((g,j)=>{
   const a=Math.PI*(1+mirror(j)/4),x=x0+rad*Math.cos(a),y=y0+rad*Math.sin(a)
   under+=line(x0+.56*(x-x0),y0+.56*(y-y0),x,y,i===j?gold:ink,i===j?3:1)
   return [x,y,palm?'palmCell':'eyeCell',j,g,i===j,52]
 })
 if(palm)pins.push([x0,y0,'palmCell',8,'中宫',i===8,58])
 const claimed=palm?'图 449 左掌':'图 382 右眼'
 const note=mapped?'依本册图位重绘':'按正文左右互换推演，原书未附该侧独立图'
 return {title:origin+' · '+key+' · '+around[here],controls,
   plot:figure(origin+'按后天卦位读，'+note,palm?366:311,under,pins)+
    compare(key+' · '+around[here],value,claimed+(mapped?'':' → 换侧'),note),
   caption:(palm?(side?'图右为拇指方向':'图左为拇指方向'):'南上北下，左右随眼别改变')+'。切换侧别仍选中'+key+'。',
   bodyText:palm?'AK3275FZ 图 449 中艮下印“脾”，同页正文艮位写“胃”。乾位图写“肠”，正文列大肠。中宫仅在文字提到。':
      '图 382 的卦名与外圈标字，另与书中所引王肯堂的廓名和脏腑配法对读。比如兑位图写肠，引文读关泉廓。两处口径分别保留。',
   contrast:'卦位图用于比较原书的分区说法。形体只标人身的眼区或手部，镜像推演不能当成原图。这里不教按诊或推拿。',
   refs:palm?'AK3275FZ、AKKZ36Z2 · 图 449 与本页文字':'AKZURP28、AKEA57TQ · 图 382 与《证治准绳》引文',
   teachers:[original('Q11'),original('R32',3)],
   ...across([palm?reading(i===8?'换例 · 眼部离位':'另读眼部同一卦位',30,{tab:3,eyeCell:i===8?2:i,eye:1},i===8?'中宫无对应，另选离位':'保留卦名，按眼部重新定位'):reading('改读左掌同一卦位',30,{tab:4,palmCell:i,hand:0}),
     reading('另看五轮',30,{tab:2}),observe]),
   quiz:palm?['图 449 的艮位与同页正文怎样读？',['图脾、文胃','统一成胃'],0,'保留原字和所在位置，不自行裁改。']:
     ['第一册图 382 直接画的是哪侧？',['左眼','右眼'],1,'左眼按正文说明换侧，须标出推演。']}
}
export const regions={
 version:30,initial:{tab:0,plane:0,sector:0,fromBook:0,viewpoint:0,tongueZone:3,whole:0,part:0,eye:1,hand:0,eyeCell:0,palmCell:0,gloss:0},
 render(s,c){
   const controls=tabs(['面','舌','五轮','八廓','掌'],s.tab)+row('形体参照','plane',['示意与人体','只看二维'],s.plane,2)
   return {subject:['面部','舌部','五轮','八廓','掌八卦'][s.tab],scene:location(s,c),...[face,tongue,wheel,compass,compass][s.tab](s,c,controls)}
 }
}
