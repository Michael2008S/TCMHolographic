import {figure,row,text,line} from './timeAtlasStudyKit.js'
import {gold,mint,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {arrow} from './timeAtlasSeminarInquiry.js'
import {sampleBranch} from './timeAtlasStudyFormulaSpots.js'
import {ask,practice,positions} from './timeAtlasSeminarPractice.js'

// Use the spot order of the eight existing excerpts. Draw only the
// connections needed to test the reading, without an ingredient list.
// Each wire gives two endpoints, their spot numbers and an optional arrow.
export const maps=[
 {pins:[[62,150,'甲','向上读'],[258,150,'乙','向下读'],[160,38,'丙','合看两向']],
  wires:[[83,122,133,66,0,2,1],[187,66,237,122,2,1,1]],
  view:'从甲向丙，再从丙向乙。丙用来合看两向。',
  claim:['两边的箭头一升一降','升与降合起来用通达解释','两边作用一样强'],
  note:['作者合看升与降，','借此解释上下如何相通。'],refs:['BRQA9Z5F','BRSGLLX4','PBRLM3ER8']},
 {pins:[[50,35,'甲 · 里','内侧起点'],[160,35,'乙','过渡处'],[270,35,'丙 · 外','外侧一层'],[160,151,'丁','贯穿协调']],
  wires:[[94,35,116,35,0,1,1],[204,35,226,35,1,2,1],[50,62,130,122,0,3],[160,62,160,122,1,3],[270,62,190,122,2,3]],
  view:'由甲经乙到丙，丁分别连着这三处。',
  claim:['丁同时连向另外三格','用日光驱散阴霾来释名','丁是由里向外的第四层'],
  note:['作者借阳光驱散阴霾的比喻，','说明方名的含义。'],refs:['BRSXPHKU','BREYKNCH','PBRANC6LA']},
 {pins:[[160,26,'甲','上端起读'],[160,99,'乙','中段承接'],[160,172,'丙','末端收束']],
  wires:[[160,51,160,74,0,1,1],[160,124,160,147,1,2,1]],
  view:'从上端甲经过中段乙到下端丙。',
  claim:['两段箭头朝向相同','下行借滚石取势','下一段运动更快'],
  note:['作者让人想象石头往低处滚，','借它的走向说明下行的势。'],refs:['BRWNZJZM','BRYK9MZ3','PBR3RSXMJ']},
 {pins:[[160,39,'甲 · 清润','主线'],[72,149,'乙 · 缓急','缓的一支'],[248,149,'丙 · 调和','和的一支']],
  wires:[[140,66,91,122,0,1],[180,66,229,122,0,2]],
  view:'甲居上端，下面分接乙和丙。乙标缓急，丙标调和。',
  claim:['乙丙各自接到甲','释名时用到秋与金','两条旁支能够互换'],
  note:['所引的一种解说，','从秋令和五行中的金谈起。'],refs:['BRXZWC5H','BRV4KTXB','PBRU9WBE2']},
 {pins:[[160,151,'甲','共同主位'],[160,36,'乙 · 土水','土水互参'],[50,36,'丙','取散'],[270,36,'丁','取收']],
  wires:[[160,64,160,122,1,0],[133,122,75,64,0,2,1],[245,64,187,122,3,0,1]],
  view:'甲连乙，另有从甲离开的丙支和回到甲的丁支。',
  claim:['两侧一出一回','有借北方和水释名的说法','箭头表示先散后收的次序'],
  note:['引说把方名和方位相联，','又从北方联想到水。'],refs:['BRGX2CJK','BRBPHUQA','PBRMHW9ZA']},
 {pins:[[160,101,'甲','轴位'],[50,101,'乙','左升'],[270,101,'丙','右降']],
  wires:[[93,101,117,101,1,0],[203,101,227,101,0,2],[50,74,50,25,1,1,1],[270,25,270,74,2,2,1]],
  view:'甲横接左右，乙在左侧朝上，丙在右侧朝下。',
  claim:['甲处在两侧之间','把中气看作转轴','这张图给出了转速'],
  note:['在所引方论里，','轴指居中带动两侧的中气。'],refs:['BRBYKQXB','BRBX3D9S','PBR7H88UY']},
 {pins:[[77,96,'甲','轴位'],[243,36,'乙','上方一组'],[243,156,'丙','下降一支']],
  wires:[[119,83,199,45,0,1],[119,111,199,148,0,2,1]],
  view:'甲在左边，同时连向右上乙、右下丙。只有丙支有向下的箭头。',
  claim:['只有通向丙的一支带箭头','所引解说还谈到肺金','乙支也有向上的箭头'],
  note:['所引方论除了谈中气，','还把肺放在金的归类里讲。'],refs:['BRBLVC6P','BR4NQ6ES','PBRSJMTLL']},
 {pins:[[160,36,'甲','中间一组'],[50,151,'乙 · 三焦','三焦升'],[160,151,'丙 · 胆','胆降'],[270,151,'丁 · 胃','胃降']],
  wires:[[75,122,133,64,1,0,1],[160,64,160,122,0,2,1],[187,64,245,122,0,3,1]],
  view:'乙标三焦，朝上。丙标胆，丁标胃，两支分别朝下。甲为三支相接处。',
  claim:['丙和丁方向相同而对象不同','方论把中间一组解作补中','两支写降就能合成同一个对象'],
  note:['所引方论谈到中间一组时，','用补中来解释它的分工。'],refs:['BRW8T8YG','BRKHFC6Y','PBRDH3FQP']}
]
const evidence=['图内可见','旁注明说','目前不支持']
const requireMore=['请核对线的两端和箭头。','要在已打开的旁注里读到这个意思。','如果图上或旁注中能找到依据，就不选这一项。']
const gaps=[
 '反向不表示等量，图上没有强度刻度。','丁与三处都相连，不能把它排成由里向外的下一层。',
 '依次向下没有给出快慢的比较。','两支各有标签，接到同一处也不能互换。',
 '指向说的是收和散。没有时间轴可供排序。','轴轮在这里是比喻，没有转速的读数。',
 '连着乙的斜线没有箭头，只标联系。','两支分别对应胆和胃，方向相同也要分开读。'
]
const prompts=['短句甲','短句乙','短句丙']
const allSpots=maps.flatMap((m,i)=>m.pins.map((_,j)=>[i,j]))
function problem(s,c){
 const {chart:i,spot:j,phrase:f,reveal:r}=s
 const [name,,,,nodes]=c.layouts[i]
 const {pins,wires,view,claim,note,refs}=maps[i]
 const pin=pins[j][2],count=nodes.length
 const match=n=>[pins[n][3],'对应「'+pins[n][2]+'」这处。'+(n===j?view:'')]
 const one=ask('只看上图 · 「'+pin+'」是哪一处',positions(i*4+j)[0],match(j),match((j+1)%count),match((j+count-1)%count))
 const kind=(i+f)%3
 const status=k=>k===1&&!r?2:k
 const reason=k=>k===0?view:k===1?r?note.join(''):'图形不交代这份解说。可以打开旁注重新判断。':
  gaps[i]
 const askLine=(k,seed,q)=>{
   const n=status(k),other=d=>[evidence[(n+d)%3],requireMore[(n+d)%3]]
   return ask(q,seed,[evidence[n],reason(k)],other(1),other(2))
 }
 const two=askLine(kind,positions((3*i+f)*2+r)[1],'对照短句 · 手头的材料支持到哪一步')
 const follow=(kind+1)%3
 const quiz=askLine(follow,positions(2*i+f)[0],'保持旁注现状，改看「'+claim[follow]+'」呢？')
 const bottom=r?note:['旁注已收起']
 return {subject:'方意对读',focus:name+' · '+pin,questions:[one,two],
   controls:row('八幅方意 · 沿用原课分组','chart',c.layouts.map(t=>t[0]),i,2)+
     row('另换一句待查的话','phrase',prompts,f,3)+row('旁注单独开合','reveal',['收起','打开'],r,2),
   instruction:'点图中一格。先按位置和箭头辨角色，再看下方短句。先查图中能否看出来。只有已展开的旁注明确支持时，才选「旁注明说」。',
   before:'直线表示联系，箭头表示解说的方向。旁注是对传统方论的转述，两题都只看这张练习图和当前展开的材料。',
   diagram:done=>{
     const art=wires.map(([x,y,a,b,from,to,dir])=>{
       const tone=from===j||to===j?gold:mint
       return dir?arrow(x,y,a,b,tone):line(x,y,a,b,tone,2)
     }).join('')
     const a=one.choices[done?one.correct:s.first]?.[0]||'待选'
     const buttons=pins.map(([x,y,v],n)=>[x,y,'spot',n,v,j===n,80,gold])
     return figure(name+'。'+view+'当前'+pin+'。待查短句，'+claim[kind]+'。'+(r?'旁注。':'')+bottom.join(''),338,
       art+text(160,212,pin+' · '+a,gold,14)+line(18,232,302,232,ink)+
       text(160,257,'待查 · '+claim[kind],mint,14)+
       bottom.map((v,t)=>text(160,290+21*t,(t===0&&r?'旁注 · ':'')+v,blue,13)).join(''),buttons)
   },
   after:'图是观络为这道题另绘的关系示意。旁注只代表一种解释。线的先后和长短不表示用药次序、剂量或效果。',
   rows:[['R32',3,'教师 · 回看材料的范围'],['R38',1,'对照 · 怎样比结构'],['R33',2,'旁读 · 何时停下推论']],
   basis:refs.slice(0,r?2:1),cards:[refs[2]],
   links:[reading('同图同处 · 八幅方意',24,{tab:3,chart:i,spot:j}),reading('核对本处的节选范围',42,{tab:2,chart:i,spot:j}),
     i<5?reading('细看这一组的一条关系',96,{chart:i,branchNo:sampleBranch(i,j),named:1,showText:r}):
       reading('对齐三图并保留此处',66,{chart:i,spot:j,mask:7,source:0,pending:0})],
   quiz:[quiz.label,quiz.choices.map(t=>t[0]),quiz.correct,reason(follow)]}
}
export const figurePractice=practice(150,{chart:7,spot:2,phrase:0,reveal:0},problem,(s,k,n)=>{
 if(k==='nextPair'){
   const point=allSpots.findIndex(([i,j])=>s.chart===i&&s.spot===j)
   const next=(6*point+2*s.phrase+s.reveal+29)%(6*allSpots.length)
   const [chart,spot]=allSpots[Math.floor(next/6)]
   Object.assign(s,{chart,spot,phrase:Math.floor(next/2)%3,reveal:next%2});return
 }
 if(!['chart','spot','phrase','reveal'].includes(k)||s[k]===n)return false
 s[k]=n
 if(k==='chart'){s.spot=0;return}
 return k==='spot'?'first':'second'
},'对照练习')
