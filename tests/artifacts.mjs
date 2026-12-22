import {writeFile,copyFile,readFile} from 'node:fs/promises'
import {constants} from 'node:fs'
import {createHash} from 'node:crypto'

// Screenshot capture stays synchronous with the assertion. Only disk I/O
// overlaps the next interaction. Never link two independently editable files.
export function evidence(){
 let tail=Promise.resolve(),error
 const known=new Map()
 return {
   async submit(path,bytes){
     await tail
     if(error)throw error
     tail=(async()=>{
       const hash=createHash('sha256').update(bytes).digest('hex')
       const original=known.get(hash)
       if(original&&original!==path){
         try{
           if((await readFile(original)).equals(bytes)){
             await copyFile(original,path,constants.COPYFILE_FICLONE)
             return
           }
         }catch{/* Missing source or unsupported clone: write original bytes. */}
       }
       await writeFile(path,bytes)
       known.set(hash,path)
     })().catch(e=>{error=e})
     return bytes
   },
   async finish(){await tail;if(error)throw error}
 }
}
