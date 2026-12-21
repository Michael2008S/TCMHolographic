import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'

// Derive the searchable names from the same versioned header as fieldModel.
// Vertices and faces remain in the on-demand field chunk.
export function fieldNames(items){
 return '[\n'+items.map(({id,name,zh,side,type,region})=>JSON.stringify([id,name,zh,side,type,region])).join(',\n')+'\n]\n'
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const raw=gunzipSync(readFileSync('data/za-field.bin'))
 const items=JSON.parse(raw.subarray(4,4+raw.readUInt32LE(0)).toString())
 writeFileSync('data/za-field-names.json',fieldNames(items))
}
