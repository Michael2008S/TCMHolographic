import {figure,line} from './timeAtlasStudyKit.js'
import {maps} from './timeAtlasBookFigurePractice.js'
import {arrow,ledger,on,sources} from './timeAtlasSeminarInquiry.js'
import {gold,ink,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

export const mapLabels=maps.map((_,i)=>'习图'+'一二三四五六七八'[i])
const forms=['本稿','同名改稿','新稿另附','旁例混入']
const descriptions=['本图的分组记录','同名，另稿改了分组','分组改过，另有说明','所取记录属于另一例']
const explanations=[
 '借升降两面谈通达。','用日光散暗来谈命名。','借重物下落来谈方向。','取白色意象来谈方名。',
 '从方位取象解释用名。','借中间一组说明两侧活动。','解释还谈到按五行配属的读法。','用中间一组的分工来读各支。'
]
const moments=['只问归属','日期均缺','同次记','说明晚记']
const sourcesByMap=['PBRLM3ER8','PBRANC6LA','PBR3RSXMJ','PBRU9WBE2','PBRMHW9ZA','PBR7H88UY','PBRSJMTLL','PBRDH3FQP']
const extraNotes=['PBRY32UW7','PBR74WGLA',['PBR3VJDVW','BR3RSXMJ'],'PBR8XN2PU','PBRUAAC7M']
const related=['收起','另例甲','另例乙']
const beside=['','苇茎汤另取形、节和颜色，分别核对。引说与评价分读。','寿胎丸的一种讲法用依附作比。另有评价，仍与这条比方分列。']

// Markers keep the existing grouped layout. A change in explanation
// cannot add, move or reverse a wire.
export function selectedMap(i,j,focus=-1){
 const {pins,wires}=maps[i],key=pins[j][2]
 const art=wires.map(([x,y,a,b,f,t,d],n)=>{
   const hit=focus<0?j===f||j===t:focus===n,tone=hit?gold:ink
   return d?arrow(x,y,a,b,tone):line(x,y,a,b,tone,hit?2.8:1.8)
 }).join('')
 const opts=pins.map(([x,y,v],n)=>[x,y,'spot',n,v,n===j,81,gold])
 return figure(mapLabels[i]+'，当前'+key+'。'+maps[i].view,200,art,opts)
}
function at(i,j){
 const pins=maps[i].pins
 const item=n=>[pins[n][3],j===n?'按本稿的图读。'+maps[i].view:'这个位置是'+pins[n][2]+'。']
 return question('spot'+i+j,'固定本稿，上图所选是哪一处？',i+j,item(j),item((j+1)%pins.length),item((j+2)%pins.length))
}
function attribute(i,v,m,k,j){
 const named=on(m,0),record=on(m,1),note=on(m,2)
 if(k){
   const ready=record&&note
   const text=!ready?'缺比较项':k===1?'先后待核':k===2?'同次登记':'说明在后'
   const why=!ready?'材料和解释签需要同时在场。':k===1?'没有给出登记时点。':k===2?'同次只是时间关系，不能反推出原意。':'只说明这份文字登记较晚，未说明它起于何时。'
   return question('time'+i+v+Number(record)+Number(note)+k,'只比较两张签的登记时点，能确认什么？',v+k,
     [text,why],[k===2?'说明在后':'同次登记','要有明确的时间对应。'],['可定首创','登记时间不能确定最初的提出者。'])
 }
 const answer=!note?'没有附说':!record?'缺本稿记录':['本稿旁说','不能照搬','限本格新注','另例另放'][v]
 const why=!note?'附加解释已撤下，图上仍保留位置。':!record?'先补所问一稿的分组记录。':
   ['可保留本图的旁注身份，不能把解释视为图上可见的事实。','即便名称相同，也要核对分组与解释能否对应。','新稿对本格另给一张，其余位置需要另查。','旁例的说明应回到原来的对象。'][v]
 return question('bind'+i+v+Number(record)+Number(note)+(v===2&&record&&note?j:''),'有无证据把下栏说明归给本次所问的一稿？',i+v,
   [answer,why],[v===1?'照搬整稿':'来自名称',named?'用名不交代该稿具体内容。':'即使补上名称，也还要查内容。'],
   ['即为原意','题中旁说和最初立意是两种问题。'])
}
function slips(s,c){
 const {chart:i,spot:j,edition:v,mask:m,neighbor:n,clock:k}=s
 const comment=v===2?'改稿另注「'+maps[i].pins[j][2]+'」一格，余格未写':v===3?'相邻题另外举例，未指本图':explanations[i]
 const stamp=k>=2?'甲日':k?'未记日期':''
 return ledger([['用名',on(m,0)?c.layouts[i][0]:'未给名称',v===1?'题设两稿共用一名':'独立名称签',on(m,0)],
   ['材料',on(m,1)?descriptions[v]:'没有附材料',on(m,1)?stamp:'',on(m,1)],
   ['旁说',on(m,2)?comment:'已撤去',on(m,2)?k===3?'乙日，晚于甲日':stamp:'',on(m,2)],
   n&&['另读',beside[n],'只作另一题，不填本格']])
}
function problem(s,c){
 const {chart:i,spot:j,mask:m,edition:v,clock:k,neighbor:n}=s
 const pin=maps[i].pins[j][2]
 return {focus:mapLabels[i]+' · '+pin+' · '+forms[v],subject:'格位固定，另查说明所指',
   controls:options(s,['chart','定位原有八图',mapLabels,4],['edition','下方所问',forms,2],
     ['clock','另一问 · 课堂登记',moments,2],['neighbor','另开相邻例',related])+sources('本稿签可以分别撤下',m,['用名','材料','旁说']),
   diagram:()=>selectedMap(i,j)+slips(s,c),
   questions:[at(i,j),attribute(i,v,m,k,j)],
   before:'上图保留原来的位置作参照。下方的稿次变化和日期都是模拟条件，不能据以还原沿革。',
   instruction:'点图上任一格。撤掉名称，看哪些解释仍能归位。换稿后再问所属，或只看两签的登记时间。',
   after:'先确定题签说的是哪一稿、哪一种分工，再核附说。解释记得晚不说明它何时出现。相邻例不能代作依据。',
   sources:['PBRSSXUG9',sourcesByMap[i],...(on(m,2)&&v<2&&i<5?[extraNotes[i]]:[]),
     ...(n===1?['PBR57K8YU','PBRU85QZE']:n===2?['PBRDE53B2','PBRLPAX39']:[])],
   witnesses:['R32.0 先读记录',...(k?['R32.1 设想与时点']:[]),...(!on(m,0)?['R32.2 未给名称']:[]),
     ...(v?['R32.3 适用边界']:[]),...(!i?['R23.1 上下取象']:[])],
   links:[reading('查本稿图内一格',150,{chart:i,spot:j,reveal:Number(on(m,2))}),
     reading('回旁注层',174,{chart:i,spot:j,layer:1,notes:Number(on(m,2))}),
     reading('另一组稿名与后说',172,{variant:Number(v===1||v===2),mask:m,extra:m,slip:2})],
   quiz:['另一张图的附说看上去很像，能当作此格原意吗？',['另查本格依据','两图并为一稿','同名即可'],0,'有共同特点不能替代对应材料。']
 }
}
export const formulaEditions=caseLesson(214,{chart:0,spot:0,mask:7,edition:0,neighbor:0,clock:0},problem,
 s=>({chart:(s.chart+1)%8,spot:0,edition:(s.edition+1)%4}),'药方比较',[
 '原有习图表示课堂分组，另稿和登记次序为练习假设。','名称、材料说明、解释和时间分别取证。','另稿有独立对应才保留有关说明，原稿位置独立查读。','缺时间不设先后，邻例只作对比，不重构方药。'
],(s,k,n)=>k==='chart'?{chart:n,spot:0}:undefined)
