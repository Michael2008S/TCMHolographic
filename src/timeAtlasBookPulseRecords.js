import {pulseGrid,arms,positions,levels} from './timeAtlasBookPulse.js'
import {dimensions} from './timeAtlasBookSigns.js'
import {ledger} from './timeAtlasSeminarInquiry.js'
import {reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const prompts=['纸上只写深或浅','这条描述快慢','这里对比宽与细','这里问强还是弱','按顺畅与否来问','比较绷紧和松弛','借浪势说总体气象','只问起落两头的不同','注意中间怎样停顿',
 '另有一栏在谈脉有胃气','旁人直接看见面色','本人听见一阵声响','乙询问后才记下甲的描述','记录室温的刻度']
const extras=['脉的说法','望','闻','问','仪表记录']
const keys=dimensions.map(r=>r[0]).concat(extras)
const base='早 · 左关 · 中层 · 写作偏细'
const slips=[
 ['照甲的卡片再写一遍','同源抄件','两份字迹都从甲这次观察而来。',0],
 ['乙向甲问得同一件事','同源转述','乙另有一次询问，没有多一次脉的观察。',0],
 ['乙同一时刻另察，部位与层次相同，也记偏细','同刻同格同象','两份独立观察可相互核对，时点只有一个。',1],
 ['乙在傍晚重看同侧同格，也写偏细','异时另察','这是另一次，分时登记，不能并成同刻。',1],
 ['乙早间另察，记左关偏细，层次空着','先补深浅','部位相同，深浅没有记，不能按上面的格子补入。',1],
 ['乙早间另察，关部中层偏细，漏了哪只手','先补左右','没写左右，不能靠点选左腕变成同侧。',1],
 ['乙另察左关中层，记偏细，未标时间','先补时点','虽为另察，是否同一时点还需补记。',1],
 ['早间左关中层偏细，未署名，也没写取得方式','先补来路','先问是谁记录，是否来自甲那张卡。',2],
 ['没有第二份文字','只有甲卡','没写，不等于明确否定，也不能添一次。',2],
 ['乙同刻同格另察，记较宽，与甲不同','同格有分歧','描述相反，分别保留并复核，不用后一条覆盖前条。',1],
 ['乙同刻另察，右关中层也记偏细','换侧分记','同一个词却换了侧别。保留两个来源，分开位置。',1]
]
const counts=['可核一次，另有转记','可核两次独立观察','只能确认甲这一次']
function word(i){
 const other=i<9?[(i+1)%9,(i+3)%9]:i===9?[0,8]:i===13?[12,10]:[10+(i-9)%3,10+(i-8)%3]
 const why=i===9?'胃气一词在这里用于形容脉，不能据此填入深浅。':i===13?'仪表和体感是两种来路。':
   i>9?'按取得方法归类，只核附条。':'一个名称还可以谈别的方面，本题只取给出的那一面。'
 return question('word'+i,'独立附条中的描述归哪一类？',i+2,
   [keys[i],why],...other.map(j=>[keys[j],'另问“'+prompts[j]+'”时再查这一项。']))
}
function pair(copy){
 const [,answer,why,n]=slips[copy]
 const wrong=copy===0?1:copy===1?0:copy===2?3:copy===3?2:copy<=6?4+(copy-3)%3:copy===7?0:copy===8?9:2
 return question('source'+copy,'对照甲和乙，这两栏该怎么记？',copy+1,
   [answer,counts[n]+'。'+why],
   [slips[wrong][1],'还要核对乙取得记录的方式、时间和所在格。'],
   [copy===8?'乙未见此象':'直接并一条',copy===8?'没有记录不能代作一次相反观察。':'文字相近也要先查来源、条件和有无分歧。'])
}
function problem(s){
 const {term:i,copy:k,arm:a,place:j,level:h}=s
 const [given,,,count]=slips[k]
 const regular=i<9
 const who=i===13?['R07.0 读数','R07.1 体感']:i>=10?['Q11.'+(i-9)+' 来源另核']:[]
 const again=i===9?reading('胃气的这一义',71,{tab:0,meaning:4}):i===13?reading('把读表和转述分开',164,{slip:3,viewer:1}):
   i>9?reading('按取得方式另看',38,{tab:0,clue:[6,2,1][i-10],aspect:[1,4,6][i-10]}):
   reading('描述片归栏',117,{tab:0,phrase:i})
 return {focus:'腕格索引 · 对照'+(k+1),subject:'复核两条课堂记录',
   controls:options(s,['term','先读附条 · 换一个方面',keys.map((_,n)=>'附'+(n+1)),5],
     ['copy','换乙的记录',slips.map((_,n)=>'乙'+(n+1)),4],['arm','查哪侧',arms],['place','部位',positions,4],['level','层次',levels,4]),
   diagram:done=>ledger([['附条',prompts[i]],['甲亲察',base],['乙栏',given,done?counts[count]:'另查来路',k!==8]])+
     pulseGrid(j,h)+'<p class="studyWitness">查阅格 · '+arms[a]+' / '+positions[j]+' / '+levels[h]+'。不改甲乙两栏。</p>',
   questions:[word(i),pair(k)],
   before:'甲乙两栏为虚构纸面记录。附条另问一个词，九格只作索引。换查阅格不会补写记录。',
   instruction:'先找这张附条讲的是什么。再追乙的消息是否另有来源。时点、左右和层次要逐项对得上。',
   after:'转抄和问得各能留下纸面记录。数观察要找亲自取得的那一次，另察还要比较所在格。多个方面不必新增一个脉名。',
   sources:['PBR47F9CU','PBR6BZ4FT','PBRF9AKHZ','PBRYFRT79','PBRCXUXAP','PBRUURDSG',...(k===1?['PAR5B42JJ']:[]),
     ...(regular?[i<4?'PBR3TTJQY':'PBRSG6DMH']:i===13?[]:i===10?['PBRRRH6W8','PBRYDQP95']:[['PBRV3HWXD','PBRRRH6W8','PBRPY7GWB','PBREFFWTG'][i-9]])],
   witnesses:['Q11.0 多种材料','Q11.4 切诊用词','Q11.5 合参',...who],
   links:[reading('把查阅格带回原图',58,{tab:2,arm:a,place:j,level:h}),again,
     reading('核对另一例来路',138,{clue:7,variant:[2,1,0,3,0,0,0,4,5,0,0][k]})],
   quiz:['一张纸上有形态和节律两栏，能说明亲自观察了两次吗？',['可以','还要查事件','按字数判断'],1,'一条观察也可以包含多个方面。']
 }
}
export const pulseRecords=caseLesson(199,{term:2,copy:0,arm:1,place:2,level:2},problem,
 s=>({term:(s.term+3)%keys.length,copy:(s.copy+1)%slips.length}),'四诊辨机',[
 '这里练习传统名词与虚构记录的来源比较。','附条、查阅格和两次记载分开看。',
 '有独立观察才增加次数。比较同一位置还须核对左右、部位、层次和时点。','缺项不推定。遇到相反描述，留下两条待核。'
])
