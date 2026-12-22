import {catalog} from './structures.js'
import {channels} from './routes.js'
import {studyText} from './studyLanguages.js'
import {traditionalText} from './chineseScript.js'

// English index labels are scoped to stable atlas IDs. English point
// results keep the published Chinese name next to the catalogue code.
export const structureNames={
 lungs:'Lung outline',airway:'Airway',vessels:'Pulmonary vessels',heart:'Heart',liver:'Liver',gall:'Gallbladder',
 digestive:'Esophagus and stomach',spleen:'Spleen',pancreas:'Pancreas',small:'Small intestine',colon:'Large intestine',
 kidneys:'Kidneys',bladder:'Bladder',brain:'Brain',nerves:'Selected cranial nerves',diaphragm:'Diaphragm',
 torso:'Neck, chest and abdominal muscles',upper:'Shoulder and arm muscles',lower:'Hip and leg muscles',ribs:'Rib cage',
 spine:'Cervical and thoracic spine',pelvis:'Lumbosacral and girdle bones',arms:'Upper limb bones',legs:'Lower limb bones',
 skull:'Skull',jaw:'Mandible',eyes:'Sclera',iris:'Iris',ocular:'Extraocular muscles',orbital:'Orbital nerves',
 hands:'Hand bones',feet:'Foot bones',palm:'Intrinsic hand muscles',sole:'Intrinsic foot muscles',forearm:'Forearm muscles',
 calf:'Lower leg muscles',arteries:'Major arteries',veins:'Major veins',armFlow:'Upper limb arteries',legFlow:'Femoral arteries'
}
export const channelNames={
 LU:'Lung',LI:'Large intestine',ST:'Stomach',SP:'Spleen',HT:'Heart',SI:'Small intestine',BL:'Bladder',KI:'Kidney',
 PC:'Pericardium',TE:'Triple energizer',GB:'Gallbladder',LR:'Liver',CV:'Conception vessel',GV:'Governing vessel'
}
export const channelName=(id,lang)=>lang==='en'?channelNames[id]+(channels[id].midline?'':' channel'):lang==='zh-Hant'?traditionalText(channels[id].name):channels[id].name
export const regionNames={face:'Head and face',chest:'Chest',abdomen:'Abdomen',hand:'Hand',foot:'Foot'}
export const searchNames={
 全部:'All',人体:'Anatomy',经脉:'Channels',穴位:'Points',漫游:'Tours',方药:'Formulas & herbs',知识:'Topics',
 '离线可用 · 搜索词不保存':'Offline · Searches are never saved','↑ ↓ 选择　回车打开':'↑ ↓ Select · Enter to open',
 搜索图谱:'Search the atlas',关闭:'Close',关闭搜索:'Close search',清空搜索:'Clear search',筛选内容:'Filter',搜索结果:'Results',
 '部位、编号或两项，如 LU7 LU8':'Part or pair, e.g. LU7 LU8',
 '请核对两个不同的名称和位置。':'Check two distinct names and their sides.',
 '没有这个部件与阶段的组合，请核对名称和阶段。':'Check the requested part and phase. This combination is unavailable.',
 '没有可展示的关系路径。':'No path is available.',可以从这里开始:'Try these first',
 '这里只查科普内容，不提供诊断、取穴或用药建议。':'Educational content only. No diagnosis or advice on points or medication.',
 '本类未找到，试试切回「全部」。':'No match in this section. Try All.',
 '未找到。试试“心跳”“手腕”或“LU7”。':'No match. Try “heart”, “wrist” or “LU7”.',
 内脏:'Organs',神经:'Nerves',肌肉:'Muscles',骨骼:'Skeleton',呼吸:'Breathing',头面:'Head and face',眼眶:'Orbit',手部:'Hand',足部:'Foot',血管:'Vessels',腹部:'Abdomen'
}
export const searchText=(s,lang)=>lang==='zh-Hant'?traditionalText(s):lang==='en'&&Object.hasOwn(searchNames,s)?searchNames[s]:s
const sideName={R:'Right',L:'Left',M:'Midline'}
export function resultLabel(row,lang){
 const {title,detail,kind,key,side,limb,route,group}=row
 if(row.culture||kind==='field'){
   if(lang==='en')return [row.english,row.enDetail]
   if(lang==='zh-Hant')return [kind==='reading'?title:traditionalText(title),traditionalText(detail)]
 }
 if(lang==='zh-Hant'&&['network','frame','fork','study','tissue','organ','region','point','route','system'].includes(kind))return [traditionalText(title),traditionalText(detail)]
 if(lang!=='en')return [title,detail]
 const place=limb?sideName[side]+' · ':''
 if(kind==='network')return [row.english,'Graph · '+row.via.length+(row.via.length===1?' link':' links')+(row.course?' · Lesson and card':' · View sources '+row.via.join(', '))]
 if(kind==='frame')return [row.english,row.lesson?'Choose for a '+row.total+' s lesson':'Motion phase · opens paused']
 if(kind==='fork')return ['Two paths', (side?sideName[side]+' · ':'')+'Lung channel and branch · hand bones']
 if(kind==='tissue')return [row.english,'Show in context · '+detail.split(' · ')[1]]
 if(kind==='study')return [row.english,row.still?'Original hold · Compare views and sources':'Details · '+studyText(group,lang)]
 if(kind==='organ')return [structureNames[key],place+'Anatomical reference']
 if(kind==='region')return [regionNames[key]||searchText(title,lang),place+'Explore this region']
 if(kind==='system')return [searchText(title,lang),'Anatomical layers']
 if(kind==='point')return [key+' · '+title,sideName[side]+' · '+channelName(route,lang)]
 if(kind==='route'&&channels[key])return [channelName(key,lang),key+' · '+channels[key].points.length+' markers']
 return [title,detail]
}
export const namePairs=[
 ...catalog.map(([id,name])=>[name,structureNames[id]]),
 ...Object.keys(channels).map(id=>[channels[id].name,channelName(id,'en')]),
 ...Object.entries(searchNames)
]
