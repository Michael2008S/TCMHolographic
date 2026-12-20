import {readFile} from 'node:fs/promises'
import {gunzipSync} from 'node:zlib'
import {studies,studyPieces,studySide} from '../src/detailAtlas.js'
import {zaPart,zaUrl,zaLicense} from '../src/zaParts.js'
import {valveSource} from '../src/valveCycle.js'
import {anatomyURL} from '../src/shotEvidence.js'
import {sha256} from './edition-approval.mjs'
import {publicSources} from './edition-content.mjs'
import atlas from '../data/atlas.json' with {type:'json'}
import base from '../data/anatomy.json' with {type:'json'}
import muscles from '../data/hand-muscles.json' with {type:'json'}
import wrist from '../data/za-wrist.json' with {type:'json'}
import lobes from '../data/za-lobes.json' with {type:'json'}

const sources=[['anatomy',base],['atlas',atlas],['hand-muscles',muscles],['za-wrist',wrist],['za-lobes',lobes]]
const modelKeys=new Map()
for(const study of Object.keys(studies))for(const side of studies[study].bilateral?['L','R']:['L']){
 const extra=studies[study].bilateral?'/'+side:''
 for(const [i,piece] of studyPieces(study,side).entries()){
   modelKeys.set('mesh/'+study+'.'+i+extra,{piece,study,side,i})
 }
}
const range=(study,start,count)=>Array.from({length:count},(_,i)=>'mesh/'+study+'.'+(start+i))
const pair=(start,count)=>range('wrist',start,count).flatMap(key=>[key+'/L',key+'/R'])
export const modelChoices=new Map([
 ['nerves',pair(54,3)],['joints',pair(57,8)],['muscles',pair(65,7)],
 ['valves',range('cardiac',4,4)],['lobes',range('pulmonary',22,5)],['diaphragm',['mesh/cage.31']]
])
export const meshKeys=()=>[...modelKeys.keys()]
const required=key=>{
 const {study,piece,side,i}=modelKeys.get(key)
 const refs=['parts/study-'+study+(studies[study].bilateral?'-'+side:'')]
 if(study==='wrist'||study==='pulmonary')refs.push('parts/registration')
 if(study==='cardiac'&&piece.group==='瓣膜')refs.push('motion/valves')
 if(study==='pulmonary'&&i>=22)refs.push('parts/lobe-fit')
 return refs
}
// Copy just the ranges belonging to each source object. The shared atlas
// arrays, global coordinates of neighbours and original index offsets are
// never passed to the renderer.
export function isolateRanges(data,g,items){
 if(!items.length)throw Error('需要指定来源部件')
 const count=items.reduce((n,item)=>n+item.vertices,0)
 const positions=Buffer.alloc(count*6),indices=Buffer.alloc(items.reduce((n,item)=>n+item.count*4,0))
 let vertex=0,offset=0
 const used=new Set()
 for(const item of items){
   const {index,start,count,vertices,vertex:first}=item
   if(![index,start,count,vertices,first].every(i=>Number.isSafeInteger(i)&&i>=0)||!vertices||!count||count%3||
      used.has(index)||g.items[index]?.[0]!==item.source||first+vertices>g.vertices||start+count>g.indices)throw Error('来源部件范围错误')
   const prior=g.items.slice(0,index),original=g.items[index]
   if(vertices!==original[3]||count!==3*original[4]||first!==prior.reduce((n,t)=>n+t[3],0)||
      start!==prior.reduce((n,t)=>n+t[4]*3,0))throw Error('部件索引与原始清单不一致')
   used.add(index)
   const begin=g.offset+first*6
   if(data.copy(positions,vertex*6,begin,begin+vertices*6)!==vertices*6)throw Error('顶点缺失')
   for(let j=0;j<count;j++){
     const k=data.readUInt32LE(g.facesOffset+4*(start+j))-first
     if(k<0||k>=vertices)throw Error('部件三角面引用了范围外的顶点')
     indices.writeUInt32LE(k+vertex,offset)
     offset+=4
   }
   vertex+=vertices
 }
 return {positions:positions.toString('base64'),indices:indices.toString('base64')}
}
function attribution(part){
 if(zaPart(part)){
   const changes='选取、配准、量化、重排索引和着色'+(part.id==='wristExtra'?'，另裁剪腕周区域':'')
   return [{locator:'Z-Anatomy · Lluís Vinent Juanico · '+changes,url:zaUrl},
     {locator:'改编网格按 CC BY-SA 4.0 共享',url:zaLicense}]
 }
 const credit='BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.'
 return [{locator:credit+' 选取、配准、量化、重排索引和着色。',url:anatomyURL},
   {locator:'BodyParts3D · CC BY 4.0',url:'https://creativecommons.org/licenses/by/4.0/'}]
}
export function extractModels(){
 const cache=new Map()
 return async key=>{
   const part=modelKeys.get(key)
   if(!part)throw Error('未登记的独立模型 '+key)
   const {piece,study,side}=part
   const [id,meta]=sources.find(([,source])=>Object.hasOwn(source.groups,piece.id))
   if(!cache.has(id)){
     const raw=await readFile(new URL('../data/'+id+'.bin',import.meta.url))
     if(sha256(raw)!==meta.sha256)throw Error('模型数据版本不一致 '+id)
     cache.set(id,id==='atlas'?gunzipSync(raw):raw)
   }
   const geometry=isolateRanges(cache.get(id),meta.groups[piece.id],piece.items)
   const name=studySide(study,side)+piece.label
   const approx=piece.id==='lungs'
   const text=approx?'按同侧支气管树估算的整肺外形，不能表示肺叶分界。':
     '单独观察'+name+'的外形。仅展示所选部件，不能据此判断它与相邻结构的距离或功能。'+
     (piece.id==='wristExtra'?'腕周仅取局部，截断处不代表自然末端。':'')
   const fields=[['所属分组',studies[study].title+' · '+piece.group],
     ['模型范围','静态教学模型，颜色和比例供观察使用。'],['来源部件',piece.items.map(p=>p.source+' · '+p.name).join('，')]]
   const sourcesForPart=attribution(piece)
   for(const src of [piece.source,piece.group==='瓣膜'?valveSource:null]){
     if(src&&!sourcesForPart.some(s=>s.url===src.url))sourcesForPart.push({locator:src.label,url:src.url})
   }
   const sourcesInPage=publicSources(sourcesForPart)
   const model={...geometry,color:piece.color}
   const entry={key,name,text,fields,sources:sourcesInPage,model}
   const row={key,area:'mesh',name,description:text,roles:['rights','medical','spatial'],details:[...fields,['几何摘要',sha256(JSON.stringify(model))]],sources:sourcesInPage,refs:[],contentReady:true}
   return {entry,row,refs:required(key)}
 }
}
