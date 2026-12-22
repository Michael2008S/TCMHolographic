// Compare the real overview vertex shader with the points used by picking.
// No headless screenshot comparison or remote renderer is involved.
import assert from 'node:assert/strict'
import {chromium} from './chrome.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import * as T from 'three'
import {heartGeometry} from './valveModel.mjs'
import {organSurface} from '../src/organSurface.js'
import {surfaceWarp} from '../src/surfacePose.js'

const encode=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64')
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']})
const results=[]
try{
 const page=await browser.newPage({offline:true})
 for(const id of ['heart','diaphragm']){
   const g=heartGeometry(id),{position,normal}=g.attributes
   const m=new T.Mesh(g,organSurface(id,'#d57f72',new T.Vector4(0,0,0,-1),g.boundingBox))
   const {defines,vertexShader,uniforms}=m.material
   await page.evaluate(({pos,normal,shader,defines,count,pivot,range})=>{
     const gl=document.createElement('canvas').getContext('webgl2')
     if(!gl)throw Error('WebGL2 unavailable')
     const from=s=>new Float32Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer)
     const program=gl.createProgram()
     function attach(type,source){
       const code=gl.createShader(type)
       gl.shaderSource(code,source);gl.compileShader(code)
       if(!gl.getShaderParameter(code,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(code))
       gl.attachShader(program,code)
     }
     attach(gl.VERTEX_SHADER,['#version 300 es','precision highp float;','#define varying out',...Object.keys(defines).map(k=>'#define '+k+' 1'),
       'in vec3 position,normal; uniform mat4 modelMatrix,modelViewMatrix,projectionMatrix; uniform mat3 normalMatrix;',shader].join('\n'))
     attach(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;out vec4 c;void main(){c=vec4(1.);}')
     gl.transformFeedbackVaryings(program,['world','N'],gl.INTERLEAVED_ATTRIBS)
     gl.linkProgram(program)
     if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
     gl.useProgram(program)
     const u=k=>gl.getUniformLocation(program,k)
     for(const [key,source] of [['position',pos],['normal',normal]]){
       const slot=gl.getAttribLocation(program,key)
       gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
       gl.bufferData(gl.ARRAY_BUFFER,from(source),gl.STATIC_DRAW)
       gl.enableVertexAttribArray(slot)
       gl.vertexAttribPointer(slot,3,gl.FLOAT,false,0,0)
     }
     const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]
     for(const k of ['projectionMatrix','modelViewMatrix'])gl.uniformMatrix4fv(u(k),false,I)
     gl.uniform3fv(u('pivot'),pivot)
     gl.uniform2fv(u('range'),range)
     const output=gl.createBuffer()
     gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER,output)
     gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER,count*24,gl.DYNAMIC_READ)
     gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,output)
     gl.enable(gl.RASTERIZER_DISCARD)
     window.capture=({t,world,normalMatrix})=>{
       gl.uniform2f(u('motion'),t,t)
       gl.uniformMatrix4fv(u('modelMatrix'),false,world)
       gl.uniformMatrix3fv(u('normalMatrix'),false,normalMatrix)
       gl.beginTransformFeedback(gl.POINTS)
       gl.drawArrays(gl.POINTS,0,count)
       gl.endTransformFeedback()
       const data=new Uint8Array(count*24)
       gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER,0,data)
       const e=gl.getError()
       if(e)throw Error('WebGL error '+e)
       let s=''
       for(let i=0;i<data.length;i+=16384)s+=String.fromCharCode(...data.subarray(i,i+16384))
       return btoa(s)
     }
   },{pos:encode(position.array),normal:encode(normal.array),shader:vertexShader,defines,count:position.count,pivot:uniforms.pivot.value.toArray(),range:uniforms.range.value.toArray()})
   for(const t of [-1,0,.16,.5,.85,1,0]){
     uniforms.motion.value.set(t,t)
     const warp=surfaceWarp(m),a=Math.max(0,t)
     m.scale.set(1-.115*a,1-.075*a,1-.1*a)
     m.rotation.z=.055*a
     m.position.set(.005*a,-.008*a,.006*a)
     m.updateMatrixWorld(true)
     const data=await page.evaluate(args=>window.capture(args),{t,world:m.matrixWorld.elements,normalMatrix:new T.Matrix3().getNormalMatrix(m.matrixWorld).elements})
     const buf=Buffer.from(data,'base64'),actual=new Float32Array(buf.buffer,buf.byteOffset,buf.length/4)
     assert.equal(actual.length,6*position.count)
     const change=v=>(warp?warp(v):v).applyMatrix4(m.matrixWorld)
     const point=new T.Vector3(),v=new T.Vector3(),n=new T.Vector3()
     let maxError=0,peakOffset=0,maxTilt=0,normalChecks=0
     for(let i=0;i<position.count;i++){
       point.fromBufferAttribute(position,i)
       const x=change(point.clone())
       maxError=Math.max(maxError,x.distanceTo(v.fromArray(actual,i*6)))
       peakOffset=Math.max(peakOffset,x.distanceTo(v.copy(point).applyMatrix4(m.matrixWorld)))
       n.fromBufferAttribute(normal,i)
       if(i%37||n.lengthSq()<.9)continue
       // Two numerical tangents provide an independent normal for the warp.
       const tangent=n.clone().cross(Math.abs(n.x)<.8?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
       const other=n.clone().cross(tangent).normalize()
       const slope=d=>change(point.clone().addScaledVector(d,1e-6)).sub(change(point.clone().addScaledVector(d,-1e-6)))
       const correct=slope(tangent).cross(slope(other)).normalize()
       const measured=v.fromArray(actual,i*6+3).normalize()
       assert(measured.lengthSq()>.99)
       maxTilt=Math.max(maxTilt,correct.distanceTo(measured))
       normalChecks++
     }
     results.push({id,t,vertices:position.count,maxError,peakOffset,maxTilt,normalChecks})
     assert(maxError<1e-6&&maxTilt<1e-4&&normalChecks>800,JSON.stringify(results.at(-1)))
     assert(a>0?peakOffset>.0001:peakOffset===0)
   }
 }
 await mkdir('.work/next',{recursive:true})
 await writeFile('.work/next/surface-pose.json',JSON.stringify(results,null,2)+'\n')
 console.log('WebGL2 变换反馈通过',results.reduce((n,r)=>n+r.vertices,0),'个顶点位置，最大差',Math.max(...results.map(r=>r.maxError)),results.reduce((n,r)=>n+r.normalChecks,0),'个法线')
}finally{await browser.close()}
