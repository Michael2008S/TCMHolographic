import {row,figure,text,compare,body} from './timeAtlasStudyKit.js'
import {gold,blue,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {studio,arrow,ledger,tag} from './timeAtlasSeminarInquiry.js'
import {routeInfo} from './timeAtlasBookWater.js'

import {outlets as route} from './timeAtlasStudyWaterLines.js'
const outlets=['汗','呼气','大便','尿']
const indexOf=(i,c)=>routeInfo({route:route[i],at:0},c).steps
const ids=i=>i===3?'BRM2YRQP':'BRUN6Q69'
const topic=(i,c)=>reading('去旧图看'+outlets[i],29,{route:route[i],at:indexOf(i,c).length-1,outlet:i===1?1:0})
const select=s=>row('左栏去向','left',outlets,s.left,4)+row('右栏去向','right',outlets,s.right,4)
function links(i,c){
 const nodes=indexOf(i,c)
 return nodes.slice(1).map((end,k)=>c.waterEdges.findIndex(([a,b])=>a===nodes[k]&&b===end))
}
function paired(s,c){
 const {left:l,right:r,column:k,edge:e}=s
 const choices=[l,r],branches=choices.map(i=>links(i,c))
 const common=branches[0].filter(x=>branches[1].includes(x))
 const chosen=branches[k].slice().reverse()[e]
 const [a,b,word]=c.waterEdges[chosen]
 const name=i=>c.waterNodes[i][0],same=common.includes(chosen)
 const graphic=choices.map((i,j)=>{
   const x=j?242:78,other=j?blue:gold,items=branches[j]
   return text(x,17,outlets[i]+' · '+items.length+' 段',k===j?mint:other)+indexOf(i,c).map((v,h)=>{
    const y=49+h*46,edge=items[h-1],active=h&&edge===chosen
    const label=v===7?outlets[i]:name(v)
    const color=common.includes(edge)?mint:other
    return (h?arrow(x,y-32,x,y-13,color):'')+text(x,y,label,active?gold:color,15)+
     (active?text(x+53,y,'查',gold,12):'')
   }).join('')
 }).join('')
 const info=choices[k]===choices[1-k]?'两栏相同，换一个出口再比较。':l<2&&r<2?'两种出口名称，底图共用最后一段。':'对齐相同起止的线段，再看在哪一处开始分开。'
 const stage=branches[k].slice().reverse().map(x=>name(c.waterEdges[x][0]))
 const role=c.waterNodes[a][4]
 return {title:outlets[l]+'与'+outlets[r]+' · 共用 '+common.length+' 段',
  controls:select(s)+row('反查一列','column',['左栏','右栏'],k,2)+row('由出口往回查到','edge',stage,e,3),
  scene:Number.isInteger(role)?body(role):role?{lights:[role]}:undefined,
  plot:figure('两列保留原方向，查字标出要比的终点。共有'+common.length+'段',70+46*Math.max(...branches.map(t=>t.length)),graphic)+
   compare('当前一段',name(a)+' → '+name(b),same?'两列共用':'仅此列',word),
  caption:'青绿色箭头为共用段，金色、蓝色各属一列。箭头按旧图，反查时逆着读。',
  bodyText:info+' 当前查到的是'+word+'。'+(l===3||r===3?'从肺另有通向三焦的布散支。此图把膀胱列在肾之后，不能直接把两处接在一起。':''),contrast:'只数底图已有的连接。文字补述单列，不能用来补一段实体管道。',
  bids:ids(l)+' '+ids(r)+' BRLX398B '+c.bookLessons.get('water').rows[10].bids[0],links:l===r?[topic(l,c)]:[topic(l,c),topic(r,c)],
  quiz:['标着“查”的这段在哪一栏？',['仅左','仅右','两栏都有'],same?2:k,'从'+name(a)+'到'+name(b)+'，'+(same?'两栏都能找到。':'另一栏没有相同的起止。')],
  wrong:{2:'经过同一节点还不够，需要连线两端都相同。'}}
}

function extra(s,c){
 const {left:l,right:r,aside:u}=s
 const common=links(l,c).filter(x=>links(r,c).includes(x))
 const names=common.map(i=>c.waterEdges[i][2])
 return {title:'图外补述 · '+(u?'已列':'已收起'),controls:select(s)+row('单独查心阳的说法','aside',['收起','列出'],u,2),
  plot:ledger([['图中共线',names.join('、'),'共 '+names.length+' 段'],[outlets[l],links(l,c).length+' 段','左栏'],[outlets[r],links(r,c).length+' 段','右栏'],
    ['旁说',u?'借日照与地热说温助':'已收起',u?'心阳的解释不入线数':'',!!u]]),
  caption:'只改变说明层。',bids:ids(l)+' '+ids(r)+(u?' BRRVJMTN':''),
  bodyText:'按教学底图复核同一对去向。'+(u?'在这层解释中，心阳有温助之意。它没有在原有两列中占一个节点。':'暂不讨论温助，原有出路仍可比较。'),
  contrast:'隐去旁说不会改变图上的连线，也不表示某种作用消失。',
  quiz:['现在能在材料栏核对哪一组？',['仅水路线段','水路和温助解释','新增心到肺的水路'],u,'线路计数始终只取两列的交集。'],
  links:[reading('核对图外说明',29,{route:7,notes:1,at:0})]}
}

function analogy({image:i,move:m}){
 const label=['天雨','高处之泽'][i]
 return {title:'上源 · '+label,controls:row('换一种取象','image',['天雨','高处之泽'],i,2)+row('试放到哪一层','move',['比喻','水路线'],m,2),
  plot:figure('比喻只接解释栏。实体线留空。',142,
    tag(65,33,label,gold,112)+arrow(126,33,178,33)+tag(246,33,'取象',mint,112)+
    text(160,91,m?'退回比喻栏':'位置合适',gold)+text(160,119,'水路不增线',blue)),
  caption:'只在解释栏中移动。',bids:'BRPYRHVY BRLX398B BR7XVPHJ',
  bodyText:i?'从高处看水的去向，用来帮助理解“上”的取意。':'用雨从天降的形象，说明何以从上面谈行水。',
  contrast:'比喻只抓住一面。讲肺的具体分工，还要回到宣发和肃降。',
  quiz:['这次试放应如何处理？',['留在当前栏','退回比喻栏'],m,'两种取象都不能生成新的实体连线。'],
  links:[reading('转到云雨与分工',98,{tab:2,weather:1})]}
}

export const waterBacktrack=studio(100,{left:0,right:3,column:0,edge:0,aside:1,image:0,move:0},'PBRM2YRQP PBRUN6Q69 PBRRVJMTN PBRLX398B PBRPYRHVY PBR7XVPHJ PBR8T252S PBRC2W9M9 PBRPDGPTL PBRLP9CSL',
 'F11.0 F11.1 F11.2 F11.3 water.21 water.26 water.27 water.28 R24.1',[
 ['反查两路',paired],['旁说',extra],['上源',analogy]
],(s,k,n)=>{
 if((k==='left'&&s.column===0)||(k==='right'&&s.column===1)||k==='column')s.edge=0
 s[k]=n
})
