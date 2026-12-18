import {build} from 'esbuild'

// Only the public site builder reads this variable. Never pass the environment
// itself to esbuild, or embed an unvalidated value in an inline script.
export function measurementId(raw=''){
 const id=raw.trim()
 if(id&&!/^G-[A-Z0-9]{6,20}$/.test(id))throw Error('GUANLUO_GA4_ID 应为 G- 开头的 GA4 衡量 ID')
 return id
}
export async function siteAnalytics(raw){
 const id=measurementId(raw)
 if(!id)return html=>html
 const {outputFiles}=await build({entryPoints:['src/siteAnalytics.js'],define:{GUANLUO_GA4_ID:JSON.stringify(id)},
   write:false,bundle:true,minify:true,format:'iife',target:'es2021'})
 const script=outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
 return html=>{
   const end=/<\/body>\s*<\/html>\s*$/i
   if(!end.test(html))throw Error('官网模板缺少结束标签')
   return html.replace(end,tail=>'<script data-guanluo-analytics>'+script+'</script>'+tail)
 }
}
