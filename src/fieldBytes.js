import field from '../data/za-field.bin'
export async function fieldBytes(){
 const unpacked=new Blob([field]).stream().pipeThrough(new DecompressionStream('gzip'))
 return new Uint8Array(await new Response(unpacked).arrayBuffer())
}
