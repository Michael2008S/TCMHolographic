import {build} from 'esbuild'

import {siteConfig} from './analytics-config.mjs'
export {measurementId} from './analytics-config.mjs'
export async function siteAnalytics(raw,addresses){
 const config=siteConfig(raw,addresses)
 if(!config)return html=>html
 const {outputFiles}=await build({entryPoints:['src/siteAnalytics.js'],define:{GUANLUO_STATS:JSON.stringify(config)},
   write:false,bundle:true,minify:true,format:'iife',target:'es2021'})
 const script=outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
 return html=>{
   const end=/<\/body>\s*<\/html>\s*$/i
   if(!end.test(html))throw Error('官网模板缺少结束标签')
   return html.replace(end,tail=>'<script data-guanluo-analytics>'+script+'</script>'+tail)
 }
}
