// Disable outbound inference in this test process, including on failure.
globalThis.fetch=async(url,init)=>{
 if(url!=='https://api.deepseek.com/chat/completions')throw Error('unexpected provider')
 const content=JSON.stringify({shots:[{index:0,seconds:5},{index:1,seconds:6,axis:'y'},{index:2,seconds:11}]})
 return Response.json({choices:[{message:{content}}]})
}
await import('../tools/serve.mjs')
