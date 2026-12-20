import {traditionalText} from './chineseScript.js'

// Starter packs are independent examples. No installed packs, chat text,
// contributor details or review credentials are consulted here.
const example=(kind,id,title,source,data)=>({
 format:'guanluo-pack',api:1,requires:'3.0',kind,id,version:'1.0.0',
 author:'观络项目',license:'Apache-2.0',source:'观络 · '+source+'。许可仅适用于示例编排与原创文字。',title,data
})
export const starterTasks=[
 {
  title:['对照左右跟骨','Compare both heels'],
  action:['把右侧镜头改为 10 秒。预览两镜，确认先右后左，只有右侧延长。需要 4.0 镜头目录。','Extend the right shot to 10 seconds. Check that the right heel appears first and only its duration changes. Requires catalogue 4.0.'],
  pack:example('story','starter-heels','左右跟骨对照','足踝精细观察，跟骨单独显示',{
   scenes:[{key:'solo:ankle.1:R',seconds:8},{key:'solo:ankle.1:L',seconds:8}]
  })
 },
 {
  title:['给图例加一句提示','Write a caption'],
  action:['改写一条读图提示。保留来源和编号，核对它指向“入”的定格图例。需要 3.9 镜头目录。','Rewrite the note and keep its source and key. Verify that it points to the inward diagram. Requires catalogue 3.9.'],
  pack:example('resource','starter-direction','气机图例提示','气机四向图例',{
   entries:[{name:'看箭头',text:'沿箭头观察“入”的方向。这里展示传统概念。',source:'观络 · 气机四向图例 · 入',key:'frame:qi.in'}]
  })
 },
 {
  title:['试译五个菜单','Translate five labels'],
  action:['选择一种语言，改语言代码并试译五个菜单。在扩展预览里对照原文，核对“我的收藏”和“主题漫游”。','Choose a language, change the language code and translate five labels. Check Saved and Tours against the originals in the preview.'],
  pack:example('locale','starter-menu','菜单试译 · Español','导航词表，西语示例待核',{
   language:'es',strings:{home:'Explorar',journeys:'Recorridos',saved:'Favoritos',topics:'Temas',language:'Idioma'}
  })
 }
]

export function starterMarkup(lang='zh-CN'){
 const t=(cn,en)=>lang==='en'?en:lang==='zh-Hant'?traditionalText(cn):cn
 const list=starterTasks.map(({title,action,pack})=>{
   const data=encodeURIComponent(JSON.stringify(pack,null,2)+'\n')
   return `<li><strong>${t(...title)}</strong><p>${t(...action)}</p><a download="${pack.id}.json" href="data:application/json;charset=utf-8,${data}">${t('下载模板','Download template')} · ${pack.kind} JSON</a></li>`
 }).join('')
 return `<section class="starterTasks">
 <p>${t('选一项，下载 JSON 后用文本编辑器修改副本。在图谱的“扩展管理”中选择文件，先看预览。若要试用，请在本机安装，试完可移除。','Choose one task and edit a copy of the JSON in a text editor. Select it in Add-ons to preview it. Install locally to try it and remove it when done.')}</p>
 <ol>${list}</ol>
 <p>${t('分享前请换用自己的编号和署名，核对许可和来源，去除个人信息。模板均待复核。此页不会自动提交作品。','Before sharing, change the ID and byline, verify permissions and sources, and remove personal details. Examples are unreviewed. Nothing is sent automatically.')}</p>
 </section>`
}
