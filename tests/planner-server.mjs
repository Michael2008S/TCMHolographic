// Disable outbound inference in this test process, including on failure.
globalThis.fetch=async(url,init)=>{
 if(url==='https://zhenze-huhehaote.cmecloud.cn/tokenplan/v1/chat/completions'&&JSON.parse(init.body).messages[0].content.includes('导读')){
   const {triples}=JSON.parse(JSON.parse(init.body).messages[1].content)
   if(!Array.isArray(triples)||triples.length!==3)throw Error('unexpected evidence')
   return Response.json({choices:[{message:{content:JSON.stringify({intro:0,line0:0,line1:1,line2:2,focus:1,ask:0})}}]})
 }
 if(url==='http://127.0.0.1:11434/api/tags')return Response.json({models:[{name:'demo:latest',size:1e9,details:{format:'gguf'}}]})
 if(url==='http://127.0.0.1:11434/api/chat'){
   const content=JSON.stringify({s0:{seconds:5,view:'auto'},s1:{seconds:8,axis:'x'},s2:{seconds:15},extra:{index:-1,after:0}})
   return Response.json({message:{content}})
 }
 if(url!=='https://zhenze-huhehaote.cmecloud.cn/tokenplan/v1/chat/completions')throw Error('unexpected provider')
 const content=JSON.stringify({shots:[{index:0,seconds:5},{index:1,seconds:6,axis:'y'},{index:2,seconds:11}]})
 return Response.json({choices:[{message:{content}}]})
}
await import('../tools/serve.mjs')
