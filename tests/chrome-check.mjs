// Never try launching Chrome to find out whether Codex is sandboxed.
// Network restrictions can remain in effect even outside the app sandbox.
export function requireChromeHost(env=process.env){
 if(env.CODEX_SANDBOX)throw Error('已阻止沙箱内启动 Chrome。请在沙箱外运行浏览器测试，沙箱内可使用 npm run test:quick。')
}

export function preflightChrome(plan,probe,env=process.env){
 if(!(plan.mode==='full'||plan.mode==='frames'||plan.compat||plan.sample||plan.keys?.length))return
 requireChromeHost(env)
 try{probe()}
 catch(error){throw Error('Chrome 启动或隔离预检查失败，已停止本轮测试，不再重复启动。',{cause:error})}
}
