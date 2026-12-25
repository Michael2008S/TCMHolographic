export function ollamaHost(env=process.env){
 const raw=env?.GUANLUO_OLLAMA_PORT
 if(raw===undefined||raw==='')return 'http://127.0.0.1:11434/api/'
 const port=Number(raw)
 if(!Number.isInteger(port)||port<1||port>65535)throw Error('invalid ollama port')
 return 'http://127.0.0.1:'+port+'/api/'
}
export function localName(name){
 return typeof name==='string'&&/^[a-z0-9][a-z0-9._/-]*(?::[a-z0-9._-]+)?$/i.test(name)&&
    !/cloud/i.test(name)&&!name.includes('..')&&!name.includes('//')
}
// Verify each call against the running local service. An innocuous local
// alias can still point at a remote model. Never pull or follow redirects.
export async function localChat(request,name,messages,format,signal,limit=384){
 if(!localName(name))throw Error('invalid model')
 const host=ollamaHost()
 const tags=await request(host+'tags',{signal,redirect:'error'})
 if(!tags.ok)throw Error('unavailable')
 const {models}=await tags.json()
 const local=models.find(m=>m.name===name||m.name===name+':latest')
 if(!local||local.remote_model||local.remote_host||/cloud/i.test(local.model)||
    local.details?.format!=='gguf'||!(local.size>1048576))throw Error('local model required')
 const response=await request(host+'chat',{method:'POST',redirect:'error',signal,
   headers:{'Content-Type':'application/json'},body:JSON.stringify({
     model:local.name,stream:false,format,messages,
     ...(local.capabilities?.includes('thinking')?{think:false}:{}),
     options:{temperature:0,num_predict:limit}
   })})
 if(!response.ok){await response.body?.cancel();throw Error('unavailable')}
 const data=await response.json()
 if(data.remote_host||data.remote_model||data.done===false||data.done_reason==='length')throw Error('invalid local response')
 return JSON.parse(data.message.content)
}
