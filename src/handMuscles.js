// Supplementary BodyParts3D IS-A entries. An archive set is one selectable
// item. Never infer an individual muscle ID by splitting a connected mesh.
const entries=[
 ['flexor carpi ulnaris','尺侧腕屈肌','肱骨头和尺骨头在此合并显示。可在同一条前臂上与桡侧腕屈肌对照。'],
 ['pronator teres','旋前圆肌','肱骨头和尺骨头在此合并显示。沿前臂向近端观察，与旋前方肌对照。'],
 ['anconeus','肘肌','窗口移到肘后外侧。可切换到前臂伸肌，对照它们沿前臂分布的位置。'],
 ['adductor pollicis','拇收肌','斜头和横头合并显示。先看两部分轮廓，再与拇短展肌对照。'],
 ['set of dorsal interossei','骨间背侧肌组','转向手背，观察掌骨之间的肌群。'],
 ['set of lumbricals','蚓状肌组','从掌侧观察通往手指方向的细长肌肉。'],
 ['set of palmar interossei','骨间掌侧肌组','从掌侧与骨间背侧肌组对照。']
]
const sources=[
 {type:'解剖资料',label:'Kenhub · 肘与前臂肌肉',url:'https://www.kenhub.com/en/library/anatomy/elbow-and-forearm'},
 {type:'解剖资料',label:'NCBI Bookshelf · 手部肌肉',url:'https://www.ncbi.nlm.nih.gov/books/NBK537229/'}
]
// Teaching groups, not a complete anatomical taxonomy. The deep thumb
// adductor is kept separate from the three thenar muscles in this view.
export const muscleFamilies=[
 ['前臂前群',[17,18,19,65,66,20,21,22],'转到掌侧，沿前臂观察屈肌和旋前肌。','前臂前侧肌群','前臂屈肌群'],
 ['前臂后群',[32,23,24,26,27,25,67,33,31,29,30,28],'转向背侧，比较伸肌、旋后肌和肱桡肌的走向。','前臂后侧肌群'],
 ['鱼际肌群',[34,35,36],'在拇指根部比较拇短展肌、拇短屈肌与拇对掌肌。','鱼际肌','大鱼际肌群','大鱼际肌'],
 ['小鱼际肌群',[37,38,39],'在小指根部观察小指展肌、小指短屈肌与小指对掌肌。','小鱼际肌'],
 ['掌内肌对照',[68,69,70,71],'依次看拇收肌、两组骨间肌和蚓状肌。此处按观察位置并列。','掌内肌群']
]
export function classifyMuscles(list){
 for(const [i,[name,positions,hint]] of muscleFamilies.entries())for(const n of positions){
   const p=list[n]
   if(!p||p.group!==(i<2?'前臂肌':'手内肌')||p.family)throw Error('肌群编号重复或错位 '+n)
   p.family=name
   p.source=sources[+(i>=2)]
   p.hint=p.hint||hint
 }
}
export const familyColor=i=>['#79cacf','#f19a90','#9aadf1'][i%3]
export const familyMembers=piece=>muscleFamilies.find(([name])=>name===piece.family)?.[1]
export function stepPart(plate,delta){
 const {focus,pieces,family}=plate
 if(!family)return (focus+pieces.length+delta)%pieces.length
 const group=familyMembers(pieces[focus])
 return group[(group.indexOf(focus)+group.length+delta)%group.length]
}
export function muscleMenu(plate){
 const {pieces,focus,family}=plate,p=pieces[focus]
 const buttons=muscleFamilies.map(([name,positions])=>{
   const active=family&&p.family===name
   return '<button class="tissue" data-muscles="'+(p.family===name?focus:positions[0])+'" aria-pressed="'+!!active+'">'+name+'</button>'
 })
 buttons.push('<button class="tissue" data-muscles="all" aria-pressed="'+(!family&&plate.solo<0)+'">全部参照</button>')
 const detail=family?'<p class="note">只看'+p.family+' · '+familyMembers(p).length+' 项。上、下一项在组内切换。点“全部参照”返回原位。</p>':''
 return '<div class="muscleMenu"><h4>肌群对照</h4><div class="tissues" role="group" aria-label="肌群对照">'+buttons.join('')+'</div>'+detail+'</div>'
}
export function appendMuscles(list,add,prefix){
 for(const [i,[name,label,hint]] of entries.entries()){
   add('handMuscles',i<3?'前臂肌':'手内肌',label,p=>{
     const n=p.name.toLowerCase()
     return n.includes(prefix+' ')&&(n.endsWith(' '+name)||n.startsWith(name+' of '))
   },i<3?'#e88c77':'#e2a679')
   Object.assign(list.at(-1),{hint:hint+(i>=4?' 来源按组提供，不能单独选取组内一条肌肉。':''),source:sources[+(i>=3)]})
 }
}
