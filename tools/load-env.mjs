import {existsSync, readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

// Load local developer secrets from a gitignored .env without overriding the
// process environment. Only simple KEY=VALUE lines are supported on purpose.
export function loadEnv(file=fileURLToPath(new URL('../.env', import.meta.url)), target=process.env){
 if(!existsSync(file))return 0
 let loaded=0
 for(const raw of readFileSync(file,'utf8').split(/\r?\n/)){
  const line=raw.trim()
  if(!line||line.startsWith('#'))continue
  const match=/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line)
  if(!match)continue
  const [,key,value]=match
  if(Object.hasOwn(target,key)&&target[key]!=='')continue
  let text=value.trim()
  if(text.length>=2&&((text[0]==='"'&&text.at(-1)==='"')||(text[0]==="'"&&text.at(-1)==="'"))){
   text=text.slice(1,-1)
   if(value[0]==='"')text=text.replace(/\\n/g,'\n').replace(/\\"/g,'"')
  }
  target[key]=text
  loaded++
 }
 return loaded
}
