import {studies,studyPieces,partHint} from './detailAtlas.js'
import {valveNote,valveFrames} from './valveCycle.js'
import {breathingNote} from './studyCycle.js'
import {traditionalText} from './chineseScript.js'

export const activeLanguage=()=>globalThis.document?.documentElement?.lang||'zh-CN'
const capital=text=>text.charAt(0).toUpperCase()+text.slice(1)
const terms=new Map()
const ui={
 '三维网络 ↗':'Network ↗',展开知识:'Open details',上拉查看知识:'Swipe up for details',下拉查看人体:'Swipe down for the model',
 左侧:'Left',右侧:'Right',手骨:'Hand bones',足骨:'Foot bones',
 全身分层:'Full body',精细观察:'Details',手腕:'Wrist',胸廓:'Thorax',心脏:'Heart',心肺:'Lungs',足踝:'Foot',人体解剖:'Anatomy',
 退出精细观察:'Exit details',换到左腕:'Left wrist',换到右腕:'Right wrist',换到左足:'Left foot',换到右足:'Right foot',
 单独观察:'Isolate',回到原位:'In context',上一个部件:'Previous part',下一个部件:'Next part',精细观察快捷操作:'Detail actions',
 上一项:'Prev',下一项:'Next',换侧:'Swap',单独看:'Isolate',回原位:'Context',退出:'Exit',
 定格:'Hold',定格对照:'Hold',切换到瓣膜:'Valves',周期资料:'Cycle source',呼吸资料:'Breathing source','周期资料 ↗':'Cycle source ↗','呼吸资料 ↗':'Breathing source ↗',
 对照气机与呼吸:'Compare Qi and breathing',肌群对照:'Muscle groups',全部参照:'Show all',前臂前群:'Anterior forearm',前臂后群:'Posterior forearm',
 鱼际肌群:'Thenar muscles',小鱼际肌群:'Hypothenar muscles',掌内肌对照:'Palm muscles',分叶对照:'Compare lobes',
 外形:'Shape',气道:'Airway',动脉:'Arteries',静脉:'Veins',吸气末:'End inhale',呼气末:'End exhale',
 充盈:'Filling',射血:'Ejection',等容:'Isovolumic',原形:'Rest',升:'Rising',降:'Falling',出:'Outward',入:'Inward',
 腕骨:'Carpals',前臂骨与动脉:'Forearm bones and arteries',掌骨:'Metacarpals',前臂肌:'Forearm muscles',手内肌:'Intrinsic hand muscles',
 拇指指骨:'Thumb',食指指骨:'Index finger',中指指骨:'Middle finger',无名指指骨:'Ring finger',小指指骨:'Little finger',
 腕周神经:'Nerves at the wrist',关节囊与韧带:'Capsule and ligaments',
 胸骨与锁骨:'Sternum and clavicles',左侧肋骨:'Left ribs',右侧肋骨:'Right ribs',肋软骨与膈肌:'Costal cartilages and diaphragm',胸椎:'Thoracic vertebrae',
 心腔:'Heart chambers',瓣膜:'Valves',心房壁与乳头肌:'Atrial walls and papillary muscles',血管:'Vessels',
 气管与主支气管:'Trachea and main bronchi',气道分支:'Airway branches',动脉分支:'Arterial branches',静脉分支:'Venous branches',周围结构:'Surrounding structures',肺叶外形:'Lobe surfaces',
 跗骨:'Tarsals',跖骨:'Metatarsals',拇趾骨:'Big toe',第二趾骨:'Second toe',第三趾骨:'Third toe',第四趾骨:'Fourth toe',小趾骨:'Little toe',
 足内肌:'Intrinsic foot muscles',足蚓状肌:'Foot lumbricals',骨间足底肌:'Plantar interossei',小腿骨:'Lower leg bones',
 '局部网格经选取、配准和着色，腕部另经裁剪，改编网格沿用':'Selected, aligned and colored. Wrist meshes also trimmed. Adapted meshes under',
 '显示时对每个源三角面平滑细分为 16 面。插值仅用于外观。':'Each source triangle is rendered as 16 triangles for display only.',
 [valveNote]:'Valve motion is illustrative. Angles and timing are preset. Sealing, pressure and blood flow are not simulated. Turn off the heart icon to see the original mesh.',
 [breathingNote]:'In this breathing illustration the chest expands, the diaphragm descends and the lungs expand on inhalation. The motion, highlights and timing do not measure ventilation.',
 '已关闭开合演示。':'Valve motion is off.'
}
for(const [i,[,,tip]] of valveFrames.entries())ui[tip]=['AV valves open, outflow valves closed','AV valves closed, outflow valves open','Both groups closed'][i]
const cardiac=[
 'Right atrial cavity','Right ventricular cavity','Left atrial cavity','Left ventricular cavity',
 'Mitral valve','Tricuspid valve','Aortic valve','Pulmonary valve','Right atrial wall','Left atrial wall',
 'Right ventricular papillary muscles','Left ventricular papillary muscles','Coronary sinus','Cardiac vein branches','Other vessel segments'
]
const lobes=['Right upper lobe','Right middle lobe','Right lower lobe','Left upper lobe','Left lower lobe']
const pulmonary=['Trachea','Right main bronchus','Left main bronchus',
 ...lobes.flatMap(lobe=>['airways','arteries','veins'].map(s=>lobe+' '+s)),
 'Heart','Diaphragm','Right lung outline (estimated)','Left lung outline (estimated)',...lobes]
const grouped={尺侧腕屈肌:'Flexor carpi ulnaris',旋前圆肌:'Pronator teres',拇收肌:'Adductor pollicis',左肋软骨:'Left costal cartilages',右肋软骨:'Right costal cartilages',胸椎间盘:'Thoracic intervertebral discs',
 小趾展肌:'Abductor digiti minimi of foot',小趾短屈肌:'Flexor digiti minimi brevis of foot',小趾对跖肌:'Opponens digiti minimi of foot',
 小指展肌:'Abductor digiti minimi of hand',小指短屈肌:'Flexor digiti minimi brevis of hand',小指对掌肌:'Opponens digiti minimi of hand'}
function englishPart(id,part,i){
 if(id==='cardiac')return cardiac[i]
 if(id==='pulmonary')return pulmonary[i]
 if(grouped[part.label])return grouped[part.label]
 // Normalize only the two atlas side conventions. Prefix left/right
 // after matching the original side-independent glossary entry.
 let term=part.items[0].name.toLowerCase()
 if(studies[id].bilateral)term=term.replace(/ of left (foot|hand)$/,'').replace(/\bleft /,'')
 return capital(term)
}
const hints={
 wrist:'In context, the view is cropped around the wrist. Isolate a part to see its full extent. Only selected nerves and ligaments are included.',
 cage:'Ribs are numbered by body side. Rotate toward the back for the thoracic vertebrae or look from below for the diaphragm.',
 cardiac:'Cavities show the spaces inside the heart. Select a valve and hold one of the three phases to compare.',
 pulmonary:'The whole lung outline is estimated. Lobe surfaces and branches are from different models. Compare by lobe name, not point by point.',
 ankle:'Compare the foot bones, intrinsic muscles and lower leg in context. Isolate a part to see its full extent. Only listed structures are included.'
}
const wristHints=[
 'Follow the median nerve through the carpal tunnel toward the palm.',
 'Find the pisiform on the little finger side and compare it with the ulnar nerve and its palmar branches.',
 'Rotate to the back of the hand and look on the thumb side. Only the superficial branch is shown.',
 'Inspect the capsule and compare it with the radius, scaphoid and lunate.',
 'Turn to the back of the wrist to compare the distal radius and the carpals.',
 'Compare the radius and scaphoid on the thumb side.',
 'Compare the ulna and triquetral on the little finger side.',
 'Turn to the back of the hand to compare the two rows of carpals.',
 'Look from the palm side at the structures radiating around the capitate.',
 'Compare the distal row of carpals and the metacarpal bases from the palm side.',
 'Compare the distal row of carpals and the metacarpal bases from the back of the hand.',
 'The two heads are grouped. Compare with flexor carpi radialis.',
 'Both heads are shown together. Compare with pronator quadratus.',
 'The view moves to the elbow. Compare with the forearm extensors.',
 'Both heads are grouped. Compare the outlines with abductor pollicis brevis.',
 'Look at the muscles between the metacarpals from the back of the hand.',
 'Look from the palm side at the slender muscles heading toward the fingers.',
 'From the palm side, compare this group with the dorsal interossei.'
]
function hintFor(id,p,i){
 if(id==='wrist'&&i>=54)return wristHints[i-54]
 if(p.finger)return p.digit===0?'Compare the two thumb phalanges with the first metacarpal.':'Follow this finger from the proximal to the middle and distal phalanges.'
 if(p.group==='瓣膜'){
   const path=['Left atrium → left ventricle','Right atrium → right ventricle','Left ventricle → aorta','Right ventricle → pulmonary trunk'][i-4]
   return path+'. '+(i<6?'Open during filling and closed during ejection.':'Open during ejection and closed during filling.')+' Illustrative motion.'
 }
 if(p.lobe)return (i<25?'Rotate for a side view of the three right lobes.':'Rotate for a rear view of the lower of the two left lobes.')+' Lobe surfaces and branches are from different models and do not align point by point.'
 if(p.id==='lungs')return 'This estimated outline is based on the airway tree. Select a lobe to view its individual shape.'
 if(id==='ankle'&&p.position)return 'Use the group to compare phalanges of this toe or switch sides.'
 if(id==='ankle'&&p.id==='legs')return 'The ankle view crops the lower leg. Isolate the bone to see its entire shape.'
 return hints[id]
}

export const studyTerms=[]
for(const [id,study] of Object.entries(studies)){
 for(const [i,part] of studyPieces(id).entries()){
   const en=englishPart(id,part,i),hint=partHint(id,part),tip=hintFor(id,part,i)
   terms.set(part.label,en)
   terms.set(hint,tip)
   for(const [side,prefix] of study.bilateral?[['左','Left '],['右','Right ']]:[['','']]){
     const name=side+part.label,english=prefix?prefix+en.toLowerCase():en
     terms.set(name,english)
     studyTerms.push({id,i,side,name,english,hint,tip,group:part.group})
   }
 }
}
for(const [cn,en] of Object.entries(ui))terms.set(cn,en)
export const studyControls=Object.entries(ui)
export function studyText(text,lang=activeLanguage()){
 if(lang==='zh-Hant')return traditionalText(text)
 if(lang!=='en')return text
 if(terms.has(text))return terms.get(text)
 const pieces=text.match(/^(\d+) 个部件 · ([\d,]+) 个源三角面 · 来源$/)
 if(pieces)return 'Source · '+pieces[1]+' part'+(pieces[1]==='1'?'':'s')+' · '+pieces[2]+' triangles'
 const plate=text.match(/^解剖参照\s*·\s*(\d+) 个图层$/)
 if(plate)return 'Anatomical reference · '+plate[1]+' layers'
 const hint=text.match(/^(已隐藏参照结构。|金色为选中部件，点模型切换。)(.+) 位置与标注待复核。$/)
 if(hint&&terms.has(hint[2]))return (hint[1].startsWith('已')?'Other structures hidden. ':'Gold marks your selection. Tap a part to switch. ')+terms.get(hint[2])+' Locations and labels pending review.'
 const tissue=text.match(/^(.+) · 切换资料$/)
 if(tissue&&terms.has(tissue[1]))return terms.get(tissue[1])+' · Compare sources'
 const group=text.match(/^只看(.+) · (\d+) 项。上、下一项在组内切换。点“全部参照”返回原位。$/)
 if(group)return terms.get(group[1])+' · '+group[2]+' items. Use Prev and Next within this group. Select Show all to return.'
 const source=text.match(/^(分支对照编号|肺叶归属) · (FMA\d+)/)
 if(source)return (source[1]==='分支对照编号'?'Branch lookup only · ':'Lobe · PART-OF 4.0 · ')+source[2]
 return text
}
