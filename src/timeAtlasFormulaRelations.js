import {figure,text,line,circle,path} from './timeAtlasStudyKit.js'

// Each choice is a relationship, not a step in a recipe. The rail lets
// both volumes and the extended workshop share the same selection index.
export function formulaRelations(name,items,key,selected){
 const mint='#a6ded4',gold='#f8cb8b',dim='#446765'
 const y=i=>60+58*i, pins=[]
 let art=text(94,18,'选一个对象',mint,13)+text(252,18,'在本题中读作',mint,13)
 for(const [i,[who,what]] of items.entries()){
   const here=i===selected,tone=here?gold:mint,a=y(i)
   const link=what.split(' · ').at(-1)
   const marker=link.length>7?'另见说明':link
   const dir=/(上升|上行|向上|取升|升)$/.test(marker)?-1:/(下降|下行|向下|取降|降)$/.test(marker)?1:0
   art+=text(14,a,i+1,here?gold:mint,13)+line(171,a,201,a,here?gold:dim,here?2.4:1.3)+
     circle(204,a,3,here?gold:dim,here?gold:dim)+text(258,a,marker,tone,marker.length>5?12:14)
   if(dir)art+=path('M291 '+(a-dir*10)+'v'+dir*20+'l-5 '+(-dir*6)+'m5 '+dir*6+'l5 '+(-dir*6),tone,1.6)
   pins.push([96,a,key,i,who,here,143,gold])
 }
 return figure(name+' · 点选后读本行的关系',y(items.length-1)+33,art,pins)
}
