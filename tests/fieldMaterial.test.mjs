import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferGeometry,Float32BufferAttribute} from 'three'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {fieldModel,fieldLayers} from '../src/fieldModel.js'
import {fieldMaterial,reliefTint,shadePart} from '../src/fieldMaterial.js'

test('同平面、凸面、零长边不加纹，凹处只改颜色且不受模型缩放影响',()=>{
 const color=(height,units=1)=>{
   const g=new BufferGeometry()
   g.setAttribute('position',new Float32BufferAttribute([0,height,0,-1,0,0,0,0,-1,1,0,0,0,0,1].map(x=>x*units),3))
   g.setAttribute('normal',new Float32BufferAttribute(Array.from({length:5},()=>[0,1,0]).flat(),3))
   g.setIndex([0,1,2,0,2,3,0,3,4,0,4,1,0,0,0])
   return reliefTint(g).getX(0)
 }
 assert.equal(color(0),1);assert.equal(color(.12),1)
 assert(color(-.12)<.9&&color(-.12)>.5)
 assert.equal(color(-.2),color(-.2,100))
})
test('全身材质不改变源顶点、法线和网格编号，暗部有下限',()=>{
 const {geometry:g}=fieldModel(gunzipSync(readFileSync('data/za-field.bin')))
 const arrays=[g.attributes.position.array,g.attributes.normal.array,g.index.array]
 const before=arrays.map(a=>a.slice())
 const tint=reliefTint(g)
 assert.equal(tint.count,g.attributes.position.count)
 assert(tint.array.every(v=>v>=128))
 let affected=0
 for(let i=0;i<tint.count;i++)if(tint.getX(i)<1)affected++
 assert(affected>100&&affected<tint.count*.5,affected)
 assert.deepEqual(arrays,before)
})
test('背景神经与金色选区分开，参照和选区继承各自表面光泽，透明度滑动复用材质',()=>{
 const m=fieldMaterial(),gloss=new Set()
 for(const type of Object.keys(fieldLayers)){
   shadePart(m,type,type,.26)
   assert(m.transparent&&!m.depthWrite)
   const version=m.version,shine=m.shininess,original=m.color.clone()
   gloss.add(shine)
   shadePart(m,type,type,.17)
   assert.equal(m.version,version)
   for(const role of ['focus','pin']){
     shadePart(m,role,type,.04)
     assert.equal(m.shininess,shine)
     assert.equal(m.opacity,1)
     assert(m.depthWrite&&!m.transparent)
     assert(!m.color.equals(original))
     if(type==='nerve')assert(Math.abs(m.color.r-original.r)>.25)
   }
 }
 assert.equal(gloss.size,5)
 m.dispose()
})
