import {build} from 'esbuild'
import {cp} from 'node:fs/promises'
import {join} from 'node:path'
import {measurementId,officialId} from '../tools/analytics-config.mjs'
import {features} from '../src/analyticsEvents.js'
import {milestones} from '../src/analyticsFunnel.js'

const platforms={darwin:'macos',win32:'windows',linux:'linux'}
export async function stageStats(app,os,raw){
 const id=measurementId(raw)
 if(!id)return undefined
 if(!Object.hasOwn(platforms,os))throw Error('不支持的桌面平台')
 await build({entryPoints:['desktop/analytics-preload.js'],platform:'node',format:'cjs',external:['electron'],
   outfile:join(app,'stats-preload.cjs'),bundle:true,target:'es2021'})
 await cp('desktop/analytics.cjs',join(app,'analytics.cjs'))
 return {id,platform:platforms[os],deployment:id===officialId?'official_desktop':'self_hosted_desktop',
   events:['page_view','atlas_enter',...features.filter(n=>!n.startsWith('pwa_')),...milestones.filter(n=>['explore_active','return_visit','return_week'].includes(n))]}
}
