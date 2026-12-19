// Block all outbound traffic. Simulate only the sleep contract and a cancellable request.
import assert from 'node:assert/strict'
globalThis.fetch=async(url,init)=>{
 assert.equal(url,'https://api.deepseek.com/chat/completions')
 assert.equal(init.headers.Authorization,'Bearer fake-sleep-key')
 const {model,messages,response_format}=JSON.parse(init.body)
 assert.equal(model,'deepseek-flash')
 assert.equal(response_format.type,'json_object')
 const {question,passages,history}=JSON.parse(messages[1].content)
 if(question==='请等一等再讲'){
   process.send({waiting:true})
   await new Promise((_,reject)=>init.signal.addEventListener('abort',()=>{
     process.send({aborted:true})
     reject(Error('cancelled'))
   },{once:true}))
 }
 const reply=data=>Response.json({choices:[{message:{content:JSON.stringify(data)}}]})
 if(question.includes('肾'))return reply({scene:'kidney',lines:['你患有肾病。'],refs:['unknown']})
 if(question.includes('时差')){
   assert(passages.some(p=>p.id==='rhythm6'))
   assert.deepEqual(history,[])
   return reply({scene:'clock',lines:['跨越时区后，原有的作息可能与当地昼夜错开。'],refs:['rhythm6']})
 }
 assert.equal(history.length,1)
 assert(history[0].question.includes('时差'))
 assert(passages.some(p=>p.id==='light'))
 return reply({scene:'light',lines:['眼睛接收的光信号会帮助大脑分辨昼夜。'],refs:['light']})
}
await import('../tools/serve.mjs')
