// Read pinned Z-Anatomy FBX geometry only. Never load external textures,
// scripts or scene assets. This converter is not part of the web app.
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
const [folder,region]=process.argv.slice(2)
const hashes={
 SkeletalSystem:'294a649765cd060a62a4095da52b9c8ef2d97769aa447e196448aa5f7d596dea',
 NervousSystem:'3ea1aad64956cad27348a27b8fb50494b7cc307c6bc77bee0810ec2a67dff2b1',
 VisceralSystem:'22b301c93327929c9a14ee582d1848b550a950376e221a6d1078c7256bb83d0e',
 Joints:'f4ba7a910cdaef99e31530f368628780d9f06b5d77853f8b721f47f67137e823'
}
const bones=['Scaphoid','Lunate','Triquetrum','Pisiform','Trapezium','Trapezoid','Capitate','Hamate'].map(s=>s+' bone')
const metacarpals=['First','Second','Third','Fourth','Fifth'].map(s=>s+' metacarpal bone')
const nerves=['Median nerve','Palmar branch of median nerve','Common palmar digital branches of median nerve',
 'Ulnar nerve','Superficial branch of ulnar nerve','Deep branch of ulnar nerve','Dorsal branch of ulnar nerve',
 'Palmar branch of ulnar nerve','Common palmar digital branches of ulnar nerve','Superficial branch of radial nerve']
const joints=['Articular capsule of radiocarpal joint','Dorsal radiocarpal ligament','Radial collateral ligament of wrist joint',
 'Ulnar collateral ligament of wrist joint','Dorsal intercarpal ligaments','Radiate carpal ligament',
 'Palmar carpometacarpal ligaments','Dorsal carpometacarpal ligaments']
const both=names=>['l','r'].flatMap(s=>names.map(n=>n+'.'+s))
const lobes=['Superior lobe of right lung','Middle lobe of right lung','Inferior lobe of right lung',
 'Superior lobe of left lung','Inferior lobe of left lung']
const segments=['Apical BI','Posterior BII','Anterior BIII','Lateral BIV','Medial BV','Superior BVI','Medial-basal BVII','Anterior-basal BVIII','Lateral-basal BIX','Posterior-basal BX',
 'Anterior BIII','Superior-lingular BIV','Inferior-lingular BV','Superior BVI','Lateral-basal BIX'].map((word,i)=>{
   const [name,number]=word.split(' ')
   return name.replace('-',' ')+' segmental bronchus of '+(i<10?'right':'left')+' lung ('+number+')'
 })
const selections={lobes:{VisceralSystem:[...lobes,'Trachea',...segments]},wrist:{SkeletalSystem:both([...bones,...metacarpals,'Radius','Ulna']),NervousSystem:both(nerves),Joints:both(joints)}}
if(!Object.hasOwn(selections,region))throw Error('请选择有来源记录的局部')
function extract(key,names){
 const bytes=readFileSync(join(folder,key+'100.fbx'))
 if(createHash('sha256').update(bytes).digest('hex')!==hashes[key])throw Error('FBX 摘要不一致 '+key)
 const root=new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
 root.updateMatrixWorld(true)
 const mesh=new Map()
 root.traverse(o=>{
   const name=o.userData.originalName
   if(!o.isMesh||!names.includes(name))return
   const geo=o.geometry.clone().applyMatrix4(o.matrixWorld)
   const data=(geo.index?geo.toNonIndexed():geo).attributes.position.array
   if(mesh.has(name)||!data.length||data.length%9||!data.every(Number.isFinite))throw Error(name)
   mesh.set(name,{source:'ZA-'+o.ID,name,points:Array.from(data)})
 })
 return names.map(name=>{
   if(!mesh.has(name))throw Error('缺少来源结构 '+name)
   return mesh.get(name)
 })
}
const groups={}
for(const [key,names] of Object.entries(selections[region]))groups[key]=extract(key,names)
process.stdout.write(JSON.stringify(groups))
