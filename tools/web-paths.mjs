import {gzipAsset} from './web-compression.mjs'
import {readFile} from 'node:fs/promises'

// Keep route names and the point index available to text-only readers, even
// on browsers without the gzip stream support required by the 3D meshes.
// Compressed bytes are embedded data, never a fetched or evaluated script.
export async function webPaths(){
 const paths=JSON.parse(await readFile('data/paths.json','utf8'))
 const bytes=gzipAsset(JSON.stringify(paths))
 const lite={...paths,routes:paths.routes.map(route=>!route.sides?route:{...route,
   sides:route.sides.map(side=>({line:[],marks:side.marks.map(({id,name})=>({id,name}))}))})}
 const plugin={name:'inline-web-paths',setup(build){
   build.onLoad({filter:/[\\/]data[\\/]paths\.json$/},()=>({contents:'export default __ATLAS_WEB_PATHS__',loader:'js'}))
 }}
 const wrap=script=>`(async function(){
 let paths
 try{
   const raw=Uint8Array.from(atob('${bytes.toString('base64')}'),c=>c.charCodeAt(0))
   const data=new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))
   paths=await new Response(data).json()
 }catch{paths=${JSON.stringify(lite)}}
 const __ATLAS_WEB_PATHS__=paths;
 ${script}
 })()`
 return {plugin,wrap}
}
