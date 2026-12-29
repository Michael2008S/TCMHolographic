import {row,group,pick,figure,text,line,path,compare} from './timeAtlasStudyKit.js'
import {workshop,reading,original,evidence,gold,mint,blue,ink} from './timeAtlasSeminarKit.js'

const heads=['天干 · 甲','地支 · 子','震与复','少阳春生']
const roles=[2,3,0]
function seasonal(i,c){
 const hour=c.hours.find(x=>x.id==='GB'),index=c.yi.indexAt({hour})
 return [
  ['甲为阳木','配胆','干的归类','甲配胆，乙配肝。这一项说天干与木的阴阳。','BRF4CNCE BR2SVBU5'],
  [hour.label,hour.name,'时辰配经','子是地支序列的起点。查到的是经名与时段，不能用子代甲论阳木。','BRFAYSKE BR2SVBU5 BR3TD6WA'],
  ['震 · 三画',c.yi.cycle[index]+' · 六画','下方一阳','作者把震与复并看，只取一阳在下、诸阴在上的相似处。','BRQ7Z5GE AR2CU8FC'],
  ['少阳','春生','由始论生','书中转引李东垣等人的说法，以春为生机发端，从开端与升发来读胆。','BRQR2S2V BR5C4FSA']
 ][i]
}
function two({person:j,office:u,timing:v,period:i},c){
 const rows=roles.map(n=>c.officers[n]),[left,right,verb,detail,bids]=seasonal(i,c)
 const [organ,officer,task]=rows[j],t=c.bookLessons.get('R22')
 const focus=u&&v?2:u?0:1
 const fixed=text(160,19,'众脏为何问胆的决断',gold,17)+line(160,52,160,214,ink)+
   text(78,57,'职官 · 神',mint)+text(242,57,'时序 · 气',blue)
 const a=u?rows.map(([name,,job],k)=>text(78,97+48*k,name+' · '+job,k===j?gold:mint,15)).join(''):text(78,138,'已遮',ink)
 const b=v?text(242,94,left,blue,15)+text(242,143,verb,gold,13)+text(242,192,right,blue,15)+
  (i===2?'':path('M242 111 V124 M242 159 V172',mint,2,'class="studyTrace"')):text(242,138,'已遮',ink)
 return {title:'取决于胆 · '+(u&&v?'合读“和”':u?'心理之胆':v?'生机之胆':'只留引句'),
  controls:group('保留同一引句',pick('office',1-u,u?'遮职官':'补职官',!!u)+pick('timing',1-v,v?'遮时序':'补时序',!!v))+
   (u?row('左列 · 十二官','person',rows.map(t=>t[0]+'之'+t[2]),j):'')+
   (v?row('右列 · 换证据','period',heads,i,2):''),
  plot:figure('同一句转引分别据职官和时序解释，可独立遮住',227,fixed+a+b)+
    compare('职官',u?'以'+officer+'比'+organ+'，这里讨论的是'+task+'。':'材料已隐。','时序',v?detail:'材料已隐。')+
    (u&&(!v||i===3)?evidence(t,focus):''),
  caption:'《素问·六节藏象论》句据第二册转引。左列是角色关系，右列是时序取象。',
  bodyText:(u?'肝谋与胆断相成，心仍居君主之位。作者不把“取决”放大成胆决定一切。':'')+
    (v?detail:'')+(u&&v?'作者另由“和”字并取神与气两面，春生一说还需另查材料。':'')+(!u&&!v?'此时只能确认引句。要论证读法，先补一栏。':''),
  contrast:'职官是比喻。时辰与经名相配，不能推测个人在某个时刻的脏腑强弱。',
  bids:'BRQ5LWRA '+(u?'BRCC55FU BRKKT37W BRCBV4LY ':'')+(v?'BRQR2S2V '+bids:'')+(u&&v?' BRN5UTP4 BR595P5Q':''),
  teachers:[...(u||v?[original('R22',focus)]:[]),...(u?[original('pair',0)]:[]),...(v?[i===3?original('D8',0):original('R31',i)]:[])],
  links:[u&&reading('回查十二官 · '+organ,17,{tab:2,officer:roles[j]}),v&&reading('胆经与子时',37,{tab:1,channel:10,readRing:2}),reading('另问胆的两种分类',17,{tab:1,item:4})],
  quiz:!u&&!v?['只有引句，够确认具体解释吗？',['够','不够'],1,'需要职官或时序材料。']:
    u&&!v?['撤时序后还有哪一组依据？',['春生','肝谋胆断'],1,'职官的解释仍有独立段落。']:
    ['将甲换成子，正在换什么？',['仍是阳木','干的归类换到时辰'],1,'甲和子各居本序之首。一个说天干，一个说地支。']}
}
function marks(bits,x){
 return [...bits].map((bit,i)=>{
  const y=184-i*23,tone=i?blue:gold
  return bit==='1'?line(x-51,y,x+51,y,tone,8):line(x-51,y,x-8,y,tone,8)+line(x+8,y,x+51,y,tone,8)
 }).join('')
}
function pairing({period:i},c){
 const {yi}=c,hour=c.hours.find(x=>x.id==='GB'),index=yi.indexAt({hour})
 const [left,right,verb,detail,bids]=seasonal(i,c)
 const t=i===3?c.bookLessons.get('D8'):c.bookLessons.get('R31'),j=i===3?0:i
 const chart=i===2?figure('震和复底部对齐，初爻在下',214,
   text(78,20,left,gold)+text(242,20,right,gold)+marks(yi.bits.震,78)+marks(yi.stamp(index),242)):
   figure('切换类别时撤掉前一条连线',146,text(160,23,verb,gold,16)+text(64,92,left,mint,17)+text(248,92,right,blue,16)+
    (i===0?line(111,92,182,92,mint):i===1?path('M106 92 H141 V77 H183',blue):path('M105 101 Q159 44 198 96',gold)))
 return {title:'时序一栏 · '+heads[i],controls:row('选用的尺度','period',heads,i,2),
  plot:chart+evidence(t,j),
  caption:i===2?'左三画、右六画，同从最下看。AKJJA4Q4 还可核对坤变初爻为复。':'只读这一层。对应的依据随题切换。',
  bodyText:detail+(i===2?'甲、子各为本序之首。卦画是书中又加的一层比较。':''),
  contrast:'同取起始之意，不把三画等同六画，也不排定生理强弱。',
  bids:bids+' '+t.rows[j].bids.join(' '),teachers:[original(t.id,j),original('R22',1)],
  links:[reading('复 · 逐爻看',31,{pattern:parseInt(yi.stamp(index),2),at:0}),reading('子位 · 一年与一日',32,{spoke:index}),reading('胆经 · 时辰',37,{tab:1,channel:10,readRing:2})],
  quiz:i===2?['震与复的相似处？',['画数相等','一阳在下'],1,'三画和六画的总数不同。']:
   ['天干甲与地支子可以直接互换吗？',['可以','各有一序'],1,'合说序首时仍须交代哪一套序列。']}
}
export const decision=workshop(49,{person:1,office:1,timing:1,period:3},'PBRKKT37W PBRQSQR8R PBR5C4FSA PBRN5UTP4',
 [['一句两读',two],['拆开甲子',pairing]])
