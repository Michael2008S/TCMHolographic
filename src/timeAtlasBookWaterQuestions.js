import {row,figure,text,line,compare,light} from './timeAtlasStudyKit.js'
import {edgeRows,waterPosition,waterSelection} from './timeAtlasStudyWaterLines.js'
import {mint,blue,gold,ink,reading} from './timeAtlasSeminarKit.js'
import {tag,arrow} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

// Index the six original edges. A supplementary explanation has no vertex.
const edges=[5,6,10,11,12,13]
const jobs=[
 ['上输','水液','从中间向上转输。'],['汗口','津液','向表宣达，这里只读汗的一支。'],
 ['下行','清中之浊','从上往下送，尚有下一次分路。'],['再升','浊中之清','再分后向上返回。'],
 ['入贮','浊中之浊','另一支向下送到贮存处。'],['尿口','尿液','从贮存处看排出。']
]
const panels=[
 ['收起','只看图上原段。','未加说明','当前只有原来的作用与方向。','Q25.2 肺的行水用词','PARUCHGP3'],
 ['论湿','同在脾肺交接处，一问脾与湿，一问肺怎样行水。','换所问','换的是讨论角度，湿没有成为可计量的节点。','F11.0 水道的说法','PBRET4XLZ'],
 ['再分','把肾接到的部分再分，上归和下行分开读。','区分去向','从肾分出的两支是两条已有关系，不能把入肾一段直接当作尿。','F16.3 肾的再分','PARUCHGP3'],
 ['上下','借壶上方开合来说明下端通行的条件。','类比通闭','比方帮助解释上下关系，不能把壶接到出汗或排尿的路上。','R25.1 借壶说通闭',['PBR5PSVLH','BRNJ3WML']],
 ['温助','从心阳补充说明水液的气化。','图外补述','这是支持关系，不增加一个经过心的水路环节。','F16.2 旁读温助',['PBR5PSVLH','BRSDXJH3']],
 ['用词','水的变化、把它转送、再把它分开，各是一个问题。','变化与动作','读气化时说明变化的两端，读转送则要交代从哪到哪。','Q25.2 两种用语','PARUCHGP3']
]
function problem({edge:e,trace:b,layer:k,gates:g},c){
 const index=edges.indexOf(e),[from,to]=c.waterEdges[e],nodes=[from,to]
 const name=i=>i===7?'汗':c.waterNodes[i][0]
 const [verb,object,action]=jobs[index],layer=panels[k]
 const hidden=b?0:1,needed=nodes[hidden],other=nodes[1-hidden]
 const distract=[5,6,10,11,12,7].filter(x=>!nodes.includes(x))
 const first=ask(b?'反查 · 这一段从哪来？':'顺读 · 这一段送到哪？',e+b,
   [name(needed),'按原段由'+name(from)+'到'+name(to)+'。换问法不改变原方向。'],
   [name(other),'这一格已经标出，是问题的另一端。'],[name(distract[index%distract.length]),'这一点没有接在所选线段的空格上。'])
 const sweat=e===6,options=['都没保留','只留腠理','只留三焦','两项都有']
 const pick=i=>[options[i],i===g?['局部和通路都收起了。','只展开局部的说明。','只展开通路的说明。','局部和通路分别打开了。'][g]+'肺与汗的原段不随开关改变。':'请按局部与通路各自的开关核对。']
 const second=sweat&&!k?ask('汗口还保留哪条补读？',g,pick(g),pick((g+1)%4),pick((g+2)%4)):ask('旁栏在做什么？',k*2+1,[layer[2],layer[3]],
   ['添一站','所有旁栏都在说明原有关系。'],k?['改变流向','补充读法不会调换来处与去向。']:['类比通闭','壶的比方没有展开。'])
 const slots=k===2?['向上 · 再升','向下 · 入贮']:k===1?['脾 · 湿的讨论','肺 · 水的讨论']:null
 const highlights=nodes.map(n=>c.waterNodes[n][4]).map(t=>typeof t==='number'?light(t):t).filter(Boolean)
 return {focus:verb+' · '+(b?'反查':'顺读'),subject:'水液与解释',questions:[first,second],
   controls:row('选择说明','layer',panels.map(t=>t[0]),k,3)+
     (sweat?row('汗口另读 · 各自开关','gate',['腠理 · '+(g&1?'收起':'补回'),'三焦 · '+(g&2?'收起':'补回')],-1,2):'')+row('只换提问方向','trace',['补去向','补来处'],b,2),
   diagram:done=>{
     const pins=edges.map((n,i)=>[54+(i%3)*106,24+51*Math.floor(i/3),'edge',n,jobs[i][0],e===n,95,gold])
     const shown=nodes.map((n,i)=>i===hidden&&!done?'？':name(n))
     let art=text(58,123,'来处',mint)+text(262,123,'去向',blue)+tag(58,160,shown[0],mint,95)+
       arrow(106,160,214,160,gold)+tag(262,160,shown[1],blue,95)+text(160,139,object,gold,13)
     if(slots)art+=line(6,191,314,191,ink)+text(79,215,slots[0],mint)+text(241,215,slots[1],blue)
     return figure('原箭头由左到右。'+shown.join('到')+'。'+object,slots?238:190,art,pins)+
       compare('所述动作',action,'旁栏 · '+layer[0],layer[1])+
       (sweat?compare('局部',g&1?'另读腠理的开合。':'未列。','通路',g&2?'另读三焦与腠理的联系。':'未列。'):'')
   },
   instruction:'先读对象和动作，沿固定的箭头补来处或去向。另问当前旁栏在说明什么。旁栏可以独立收起。',
   before:'汗口与尿口可直接反查。点再升或入贮能换到再分的两支。下方两词只在展开对应说明时对照。',
   after:'原段仍是'+name(from)+'到'+name(to)+'。水与湿在这里不能换算为同一个量。体表参照只用现有位置。',
   scene:highlights.length?{lights:highlights}:undefined,sources:['PARUCHGP3',layer[5],...(k===1?[['PBRET4XLZ','BRTXXNRS']]:[])],
   witnesses:[['water',edgeRows[e],'原段 · '+name(from)+'至'+name(to)],layer[4],...(sweat&&g&1?['lungs.3 局部开合']:[]),...(sweat&&g&2?['jiao.13 另读通路']:[]),...(k===4?['R24.1 旁说与节点']:[])],
   links:[reading('在原图定位',15,waterPosition(e,true)),reading('同段补一端',137,waterSelection(e,1-b)),
     reading('回看这一段的文图',67,{tab:0,...waterPosition(e,false)}),k===2&&reading(e===11?'去看入贮':'去看再升',160,{edge:e===11?12:11,layer:2,trace:b})],
   quiz:['从排出一端回查，原图也要反画箭头吗？',['只换问题','反画一次','另加节点'],0,'反查只改阅读次序，原来表达的关系不动。']}
}
export const waterQuestions=evidenceLesson(160,{edge:13,trace:1,layer:0,gates:3},problem,(s,k,n)=>{
 if(k==='nextPair'){s.gates=3;s.edge=edges[(edges.indexOf(s.edge)+1)%6];s.layer=(s.layer+1)%panels.length;return}
 if(k==='gate'){s.gates^=1<<n;return s.layer?false:'second'}
 if(k==='edge'){
   const changeBoth=(s.edge===6||n===6)&&!s.layer
   s.gates=3;s.edge=n;return changeBoth?undefined:'first'
 }
 if(k==='layer'||k==='trace'){s[k]=n;return k==='layer'?'second':'first'}
 return false
},'脏腑合看',[
 '原段沿用水液职分图，旁栏区分补述与借喻。',
 '原图两端、关系动作和解释分开。',
 '反查要有同一段的另一端，解释须明说比较角度。',
 '去掉旁说只留原段，不补未说明的通道。'
])
