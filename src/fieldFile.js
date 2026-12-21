import meta from '../data/za-field.json' with {type:'json'}
import {fieldLayers} from './fieldCatalog.js'

// A view has meaning only for these exact meshes, axes and identifiers.
// Keep it out of public links, the general library and the search history.
export const fieldFileLimit=4096
const format='guanluo-field/1'
const fields=['format','mesh','focus','pin','layers','alpha','solo','all','back','target','direction','zoom','aspect']
const vector=value=>Array.isArray(value)&&value.length===3&&value.every(Number.isFinite)
const bounded=(value,min,max)=>Number.isFinite(value)&&value>=min&&value<=max
function valid(data,items){
 if(!data||Object.getPrototypeOf(data)!==Object.prototype||Object.keys(data).length!==fields.length||
    !fields.every(k=>Object.hasOwn(data,k))||data.format!==format||data.mesh!==meta.sha256||
    !items.some(p=>p.id===data.focus)||data.pin!==null&&!items.some(p=>p.id===data.pin)||
    ![data.solo,data.all,data.back].every(v=>typeof v==='boolean')||data.all&&data.solo||
    !Number.isInteger(data.alpha)||!bounded(data.alpha,4,100)||
    !Array.isArray(data.layers)||new Set(data.layers).size!==data.layers.length||
    !data.layers.every(k=>typeof k==='string'&&Object.hasOwn(fieldLayers,k))||
    !vector(data.target)||Math.hypot(...data.target)>1.501||
    !vector(data.direction)||Math.abs(Math.hypot(...data.direction)-1)>1e-5||
    !bounded(data.zoom,.65,230)||!bounded(data.aspect,.03,48))throw Error('Invalid view')
 return data
}
export function writeFieldView(items,{current,pin,visible,alpha,all,solo,back,camera}){
 const {target,direction,zoom,aspect}=camera
 const data=valid({format,mesh:meta.sha256,focus:current.id,pin:pin?.id??null,layers:[...visible],alpha,solo,all,back,target,direction,zoom,aspect},items)
 return JSON.stringify(data)
}
export function readFieldView(items,text){
 if(typeof text!=='string'||text.length>fieldFileLimit||new TextEncoder().encode(text).length>fieldFileLimit)throw Error('Invalid file')
 const data=valid(JSON.parse(text),items)
 const {target,direction,zoom,aspect,alpha,solo,all,back}=data
 return {current:items.find(p=>p.id===data.focus),pin:items.find(p=>p.id===data.pin),visible:new Set(data.layers),alpha,all,solo,back,
   camera:{target,direction,zoom,aspect}}
}

// A narrower receiver should retain the stored width. A wider receiver
// should keep the stored height. Repeated resizes use the original record.
export function fittedViewZoom(zoom,original,current){
 return Math.max(.65,Math.min(230,zoom*Math.min(1,current/original)))
}
