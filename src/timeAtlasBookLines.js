import {numberedTerm,figure,text,line,path,row,compare,circle} from './timeAtlasStudyKit.js'
import {across,reading,original,tabs,evidence,cite,gold,rose,ink,mint,blue} from './timeAtlasSeminarKit.js'

const presets=[42,21,6,35,63,50,30]
const asBits=n=>n.toString(2).padStart(6,'0')
const order='初二三四五上'
function yao(seq,i){
 const n=seq[i]==='1'?'九':'六'
 return i===0||i===5?order[i]+n:n+order[i]
}
export const stroke=(x,y,w,bit,color,thick=6)=>bit==='1'?line(x,y,x+w,y,color,thick):
 line(x,y,x+w*.42,y,color,thick)+line(x+w*.58,y,x+w,y,color,thick)
function neighbor(seq,i){
 if(seq[i]===seq[i+1])return '同类 · 无比'
 return seq[i]==='0'?'阴承阳 · 亲比':'阴乘阳 · 逆比'
}
export function relations(pattern,at,grouping,c){
 const seq=asBits(pattern),info=c.lab.describe(seq)
 const middle=at%3===1,correct=info.right[at],peer=(at+3)%6
 const group=grouping?'地人天地人天':'地地人人天天'
 const near=[at-1,at].filter(i=>i>=0&&i<5).map(i=>[yao(seq,i)+'、'+yao(seq,i+1),neighbor(seq,i)])
 return {seq,info,middle,correct,peer,group,near,
   center:middle?(seq[at]==='1'?'刚中':'柔中')+(correct?' · 中正':' · 不当位'):correct?'当位，未居中':'未居中，也不当位',
   far:info.pairs[at%3]?'相应':'无应'}
}
function chart(t,at,mode,grouping){
 const {seq,group,info}=t
 let drawing='',pins=[]
 for(let i=0;i<6;i++){
   const y=306-i*54,on=i===at
   const color=on?gold:mode===2&&Math.abs(i-at)===1?blue:mode===3&&i===t.peer?mint:ink
   const word=mode===0?group[i]:mode===1?(i%3===1?'中':'')+(info.right[i]?'正':'失位'):mode===2?(i===at?'本爻':Math.abs(i-at)===1?'邻':''):i<3?(info.pairs[i]?'应':'无应'):''
   drawing+=stroke(91,y,101,seq[i],color,9)+text(271,y,word,on?gold:mint,14)
   if(i&&i%(grouping?3:2)===0&&mode===0)drawing+=line(78,y+27,304,y+27,ink,1,'stroke-dasharray="4 3"')
   pins.push([39,y,'at',i,yao(seq,i),on,64])
 }
 if(mode===3)for(let i=0;i<3;i++){
   const y=306-i*54,x=219-10*i
   drawing+=path('M195 '+y+' H'+x+' v-162 H195',i===at%3?gold:ink,1.7,info.pairs[i]?'':'stroke-dasharray="4 3"')
 }
 if(mode===2)for(let i=0;i<5;i++){
   const y=306-i*54
   if(at===i||at===i+1)drawing+=path('M196 '+(y-4)+' h27 v-46 h-27',blue)
 }
 return figure('爻从下向上。点选同一爻，切换三才、中正、相邻和对应',337,drawing,pins)
}
function positions(s,c,controls){
 const {pattern,at:i,grouping:g,rule:j}=s
 const t=relations(pattern,i,g,c),{info,seq,group,center,near,peer,far}=t
 const name=yao(seq,i)
 const home=pattern===42||pattern===21,cluster=pattern===6
 const total=info.right.filter(Boolean).length,pairs=info.pairs.filter(Boolean).length
 const {gua}=c.lab,ordered=gua.map(numberedTerm)
 controls+=row('书中例子','preset',presets.map(v=>c.lab.describe(asBits(v)).name),presets.indexOf(pattern),4)+
  row('选读法','rule',['三才','中正','承乘与比','应'],j,4)
 if(j===0)controls+=row('固定同一爻','grouping',['整卦 · 两两分','上下 · 各三层'],g,2)
 controls+=row('另组卦 · 下卦','low',ordered,gua.indexOf(info.low),4)+row('另组卦 · 上卦','high',ordered,gua.indexOf(info.high),4)
 const headline=[['整卦','分卦'][g]+'属'+group[i],center,'看相邻',yao(seq,peer)+' · '+far][j]
 const adjacent=near.length===2?compare(...near.flat()):compare(...near[0],'另一侧','到达卦端')
 const teachers=[original('R03',g),home&&original('R05',pattern===42?0:1),cluster&&original('R06',i===5?2:i===3?1:0)].filter(Boolean)
 return {title:info.name+' · '+name+' · '+headline,controls,
  plot:chart(t,i,j,g)+(j===2?adjacent:compare('整卦 / 分卦',('地地人人天天'[i])+' / '+'地人天地人天'[i],'当位 '+total+' / 6','相应 '+pairs+' / 3 组')),
  caption:'下'+info.low+'上'+info.high+'。自初至上读。'+['分隔线随分组改变，爻位保留。','正表示阴阳与位相合，中只在二、五。','邻爻先看异同，再从阴爻看上下。','实线有应，虚线无应，分别连初四、二五、三上。'][j],
  bodyText:[g?'两个三画卦各自从下到上分地、人、天。':'整卦从下到上每两爻一组，依次取地、人、天。',
   '一、三、五为阳位，二、四、上为阴位。第 '+(i+1)+' 画为'+(seq[i]==='1'?'阳':'阴')+'，本例'+center+'。',
   '按本书用语，相邻同类称无比，异性则得比。阴在下承阳，阴在上乘阳。读一爻有时要看上下两邻。',
   '上下卦的同位爻隔三位。'+name+'与'+yao(seq,peer)+(far==='相应'?'异性相应。':'同性无应。')+'当位要另算。'][j],
  contrast:home?'既济与未济均有三组相应。换看当位，两者分别为六画和零画。':'本图只按位计算。一般卦没有自动生成的医学指涉，换到其他例子时另查题境。',
  refs:['AKYUWQYY、AKTZJQAP、AKX2CB2E、AKC2A334、AK2J84PA、AKTF6DQ3 · 三才','AKTF6DQ3、AKX2F9L7、AKWPHTSS、AK6854PZ、AKE5PEU3、AKYD6LFB · 中正','AKYEVPQY、AKR4AYY9、AKQUQBZN、AKVM2QUW、AKX82XSQ · 承乘与比','AKX82XSQ、AK9HV6HC、AK9FZ8PX、AKQ45GMG、AKTYAHND、AK2DU5DG、AKAXZFVK · 应'][j],teachers,
  ...across([home&&reading('换到书中水火比喻',31,{tab:2,example:1},'由卦画转入作者举例'),
    cluster&&reading('查萃卦邻爻',31,{tab:1,lessonCase:0,detail:i===5?2:i===3?1:0}),
    reading('换例 · 同位不同题境',31,{tab:1,lessonCase:1}),reading('选读三种解法',31,{tab:3})]),
  quiz:['有应就一定当位吗？',['一定','分别计算'],1,'既济、未济相应数相同，当位数不同。']}
}
const scenarios=[
 ['R06','萃的约束',['九五','添九四','读上六'],[6,6,6]],
 ['R34','同是九五',['乾','节','大过'],[63,50,30]],
 ['R01','升降换位',['泰','否'],[56,7]],
 ['R02','卦画变换',['错履','综涣','交恒','互旅','变大畜','屯两读'],[55,19,28,13,57,34]],
 ['R04','等量换位',['震','离','兑','乾'],[]]
]
function examples({lessonCase:i,detail:k},c,controls){
 const [id,name,choices,patterns]=scenarios[i],item=c.bookLessons.get(id)
 const change=i===3,small=i===4,pattern=patterns[k],seq=small?c.yi.bits[choices[k]]:asBits(pattern)
 controls+=row('带入教师试读','lessonCase',scenarios.map(a=>a[1]),i,2)+row('固定这一问','detail',choices,k,choices.length===6?3:choices.length)
 let list=[seq]
 if(change){
   if(k===4)list.push(seq.slice(0,5)+'0')
   else list.push(c.lab.operations[[1,2,0,3,0,2][k]][2](seq))
   if(k===5)list.push(c.lab.operations[0][2](seq))
 }else if(small)list=choices.map(q=>c.yi.bits[q])
 else if(i===1)list=patterns.map(asBits)
 else if(i===2)list=[asBits(56),asBits(7)]
 const member=i===0?[4,3,5][k]:4
 const chart=list.map((a,j)=>{
   const step=320/list.length,x=(j+.5)*step,w=Math.min(93,step*.64)
   const title=small?choices[j]:c.lab.describe(a).name
   const selected=change?j!==0:a===seq
   const lines=[...a].map((z,n)=>stroke(x-w/2,(small?134:171)-n*25,w,z,(i===0||i===1)&&n===member?gold:selected?mint:ink)).join('')
   return lines+text(x,21,title,selected?gold:mint,16)+text(x,206,small?c.yi.count(a)+' 阳':i===1?'九五':i===0?yao(a,member):change?['原卦',k===5?'综':'换后','交'][j]:['相向','相离'][j],blue,13)
 }).join('')
 return {title:name+' · '+choices[k],controls,
  plot:figure('按同一编码复算原书举例，初爻在下',227,chart)+evidence(item,k),
  caption:change?'亮色为换后结果。屯例可同时核对综与交。':'所选材料由教师行解释，三画与六画各自读数。',
  bodyText:['九五即使中正有应，还须看九四和上六，各爻要放回同一卦。','同为九五，所在卦不同，书中举出的比喻也不同。','上下交换，乾坤各自的取向不变，两端相对的趋势却变了。','变换只改卦画。错、综、交、互与指定变爻所改的部分各有不同。','离与兑都是两阳，阴爻一个在中，一个在上。数相同还要核对位置。'][i],
  contrast:'先识别图中的操作，再回查作者为何举例。不能从新卦推得病名或处置。',
  refs:cite(item.rows[k].bids)+' · '+id,teachers:[original(id,k)],
  ...across([!small&&reading('按位复算 · '+c.lab.describe(seq).name,31,{pattern,at:member,rule:i===0?2:1})]),
  quiz:['同为九五便能移用整段爻义吗？',['可以','还要看题境'],1,'同一位置在不同卦中有不同上下文。']}
}
export function analogy({example:i,choice:k},c,controls){
 const water=i===1,item=c.bookLessons.get(water?'R23':'R10')
 const labels=water?['本性','中爻','相求']:['归属','互补','过度']
 const colors=[mint,gold,rose]
 const left=water?'离火':'脾',right=water?'坎水':['湿土','喜燥','过燥'][k],color=colors[k]
 const lineArt=k===2&&!water?path('M97 82H147 M173 82H221 M152 75L168 89 M168 75L152 89',color):
    water&&k===0?path('M138 119V47l-5 8 M182 47V119l5 -8',color):path('M97 71 H218 l-7 -6 M220 93H99l7 6',color)
 return {title:(water?'心肾水火':'脾胃燥湿')+' · '+labels[k],
  controls:controls+row('已进入作者的类比','example',['脾胃燥湿','心肾水火'],i,2)+row('换前提','choice',labels,k,3),
  plot:figure('以两个对象说明类比范围。箭头表示文中取向',181,lineArt+circle(57,82,37,ink)+circle(263,82,37,ink)+
    text(57,82,left,mint,17)+text(263,82,right,gold,17)+text(160,157,labels[k]+' · '+item.rows[k].verb,color,14))+evidence(item,k),
  caption:'类比从这里开始。先问在讲归属、配合，还是方向的条件。',
  bodyText:water?'书中先说明水火依本性各趋一方的难题，再以离、坎中的异性一画和同气相求分别解释。':'说脾属湿土是归类，另说喜燥是互补。过燥的反例给“喜”加上条件。',
  contrast:'这里只读两个指定例子。既济、未济的图式能提供比较角度，不能替代形体或临床观察。',
  refs:cite(item.rows[k].bids)+(water?'　AKQ45GMG、AKTYAHND、AK2DU5DG、AKAXZFVK　BKTXHWJZ、BKL8WCJR':'　AKR5N35V　BKGYUUYW、BKHJQ2LH、BK9GMNT6'),teachers:[original(item.id,k)],
  ...across(water?[reading('回到既济的应',31,{pattern:42,rule:3}),reading('对照未济',31,{pattern:21,rule:3})]:
    [reading('看脾胃分工',29,{tab:3,pair:2}),reading('核对条件',26,{tab:3,limit:1})]),
  quiz:['能把这两个比喻自动套到任意卦象吗？',['能','不能'],1,'所据材料与提问条件需要同时成立。']}
}
const essays=[
 ['医易源流','学科交流','同源主张','本书读法','先读医学与易学材料的往来。再辨明清以来医易论述中的同源主张，以及作者为何取象数来组织医学解释。','AK5RFDQM、AKG4JWRR、AKTHKAHD、AKS5SX7S、AKVELPQC、AK57KJKH、AKYMQXGE、AKXB7C6C、AKPTJQ3N、AKU9WRXU、AKLZM9T6、AKWP3APQ、AKQV9N28、AKVCDPL8、AK42KUU9、AKNQ2TMH、AK9QAJAU'],
 ['爻位分析法','一爻','邻与应','整卦','依爻位、上下和远应理解萃的九五，再把局部放回整卦。','AK7PBXL3、AKGFQA55、AKX7Q6GT、AK7GEFHQ、AKRBCTLH'],
 ['取象会意法','符号','物象','会意','先认卦象所取的事物或现象，再说明从中提取哪一点。','AKRBCTLH、AKMY8H96、AKQ45GMG、AKTYAHND、AK2DU5DG、AKAXZFVK、AK2K7ESC、AK4LDC6F'],
 ['德行义理法','性能','意义','取义','偏重性能和义理的讨论。换到这层，提问的对象已经改变。','AKDXMMNK、AK8THV7N、AKQCGCJK、AKDPAMFZ、AKRK6DDW']
]
function notes({essay:i},c,controls){
 const [title,a,b,d,n,refs]=essays[i]
 return {title,controls:controls+row('选读','essay',essays.map(x=>x[0]),i,2),
  plot:figure(title+'读法',126,line(54,62,266,62)+[a,b,d].map((l,j)=>circle(54+106*j,62,44,ink)+text(54+106*j,62,l,j===1?gold:mint)).join('')),
  caption:'编者读书次序。三种解法可以互相参照。',bodyText:n,contrast:'方法相通并不足以证明同一历史源头。古籍、注说与作者的发挥应分别标记。',
  refs,teachers:[original(i===1?'R06':'methods',0)],
  ...across([reading('看九种取象线索',26,{}),reading('用萃试读',31,{tab:1})]),
  quiz:['同用取象能否单独证明历史同源？',['不能','可以'],0,'方法比较和史料考证是两件事。']}
}
export const positionsLesson={
 version:31,initial:{tab:0,pattern:42,at:4,rule:0,grouping:0,lessonCase:0,detail:0,example:0,choice:0,essay:0},
 change(s,k,n,c){
   if(k==='preset'){s.pattern=presets[n];return}
   if(k==='low'||k==='high'){
    const info=c.lab.describe(asBits(s.pattern)),g=c.lab.gua[n]
    s.pattern=parseInt(c.yi.hex(k==='low'?g:info.low,k==='high'?g:info.high),2)
    return
   }
   s[k]=n
   if(k==='lessonCase')s.detail=0
 },
 render(s,c){return [positions,examples,analogy,notes][s.tab](s,c,tabs(['逐爻看','原例换位','医理类比','选读'],s.tab))}
}
