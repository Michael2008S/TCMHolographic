// These meshes are a separate adaptation under CC BY-SA 4.0. Cross-model
// registration and trimming are documented in docs/supplementary-models.md.
export const zaUrl='https://github.com/LluisV/Z-Anatomy/tree/PC-Version'
export const zaLicense='https://creativecommons.org/licenses/by-sa/4.0/'
export const zaLabel='Z-Anatomy · Lluís Vinent Juanico · 选取与配准（腕部另裁剪） · CC BY-SA 4.0'
export const zaNotice='<a href="'+zaUrl+'" target="_blank" rel="noreferrer">Z-Anatomy · Lluís Vinent Juanico</a> 局部网格经选取、配准和着色，腕部另经裁剪，改编网格沿用 <a href="'+zaLicense+'" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>。'
export const zaStudy=study=>study==='wrist'
export const zaPart=p=>p.id==='wristExtra'||p.id==='lungLobes'
export const zaRef={type:'局部网格',label:zaLabel,url:zaUrl}
export const usesZa=copy=>copy.refs?.some(r=>r.url===zaUrl)
export const zaTerms={type:'改编许可',label:'署名、相同方式共享 4.0 · 仅适用于改编网格',url:zaLicense}

const reference=(label,code)=>({type:'解剖资料',label:'NCBI Bookshelf · '+label,url:'https://www.ncbi.nlm.nih.gov/books/NBK'+code+'/'})
const jointRef=reference('腕关节',534779)
export const wristNerves=[
 ['median nerve','正中神经','观察正中神经经过腕管、进入手掌的方向。',reference('正中神经',448084)],
 ['ulnar nerve','尺神经','在小指一侧找豌豆骨，对照尺神经及其掌侧分支。',reference('前臂神经',554514)],
 ['superficial branch of radial nerve','桡神经浅支','转向手背，沿拇指一侧观察桡神经浅支。这里只显示浅支。',reference('桡神经',534840)]
]
export const wristJoints=[
 ['articular capsule of radiocarpal joint','桡腕关节囊','看关节囊包绕的区域，再切换到桡骨、手舟骨和月骨。'],
 ['dorsal radiocarpal ligament','桡腕背侧韧带','转向腕背，对照桡骨远端与腕骨的相对位置。'],
 ['radial collateral ligament of wrist joint','腕桡侧副韧带','在拇指一侧对照桡骨和手舟骨。'],
 ['ulnar collateral ligament of wrist joint','腕尺侧副韧带','在小指一侧对照尺骨和三角骨。'],
 ['dorsal intercarpal ligaments','腕骨间背侧韧带','转到手背，从近排到远排观察腕骨间的连接。'],
 ['radiate carpal ligament','腕骨辐射韧带','从掌侧对照头状骨周围的放射状结构。'],
 ['palmar carpometacarpal ligaments','腕掌掌侧韧带','从掌侧对照远排腕骨与掌骨底。'],
 ['dorsal carpometacarpal ligaments','腕掌背侧韧带','从背侧对照远排腕骨与掌骨底。']
].map(row=>[...row,jointRef])

export function appendWrist(list,add,prefix){
 for(const [nerve,rows] of [[true,wristNerves],[false,wristJoints]]){
   for(const [name,label,hint,source] of rows){
     add('wristExtra',nerve?'腕周神经':'关节囊与韧带',label,p=>{
       const n=p.name.toLowerCase()
       return nerve?n.startsWith(prefix+' ')&&n.endsWith(' '+name):n===prefix+' '+name
     },nerve?'#efe895':'#82cdbf')
     Object.assign(list.at(-1),{hint:hint+(nerve?' 仅取腕周局部，截断处不代表神经末梢。':' 仅展示选取的关节结构。'),source})
   }
 }
}
