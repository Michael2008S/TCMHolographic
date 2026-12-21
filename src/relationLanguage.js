import {sideAt} from './graphSide.js'
import {nodes,edges,sources} from './graph.js'
import {channelNames,channelName} from './atlasNames.js'
import {traditionalText} from './chineseScript.js'
import {pointLessons} from './pointLessons.js'
import {channelLessons} from './channelLessons.js'
import {relationShots} from './relationShots.js'

export const readingLanguages=[['zh-CN','简体中文'],['zh-Hant','繁體中文'],['en','English']]
export const say=(lang,cn,en)=>lang==='en'?en:lang==='zh-Hant'?traditionalText(cn):cn
const regions={thumb:'Thumb tip',index:'Index fingertip',wrist:'Back of the wrist'}
const wrist={
 R03:['主线止于','Main path ends at','金色主线走向拇指端。','The gold main path leads to the thumb tip.'],
 R04:['支脉分出于','Branch starts at','青色支脉从腕后分出。','The teal branch starts at the wrist.'],
 R05:['支脉到达','Branch reaches','沿青色支脉看向食指端。','Follow the teal branch toward the tip of the index finger.']
}
const verbs={归属:'Listed under',属:'Traditional link',表里:'Interior–exterior pair',相生:'Generation',相克:'Restraint'}
const entries=new Map(edges.map(edge=>[edge.id,edge]))
export function nodeText(id,lang){
 const node=nodes.get(id)
 if(!node)return ''
 if(node.type==='经穴')return say(lang,node.name+' '+id,id)
 if(lang!=='en')return say(lang,node.name)
 if(node.type==='经脉')return channelName(id,'en')
 return regions[id]||channelNames[node.action?.[1]]||''
}

export function endpointText(path,id,side,lang){
 const name=nodeText(id,lang)
 if(!path.pair&&!(path.kind==='bridge'&&['经穴','经脉'].includes(nodes.get(id)?.type)))return name
 const place=sideAt({id:path.kind==='bridge'?path.member?.point||path.owner.from:path.from,side},id)
 const label={L:['左侧','Left'],R:['右侧','Right'],M:['正中','Midline']}[place]
 return say(lang,...label)+' · '+name
}
export function pathReading(path,edge,side,lang){
 const row=edgeReading(edge,lang)
 if(!row||!path.pair&&path.kind!=='bridge')return row
 if(path.kind==='bridge')return {...row,a:endpointText(path,edge.from,side,lang),b:endpointText(path,edge.to,side,lang)}
 return {...row,a:endpointText(path,edge.from,side,lang)}
}
export const adjacentNote=lang=>say(lang,'两点在同一经脉的目录中相邻。序号不表示空间距离，两条箭头分别指向所属经脉。','Consecutive catalogue entries on one channel. The numbers do not measure distance. Each arrow points to the channel.')
export function comparisonNote(path,lang){
 if(path.kind==='bridge')return say(lang,'沿目录和传统配属逐条对读。起点与终点没有直接连线。人体仅作位置参照，不能推断疗效。','Follow the catalogue and traditional pairings one link at a time. The endpoints have no direct link. Anatomy is for orientation only.')
 if(path.kind==='neighbors')return adjacentNote(lang)
 if(path.kind!=='spaced')return ''
 const middle=(path.middle||[path.between]).map(id=>nodeText(id,lang)).join(lang==='en'?' / ':'、')
 const position=path.middle?.length>1?'Intervening entries in reading order are '+middle:middle+' lies between them in the catalogue'
 return say(lang,'同经非相邻对读。目录中间还有'+middle+'。序号不表示空间距离，两条箭头分别指向所属经脉，不能推断两点直接相连。',
   'Non-adjacent points on the same channel. '+position+'. Numbers do not measure distance. Each arrow points to the channel. The two records do not establish a direct link between the points.')
}
export function courseText({kind},lang){
 const titles={
   bridge:['沿表里关系对读','Follow the traditional pair'],
   spaced:['同经非相邻两点对读','Compare non-adjacent points'],
   neighbors:['同经相邻两点对读','Compare adjacent channel points'],
   channel:['讲解经脉归属','Explore the channel link'],member:['讲解经穴归属','Explore point membership'],
   two:['两步对读归属与脏腑','Follow both links'],paired:['三步对读表里','Explore the channel pair'],
   wrist:['对照腕后双线','Compare both wrist paths'],concepts:['讲解这条关系','Explore this link']
 }
 return say(lang,...titles[kind])
}

// Use the original endpoints, even when walking backwards. Translations
// retain the edge number, original locator and review boundary.
export function edgeReading(edge,lang){
 if(!edge||entries.get(edge.id)!==edge)return
 const {id,source,relation}=edge
 const ref=sources[source]
 if(!ref?.url?.startsWith('https://')||!ref.locator)return
 const a=nodeText(edge.from,lang),b=nodeText(edge.to,lang)
 const item=pointLessons.get(id)||channelLessons.get(id)
 const pair=relationShots.get(id)
 let text,limit,verb=verbs[relation]
 if(item?.point){
   text=say(lang,item.context,a+' is listed under the '+b+'. The channel code is '+edge.to+'.')
   limit=say(lang,item.limit,'Catalogue classification only. Model position pending review.')
 }else if(item?.channel){
   text=say(lang,item.context,'The '+a+' is linked to the traditional '+b+' concept.')
   limit=say(lang,item.limit,item.channel==='PC'||item.channel==='TE'?'Conceptual link only. The atlas has no separate mesh for these concepts.':'Traditional link. Anatomy is shown for orientation only.')
 }else if(pair||item?.index!=null){
   const en=relation==='表里'?a+' and '+b+' form a traditional interior–exterior pair.':
     'In the Five Phases model, the '+(relation==='相生'?'generation':'restraint')+' arrow runs from '+a+' to '+b+'.'
   text=say(lang,pair?.context||'心包与三焦在传统理论中互为表里。',en)
   limit=say(lang,pair?.limit||item.limit,'Traditional concepts only. The arrow does not represent a physical connection or a diagnosis.')
 }else if(Object.hasOwn(wrist,id)&&wrist[id][0]===relation&&edge.from==='LU'){
   const [,action,cn,en]=wrist[id]
   verb=action
   text=say(lang,cn,en)
   limit=say(lang,'传统循行记载。手骨只作参照，分支位置为示意。','Traditional route. The bones are landmarks and the branch position is illustrative.')
 }else return
 if(!verb||!a||!b)return
 return {id,a,b,verb:say(lang,relation,verb),text,limit,locator:ref.locator,url:ref.url}
}
