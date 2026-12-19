import {channels} from './routes.js'
import {validView} from './viewState.js'
import {passages} from './passages.js'
import {stops} from './inscriptions.js'
import {sceneText} from './sceneryNotes.js'
import {splitSpeech} from './voice.js'

const ensure=ok=>{if(!ok)throw Error('独立场景记录不完整')}
function number(value,max,min=0){
 ensure(Number.isFinite(value)&&value>=min&&value<=max)
 return value
}
function index(value,max){
 ensure(Number.isInteger(value))
 return number(value,max)
}
function list(items,n,convert){
 ensure(Array.isArray(items)&&items.length===n)
 return items.map(convert)
}
const vector=p=>list(p,3,x=>number(x,200,-200))
function water(run){
 const {drive,flow,shaft,river,speed,wake,soil,hits}=run
 return {
   drive:number(drive,1.6),flow:number(flow,1.6),shaft:number(shaft,3e9),river:number(river,2e9),
   speed:number(speed,2.5),wake:number(wake,2.5),soil:number(soil,1.61),
   hits:list(hits,3,row=>list(row,6,h=>{
     ensure(Array.isArray(h)&&h.length===2)
     return [number(h[0],1e9),number(h[1],2.5)]
   }))
 }
}
// The background visit remains a regular, independently validated atlas
// scene. Never deserialize callbacks, text, tags, automatic playback or URLs.
export function cleanExhibit(s){
 if(s.type==='hand'){
   ensure(validView(s))
   return {type:'hand',eye:vector(s.eye),target:vector(s.target),zoom:number(s.zoom,3,.55),time:number(s.time,30)}
 }
 if(s.type==='flight'){
   ensure(typeof s.id==='string'&&(Object.hasOwn(channels,s.id)||['left','right'].includes(s.id))&&typeof s.outside==='boolean')
   return {type:s.type,id:s.id,time:number(s.time,1),x:number(s.x,1.5,-1.5),y:number(s.y,1,-1),outside:s.outside}
 }
 if(s.type==='tube'){
   ensure(typeof s.id==='string'&&Object.hasOwn(passages,s.id)&&typeof s.outside==='boolean')
   return {type:'tube',id:s.id,time:number(s.time,1),x:number(s.x,1.5,-1.5),y:number(s.y,1,-1),outside:s.outside}
 }
 if(s.type==='land'){
   const id=index(s.id,stops.length),target=vector(s.target),eye=vector(s.eye)
   const distance=Math.hypot(...eye.map((v,i)=>v-target[i]))
   ensure(Math.abs(distance-Math.hypot(3,14-8.17,39))<.01)
   const sentence=s.sentence===null?null:index(s.sentence,id?splitSpeech(sceneText(id)).length-1:-1)
   return {type:'land',id,target,eye,zoom:number(s.zoom,7,.65),time:number(s.time,1e9),flight:number(s.flight??0,820),water:water(s.water),sentence}
 }
 throw Error('未知的独立场景')
}
export function exhibitTitle(s){
 if(s.type==='hand')return ['短片','一条肺经，为何画到两指？',Math.floor(s.time)+' / 30 秒']
 if(s.type==='flight')return ['沉浸漫游',channels[s.id]?.name||passages[s.id].title,Math.round(s.time*100)+'%']
 if(s.type==='tube')return ['内部漫游',passages[s.id].title,(s.outside?'外侧':'内侧')+' · '+Math.round(s.time*100)+'%']
 if(s.type==='land')return ['内经图',s.id?stops[s.id-1][0]:'全卷',s.sentence===null?(s.id?'第 '+s.id+' 景':''):'第 '+(s.sentence+1)+' 句']
}
export function exhibitKey(s){
 return s.type==='hand'?'hand':s.type+':'+s.id
}
