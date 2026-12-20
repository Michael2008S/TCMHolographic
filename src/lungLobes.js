// The FMA code here is a cross-reference to the BodyParts3D branch
// collection. It never replaces the surface mesh's own Z-Anatomy ID.
export const lobes=[
 ['FMA7333','右上叶','Superior lobe of right lung','#53c5bc'],
 ['FMA7383','右中叶','Middle lobe of right lung','#ed9574'],
 ['FMA7337','右下叶','Inferior lobe of right lung','#84a9de'],
 ['FMA7370','左上叶','Superior lobe of left lung','#53c5bc'],
 ['FMA7371','左下叶','Inferior lobe of left lung','#84a9de']
]
export const lungSource={type:'解剖资料',label:'NCBI Bookshelf · 肺的分叶与支气管',url:'https://www.ncbi.nlm.nih.gov/books/NBK470197/'}
export const lungLimit='肺叶外形与分支取自不同模型，按同名肺叶切换对照，不能逐点对应。'
export function appendLobes(list,add){
 for(const [code,name,match,color] of lobes){
   const label=name[0]+'肺'+name.slice(1)
   add('lungLobes','肺叶外形',label,p=>p.name===match,color)
   const text=name[0]==='右'?'右肺分上、中、下三叶，可转到侧面看叶间分界。':'左肺分上、下两叶，可转到背面看下叶。'
   Object.assign(list.at(-1),{lobe:code,source:lungSource,hint:text+lungLimit})
 }
}
// No mixing of outlines and lobe surfaces, and no inferred vessel position
// on a different model. Enforce the same visibility for spatial queries.
export function sameLungView(active,piece){
 return (active.id==='lungLobes')===(piece.id==='lungLobes')
}
export function lobeViews(pieces,part){
 const code=part.lobe||part.parent
 if(!code)return []
 return [pieces.findIndex(p=>p.lobe===code),...pieces.map((p,i)=>p.parent===code?i:-1).filter(i=>i>=0)]
}
export function lobeMenu(plate){
 const {pieces,focus}=plate,part=pieces[focus]
 const group=lobeViews(pieces,part)
 const button=(i,label)=>'<button class="tissue" data-lobe="'+i+'" aria-pressed="'+(i===focus)+'">'+label+'</button>'
 const names=['外形','气道','动脉','静脉']
 const selected=group.length?'<h4>'+pieces[group[0]].label+' · 切换资料</h4><div class="tissues lobeViews">'+group.map((i,j)=>button(i,names[j])).join('')+'</div>':''
 return '<div class="muscleMenu"><h4>分叶对照</h4><div class="tissues">'+pieces.map((p,i)=>p.lobe?button(i,p.label):'').join('')+'</div>'+selected+'</div>'
}
