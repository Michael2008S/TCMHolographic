import {build} from 'esbuild'
import {gzipAsset} from './web-compression.mjs'
import {readFile} from 'node:fs/promises'

// Keep route names and the point index available to text-only readers, even
// on browsers without the gzip stream support required by the 3D meshes.
// Compressed bytes are embedded data, never a fetched or evaluated script.
export async function webPaths(){
 // Compress the larger reference tables and the shadow view as data.
 // The synchronous fallback keeps all text even without native gzip streams.
 const license=await readFile('node_modules/pako/LICENSE','utf8')
 const zlib=(await readFile('node_modules/pako/lib/zlib/inflate.js','utf8')).match(/\/\/ \(C\) 1995[\s\S]*?any source distribution\./)?.[0]
 if(!zlib)throw Error('未找到 pako 的 zlib 许可说明')
 const paths=JSON.parse(await readFile('data/paths.json','utf8'))
 const bytes=gzipAsset(JSON.stringify(paths))
 const lite={...paths,routes:paths.routes.map(route=>!route.sides?route:{...route,
   sides:route.sides.map(side=>({line:[],marks:side.marks.map(({id,name})=>({id,name}))}))})}
 // Keep the text index independent of the geometry payload. Reuse the
 // decoder already bundled for lessons and only inflate this on fallback.
 const fallback=gzipAsset(JSON.stringify(lite)).toString('base64')
 const plugin={name:'inline-web-paths',setup(build){
   // Reuse the synchronous text decoder for the trilingual archive.
   // Only the JSON literal is data. Keep the module as compiled JS.
   build.onLoad({filter:/[\\/]src[\\/]readingEdition\.js$/},async({path})=>{
     const source=await readFile(path,'utf8')
     const literal=source.match(/^const archive=(\[\n[\s\S]*?\n\])$/m)?.[1]
     if(!literal||literal.includes('@@'))throw Error('研读资料格式有变，请核对网页压缩范围')
     const payload=gzipAsset(JSON.stringify(JSON.parse(literal))).toString('base64')
     const contents="import decoder from 'pako/lib/inflate.js'\n"+source.replace(literal,()=>
       "JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decoder.ungzip(Uint8Array.from(atob('"+payload+"'),c=>c.charCodeAt(0)))))")
     return {contents,loader:'js',resolveDir:process.cwd()}
   })
   build.onLoad({filter:/[\\/](data[\\/](teacher-readings|za-field-names|atlas|anatomy|lung-knowledge|course|za-wrist|pulmonary|hand-muscles|addon-samples)\.json|src[\\/](\w+\.css|timeAtlas\w*\.html|(timeAtlasLibraryData|staticAudioManifest)\.json))$/},async({path})=>{
     const json=path.endsWith('.json')
     const source=await readFile(path,'utf8')
     if(source.includes('@@'))throw Error('不能压缩含构建占位符的资料 '+path)
     const payload=gzipAsset(json?JSON.stringify(JSON.parse(source)):source).toString('base64')
     const contents=`import decoder from 'pako/lib/inflate.js'
       const text=new TextDecoder('utf-8',{fatal:true}).decode(decoder.ungzip(Uint8Array.from(atob('${payload}'),c=>c.charCodeAt(0))))
       export default ${json?'JSON.parse(text)':'text'}`
     return {contents,loader:'js',resolveDir:process.cwd()}
   })
   build.onLoad({filter:/[\\/]data[\\/]paths\.json$/},()=>({
     contents:`import decoder from 'pako/lib/inflate.js'
       function textIndex(){
         const bytes=Uint8Array.from(atob('${fallback}'),c=>c.charCodeAt(0))
         return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decoder.ungzip(bytes)))
       }
       export default __ATLAS_WEB_PATHS__ ?? textIndex()`,
     loader:'js',resolveDir:process.cwd()
   }))
 }}
 const wrap=script=>`(async function(){
 /* pako 2.1.0 (inflate, bundled and minified) https://github.com/nodeca/pako
 ${license}
 ${zlib}
 */
 let paths
 try{
   const raw=Uint8Array.from(atob('${bytes.toString('base64')}'),c=>c.charCodeAt(0))
   const data=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))
   paths=await new Response(data).json()
 }catch{paths=null}
 const __ATLAS_WEB_PATHS__=paths;
 ${script}
 })()`
 return {plugin,wrap}
}

// Keep the atlas stylesheet in the first response. Decode in the head before
// parsing the body, without a second request, native streams, or a global.
// The desktop file and the frozen receivers keep their original inline CSS.
export async function webStyle(css){
 if(!css||css.includes('@@'))throw Error('网页样式必须完整且不含构建占位符')
 const payload=gzipAsset(css).toString('base64')
 const contents=`import {ungzip} from 'pako/lib/inflate.js'
   const bytes=Uint8Array.from(atob('${payload}'),c=>c.charCodeAt(0))
   document.currentScript.previousElementSibling.textContent=new TextDecoder('utf-8',{fatal:true}).decode(ungzip(bytes))`
 const {outputFiles:[code]}=await build({stdin:{contents,resolveDir:process.cwd()},bundle:true,write:false,
   format:'iife',minify:true,target:'es2021',charset:'utf8',legalComments:'none'})
 return '<style></style><script data-atlas-style>'+code.text.replace(/<\/script/gi,'<\\/script')+'</script>'
}
