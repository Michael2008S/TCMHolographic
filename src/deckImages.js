import * as T from 'three'
import {disassembly} from './disassembly.js'
import {captureLens} from './captureLens.js'
import {makeStudy} from './detailAtlas.js'
import {studyRhythm} from './studyCycle.js'
import {frameGroups} from './teachingFrames.js'
import {rhythm} from './rhythm.js'

// Render only the requested catalogue pieces. This is a separate scene,
// with no access to the visible camera, HTML, notes or user-made layers.
function cameraFor(plate,side,box){
 const size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3())
 const ankle=plate.study==='ankle',heart=plate.study==='cardiac'
 const tilt=ankle?(plate.pieces[plate.focus].id==='sole'?-1.35:1.4):heart?.68:.035
 const direction=new T.Vector3((side==='R'?-1:1)*(ankle?.23:plate.study==='wrist'?.12:0),tilt,1).normalize()
 const eye=new T.OrthographicCamera(-1,1,1,-1,.001,10)
 eye.position.copy(center).addScaledVector(direction,3)
 eye.lookAt(center)
 eye.updateMatrixWorld()
 const projected=box.clone().applyMatrix4(eye.matrixWorldInverse).getSize(new T.Vector3())
 const half=Math.max(projected.y,projected.x*3/4,size.length()*.18)*.59
 eye.left=-half*4/3;eye.right=half*4/3;eye.top=half;eye.bottom=-half
 eye.updateProjectionMatrix()
 return {eye,center}
}
function picture(renderer,stage,plate,side,box){
 const {eye,center}=cameraFor(plate,side,box)
 const lens=captureLens(renderer,stage,eye,center,640,480)
 try{
   const src=lens.frame()
   const canvas=document.createElement('canvas')
   canvas.width=src.width;canvas.height=src.height
   const ctx=canvas.getContext('2d')
   ctx.fillStyle='#10242c';ctx.fillRect(0,0,canvas.width,canvas.height)
   ctx.translate(0,canvas.height);ctx.scale(1,-1)
   ctx.drawImage(src,0,0)
   return canvas.toDataURL('image/png')
 }finally{lens.dispose()}
}
function pose(layer,cycle,phase){
 const breathing=phase?.group==='air',beating=phase?.group==='heart'||!!phase&&cycle==='both'
 const {breath,beat,cardiac}=rhythm(phase?.time||0,{breathing,beating})
 layer.motion(breath,beat,breathing?breath:-1,beating?cardiac:-1)
}
// The translated end of a single rib or a fine airway can fall outside
// its rest bounds. Fit the union, even if the sender omitted one phase.
function envelope(layer,rest,cycle,group){
 const box=rest.clone()
 for(const phase of frameGroups[group]){
   pose(layer,cycle,phase)
   for(const mesh of layer.meshes)if(mesh.visible){
     mesh.updateMatrix()
     box.union(mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrix))
   }
 }
 return box
}
export async function deckImages(renderer,organs,views,active){
 const out=[],stage=new T.Scene(),boxes=new Map()
 let parts,layer,lastKey,plate
 try{
   for(const {scene:s,phase} of views){
     if(!active())return
     const key=[s.id,s.side,s.focus].join('/')
     if(key!==lastKey){
       layer?.update(null)
       plate=makeStudy(s.id,s.side,s.focus)
       // One comparison is restricted to the same study. Its two sides
       // use the same data files, with different catalogue ranges.
       if(!parts)parts=await organs.studyCopy(plate.pieces)
       if(!active())return
       if(!layer)layer=disassembly(stage,parts)
       lastKey=key
     }
     plate.solo=s.solo?s.focus:-1
     const rest=layer.update(plate,true)
     const cycle=studyRhythm(plate),scope=key+'/'+s.solo
     if(phase&&!boxes.has(scope))boxes.set(scope,envelope(layer,rest,cycle,phase.group))
     const box=boxes.get(scope)||rest
     pose(layer,cycle,phase)
     out.push(picture(renderer,stage,plate,s.side,box))
     await new Promise(resolve=>requestAnimationFrame(resolve))
   }
   return out
 }finally{
   layer?.update(null)
   for(const part of Object.values(parts||{}))part.geometry.dispose()
   stage.clear()
 }
}
