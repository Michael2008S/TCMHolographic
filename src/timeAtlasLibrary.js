// Only the catalogue is needed before the first request. A bare topic maps
// to a local lesson. A sentence containing the topic is never a command.
export const shelves=[
 {version:25,name:'两册联读',words:{'原位返回':{},'同题联读':{},'图50对读':{tab:2},'两册图50':{tab:2}},from:[19,20,15,24],teachers:{water:{tab:2,volume:1},R24:{tab:2,volume:1},R26:{channel:0,shu:1,side:0,layer:1}}},
 {version:26,name:'取象与九种藏象线索',words:{'九种取象':{},'取象比类':{},'肺的三种配法':{tab:1},'木与肝':{tab:2},'取象的边界':{tab:3},'藏象的九种线索':{}},from:[13,20],teachers:{methods:{},R09:{tab:2},R19:{tab:1},R20:{clue:5},R32:{tab:3},R33:{tab:3,limit:1}}},
]
export const shelfNames=['联读','变化','辨析']
export function topicBook(word){
 for(const {version,name,words} of shelves){
   if(name===word)return {mode:7,version,selection:{}}
   if(Object.hasOwn(words,word))return {mode:7,version,selection:words[word]}
 }
}
export function bookSeminars(id){
 return shelves.filter(s=>Object.hasOwn(s.teachers,id)).map(s=>({mode:7,name:s.name,version:s.version,selection:s.teachers[id]}))
}
export function goDeeper(version,s){
 const options=[]
 for(const item of shelves){
   if(!item.from.includes(version))continue
   let selection={},label=item.name
   if(item.version===25){
     if(version===19){
       if(s.tab===3)continue
       selection={channel:s.channel,shu:s.shu,side:s.side,tab:0}
       label=s.tab===2?'换到本经五输对读':'带着此穴换一层'
     }
     if(version===20){selection={tab:1,organ:s.organ,inner:s.inner};label='查本脏取象的依据'}
     if(version===15){selection={tab:2,volume:1};label='第二册图 50 · 核对图文'}
     if(version===24){selection={tab:2,volume:0};label='换例 · 第一册图 50'}
   }
   if(item.version===26){
     if(s.organ===3){selection={tab:1,basis:version===20&&s.inner===1?2:1};label='肺的配属从何而来'}
     else if(s.organ===0){selection={tab:2};label='从肝回到木的取象'}
     else label='另看九种取象线索'
   }
   options.push({version:item.version,selection,label})
 }
 return options
}
