import {figure,line,path,text,circle} from './timeAtlasStudyKit.js'

// One comparison at a time. Order is taken from the currently chosen
// route. A separate index keeps every stop available for direct selection.
export function waterPath(nodes,steps,current,verb,key,withNotes,name){
 const gold='#f6cc83',mint='#9fe8de',ink='#486a6d',rose='#e5b0e9'
 const left=Math.max(0,current-1),at=steps[current],aside=at===14
 const a=nodes[steps[left]][0],b=nodes[steps[left+1]]?.[0]
 const n=steps.length,step=i=>n===1?160:34+i*252/(n-1)
 let art=aside?text(160,29,'心阳 · 补充读法',rose,17)+text(160,56,'只作旁注，不添连线',mint,13):
   text(48,43,a,current===left?gold:mint,16)+text(271,43,b,current===left?mint:gold,16)+
   text(160,26,verb||'相联',gold,13)+path('M92 46H226l-8 -6m8 6l-8 6',gold,2,'class="studyTrace"')
 if(!aside)art+=line(step(0),79,step(n-1),79,ink,2)
 steps.forEach((v,i)=>{
   art+=circle(step(i),79,current===i?6:3,current===i?gold:mint)+text(step(i),98,v===7?'向外':nodes[v][0],current===i?gold:mint,12)
 })
 const pins=[]
 nodes.forEach(([title,x,y],id)=>{
   if(id===14&&!withNotes)return
   const here=steps.includes(id)
   if(id===14)art+='<rect x="'+(x-49)+'" y="'+(y-23)+'" width="98" height="46" rx="13" fill="none" stroke="'+rose+'" stroke-dasharray="4 4"/>'
   pins.push([x,y,key,id,id===14?'心 · 补读':title,id===at,92,id===14?rose:here?gold:mint])
 })
 return figure(name,389,art,pins)
}
