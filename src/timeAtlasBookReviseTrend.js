import {row,figure,line,text,compare} from './timeAtlasStudyKit.js'
import {mint,gold,blue,ink,rose,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const samples=['只看常例','加入反例','仅有反例','两条全撤']
const revisions=['缩小范围','列明例外','只写这一例','撤回概括']
const other=[
 ['质地','一组石样中有一块比较轻。','另看轻重','换到实际质地，不能凭大类把轻重写死。','照类别填重','已有个别记录不同。',['PAR32TA4Y','AR7GZG7N']],
 ['可见方向','课堂假设，枝条向上长，另段却借下行来解释。','分记两向','前者记长势，后者读说明，两者可以相反。','改掉长势','应查取义的理由，不能抹去已经看到的方向。',['PAR9YLWUJ','ARQPP38T']],
 ['时令','叙述交代了季节，没有列材料性质。','只记时令','只填时间这一栏，性质与适用范围仍待查。','补出性质','时间信息不提供药性记录。','PAR7MS3AF'],
 ['生境','题签另写沿着地面生长。','另看生境','位置是另一条可读的线索。','可以定趋向','还要看所说的方向根据什么。','PAR32TA4Y'],
 ['厚薄','这条解释按气味的厚薄分别取象。','查厚薄说','这里另换取象的特点。','改写部位','气味和部位是两类条件。',['PAR32TA4Y','ARDTZCV2']],
 ['搭配','另一段把搭配的条件带入讨论。','另查搭配','只有附加关系这条线引用了搭配。','改掉质地','有无搭配不改材料本身的记录。',['PAR32TA4Y','ARDTZCV2']]
]
function problem(s){
 const {kind:i,packet:k,aspect:j,visible:h,season}=s
 const [title,description,label,why,bad,hint,ref]=other[j]
 const group=i?'子类':'花类',way=i?'降':'升',against=i?'升':'降',exception=i?'蔓荆子':'旋覆'
 const norm=group+'常取'+way,contrast=exception+'另取'+against
 const versions=[norm,norm+'，另列'+exception,contrast,'撤下原句',group+'一律'+way,group+'一律'+against]
 const explanations=['把全称改为一种传统概括，常例并不能排尽其他可能。',
   '原概括只能说常见，还得指出这一条相反的材料。',
   '只能把例外单列。仅凭它无法估计整体趋势。',
   '两张例卡都已撤下，本题不留下方向断语。']
 const first=ask('就本轮材料，哪种修订最合适？',k+i,[revisions[k],explanations[k]],
   ['原句不改','即使还没找到反例，一条举例也不足以说一律。'],
   ['整句反过来','不能把反例扩大成新的全称判断。'])
 const second=ask('旁题 · 改动只涉及哪一层？',j+h,h?[label,why]:['该项未列','条件已经撤掉。常例和反例没有给出这项记录。'],
   h?['该项未列','本栏有单独的说明。']:[label,'本轮没有这条额外说明。'],[bad,h?hint:'旁题没有给直接材料，先保留问题。'])
 const witnesses=['R17.0 按部位读','R17.2 调整范围']
 if(k===2)witnesses.push('R33.2 不能推全类')
 if(j===0)witnesses.push('R17.1 轻重与类别')
 if(j===1)witnesses.push('R33.0 只取部分特点')
 if(j===4||j===5)witnesses.push('Q12.0 药象多面')
 if(j===5)witnesses.push('Q12.2 另看气味')
 const main=k<2,alt=k===1||k===2
 const spring=j===2?(season?'秋 · ':'春 · '):''
 const next=j===2?reading('时间和加工的范围',63,{tab:2}):
    j===1?reading('区分位置和作用',92,{tab:0,word:2}):reading('保留另查的条件',128,{tab:2,exception:i,mask:Number(alt)+2*Number(h&&j===0)})
 return {focus:group+' · '+samples[k],subject:'常例与反例',questions:[first,second],
   controls:row('先选部位','kind',['花','子'],i,2)+row('手边有哪几条例子','packet',samples,k,2)+
    row('独立的旁题','aspect',other.map(x=>x[0]),j,3)+row('旁题的说明','visible',['撤去','给出'],h,2)+
    (j===2&&h?row('只换时令叙述','season',['春','秋'],season,2):''),
   diagram:done=>{
     const selected=first.choices[done?first.correct:s.first]?.[0]
     const result=!selected?'选第一问试改原句':versions[selected===revisions[k]?k:selected==='原句不改'?4:5]
     let art=text(160,18,'先看原句 · '+versions[4],gold)+line(12,37,308,37,ink)
     art+=tag(81,69,main?norm:'常例未列',main?mint:ink,139)
     art+=tag(239,69,alt?contrast:'反例未列',alt?blue:ink,139)
     if(main)art+=line(81,86,129,119,mint)
     if(alt)art+=line(239,86,191,119,blue)
     art+=tag(160,138,result,selected&&!done?blue:done?gold:ink,288)
     if(done&&alt)art+=text(160,179,'与原句方向相反的材料 · '+exception,rose,13)
     return figure('常例'+(main?norm:'空缺')+'。反例'+(alt?contrast:'空缺')+'。'+result,done&&alt?196:165,art)+
        compare('当前范围',samples[k]+'。只看上图两栏。','旁题 · '+title,h?spring+description:'额外说明已撤。')
   },
   before:'上图的全称句是故意写宽的。先改原句，再看旁题。旁题可以单独撤去，不能替上面补写常例。',
   instruction:'本题只问旧课怎样描述方向。没有独立的观察或解释时不能从部位推测具体作用。',
   after:explanations[k]+' 季节和搭配都是另问的条件，不给出使用或采收建议。',
   sources:['PAR32TA4Y',['PAR32TA4Y','AR7GZG7N'],ref],witnesses,
   links:[reading('回看花与子',62,{tab:2,exception:i,detail:Number(alt)}),next,reading('再问是否形似',169,{side:2})],
   quiz:['已经有一条例外，能否把全类的方向都反过来？',['可以','仍不行','看名字'],1,'一条例外能否定原来的全称，却不能证明相反的全称。']}
}

export const reviseTrend=evidenceLesson(171,{kind:0,packet:1,aspect:0,visible:1,season:0},problem,(s,k,n)=>{
 if(k==='nextPair'){s.kind=1-s.kind;s.packet=(s.packet+1)%samples.length;return}
 if(!['kind','packet','aspect','visible','season'].includes(k))return false
 s[k]=n
 if(k==='season')return false
 return k==='kind'||k==='packet'?'first':'second'
},'药方寻义',[
 '原句由观络设立，常例和例外只指传统叙述。',
 '按已列材料区别原来的概括、反例和另换角度。',
 '有反例须收小原句的范围，另列该例的方向。',
 '时令不能补物性。撤掉反例不等于证明没有反例。'
])
