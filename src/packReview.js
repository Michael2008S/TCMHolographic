import {validatePack} from './extensionPacks.js'

export const packScope={
 story:['按内置镜头播放和编辑副本。作者注释仅作补充文字。','核对每一镜、侧别、时长、作者注释与讲稿的出处。'],
 resource:['在辞典的「扩展」中补充资料，跳转到所列内置镜头。','逐条核对引用、文字与镜头绑定，区分原文和作者解读。'],
 locale:['切换到指定语言时更改部分菜单文字。确认、复核和资料按钮受保护。','逐项对照原文，排查误导性翻译，并用窄屏检查文字。'],
 palette:['更改普通视图的两处强调色。水墨配色保持不变。','在浅色、暗色元素及禁用控件上检查对比度与可辨识性。'],
 model:['在独立视图展示网格，可跳到一个内置结构。不会替换主人体。','检查网格、方向、定位依据与跳转目标，核实原始模型的再分发许可。']
}
export const checks={
 origin:'作者与来源可追溯',
 rights:'许可与署名覆盖所用内容和再分发',
 privacy:'文件不含个人资料、密钥或未授权内容',
 content:'本类型的内容与显示效果'
}
export const choices={pending:'待核对',checked:'已核对',issue:'有疑问'}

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
export async function checklist(pack,result={}){
 const {kind,id,version}=validatePack(pack)
 if(!result||typeof result!=='object'||Array.isArray(result)||Object.keys(result).some(key=>!Object.hasOwn(checks,key)||typeof result[key]!=='string'||!Object.hasOwn(choices,result[key])))throw Error('请检查核对单选项。')
 const items=Object.fromEntries(Object.keys(checks).map(k=>[k,result[k]??'pending']))
 return {format:'guanluo-pack-review',schema:1,kind,id,version,sha256:await digest(pack),items,scope:'local-notes-only'}
}
export async function checkReport(pack,report){
 const expected=await checklist(pack,report?.items)
 if(canonical(report)!==canonical(expected))throw Error('核对单与扩展包内容不匹配，或存在无效字段。')
 return Object.keys(checks).filter(k=>expected.items[k]!=='checked')
}
