import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {desktopTarget} from './targets.mjs'

// Materialize only the CPU (or Apple Metal) runtime from the pinned lock.
// Never invoke install scripts or let the llama bindings compile on first use.
export async function runtime(platform,arch){
 const dir=resolve('.work/runtime-'+platform+'-'+arch)
 const lock=JSON.parse(await readFile('runtime/package-lock.json'))
 const keep=desktopTarget(platform,arch).inference
 if(!lock.packages['node_modules/'+keep])throw Error('Missing native package '+keep)
 for(const name of Object.keys(lock.packages['node_modules/node-llama-cpp'].optionalDependencies)){
   if(name!==keep){
     delete lock.packages['node_modules/node-llama-cpp'].optionalDependencies[name]
     delete lock.packages['node_modules/'+name]
   }
 }
 await mkdir(dir,{recursive:true})
 await copyFile('runtime/package.json',dir+'/package.json')
 await writeFile(dir+'/package-lock.json',JSON.stringify(lock))
 execFileSync(process.execPath,[process.env.npm_execpath,'ci','--prefix',dir,'--os='+platform,'--cpu='+arch,'--ignore-scripts','--prefer-offline','--no-fund','--no-audit'],{stdio:'inherit'})
 await readFile(dir+'/node_modules/'+keep+'/package.json')
 return dir
}
