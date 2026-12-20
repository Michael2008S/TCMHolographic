// Report static bytes, not elapsed loading time or a simulated device score.
// Count the assets the worker actually lists. Extra files and older model
// revisions in the directory must not inflate the offline total.
export function budgetPlan(html,page,worker){
 const text=new TextDecoder('utf-8',{fatal:true}).decode(page)
 if(!/<meta charset=["']?utf-8/i.test(text.slice(0,1024)))throw Error('入口必须声明 UTF-8')
 const match=/^const files=(\[.*?\]), meshes=(\{.*?\}), revision="[0-9a-f]{64}"\n/.exec(worker)
 if(!match)throw Error('无法识别离线清单')
 const shell=JSON.parse(match[1]),meshes=Object.keys(JSON.parse(match[2]))
 const listed=new Set(text.match(/mesh-[a-z]+-[0-9a-f]{16}\.bin/g))
 const names=[...shell,...meshes,'sw.js']
 if(!shell.includes(html)||new Set(names).size!==names.length||names.some(k=>typeof k!=='string'||!/^[a-z0-9][a-z0-9.-]*$/.test(k)))throw Error('离线资源名称不正确')
 if(meshes.length!==listed.size||meshes.some(k=>!listed.has(k)))throw Error('页面与离线模型清单不一致')
 const initial=meshes.filter(name=>/^mesh-(body|chest)-/.test(name))
 if(initial.length!==2||new Set(initial.map(name=>name.split('-')[1])).size!==2)throw Error('缺少或重复首屏模型')
 return {shell,meshes,initial,names}
}

export function reportBytes(html,plan,sizes){
 const sum=names=>names.reduce((total,name)=>{
   const bytes=sizes.get(name)
   if(!Number.isSafeInteger(bytes)||bytes<=0)throw Error('资源无效 '+name)
   return total+bytes
 },0)
 const first=sum([html,...plan.initial])
 return {html,page:sum([html]),initialModels:sum(plan.initial),first,allModels:sum(plan.meshes),
   offline:sum(plan.names),remainingMB:5000000-first,remainingMiB:5*1024*1024-first,files:Object.fromEntries(sizes)}
}
