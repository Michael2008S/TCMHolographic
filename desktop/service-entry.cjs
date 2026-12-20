// The packaged service is launched by Electron as a Node child. Forward
// only a short machine code to the parent on an early module or file error.
import('./tools/serve.mjs').catch(error=>{
 const code=typeof error?.code==='string'&&/^[A-Z_]{2,40}$/.test(error.code)?error.code:'START'
 if(!process.connected)process.exit(1)
 else process.send({ready:false,code},()=>process.exit(1))
})
