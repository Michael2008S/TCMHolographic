// Stable across object key order and pretty printing. This is a content
// identifier for the checklist, not evidence of authorship or approval.
export function canonical(value){
 if(Array.isArray(value))return '['+value.map(canonical).join(',')+']'
 if(value&&typeof value==='object')return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical(value[k])).join(',')+'}'
 return JSON.stringify(value)
}
export async function digest(value){
 if(!globalThis.crypto?.subtle)throw Error('此环境无法对照文件摘要。请使用本机或 HTTPS 版本导出核对单。')
 const id=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonical(value)))
 return Array.from(new Uint8Array(id),b=>b.toString(16).padStart(2,'0')).join('')
}
