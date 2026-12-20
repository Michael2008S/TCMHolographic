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
export function appendMuscles(list,add,prefix){
 for(const [i,[name,label,hint]] of entries.entries()){
   add('handMuscles',i<3?'前臂肌':'手内肌',label,p=>{
     const n=p.name.toLowerCase()
     return n.includes(prefix+' ')&&(n.endsWith(' '+name)||n.startsWith(name+' of '))
   },i<3?'#e88c77':'#e2a679')
   Object.assign(list.at(-1),{hint:hint+(i>=4?' 来源按组提供，不能单独选取组内一条肌肉。':''),source:sources[+(i>=3)]})
 }
}
