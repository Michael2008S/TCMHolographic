// Review source changes separately from non-executable add-on data. Only
// repository-owned tests can run. No commands or file names come from a pack.
import {spawnSync} from 'node:child_process'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {serviceInputs} from './service-files.mjs'
import pkg from '../package.json' with {type:'json'}

const profiles={
 adapter:{
   title:'模型适配器',
   files:['src/pocket.js','src/director.js','src/chatKnowledge.js','src/deepseekPanel.js','src/teacherPanel.js','tools/chat.mjs','tools/deepseek-settings.mjs','tools/planner.mjs','tools/models.mjs','tools/Match.swift','runtime/inference.mjs','runtime/package-lock.json'],
   tests:['providerCheck','deepseek-settings','flash','models','teacher','roadmapAI','director','pocket'],
   tasks:[
     '核对服务地址、请求字段与用户选择。用虚构输入检查离线、取消、超时和不可用时的回退。',
     '追踪密钥、日志、对话历史和统计。确认测试凭据、真实凭据、个人记录不会混入输出。',
     '以未知镜头、错误引用和诊疗问题复验拒绝与来源边界。核对模型、权重、部署方式和再分发许可。',
     '需要联网或计费的检查单独取得授权，并记录服务商、版本、测试用量与结果。'
   ]
 },
 speech:{
   title:'语音与听写引擎',
   files:['src/voice.js','src/dictationLanguage.js','src/neuralVoice.js','src/macMic.js','tools/Dictate.swift','tools/dictation.mjs','speech/host.mjs','speech/engine.mjs','speech/setup.mjs','speech/terms.mjs','speech/package-lock.json'],
   tests:['speech','serviceFiles','lecture','dictationLanguage'],
   tasks:[
     '记录音色、模型和授权依据，核对设备上实际运行的后端、下载大小与可离线范围。',
     '拒绝麦克风后仍可键入。用虚构语句检查停止、切后台、关窗、断网和权限撤回后的录音及临时文件。',
     '检查经穴和方药读音、不同语速、停止与卡顿时的字幕回退。区分系统语音、离线引擎与浏览器提供的语音服务。',
     '真机检查首次启动、低磁盘空间、安装失败回退与卸载。保留经授权的脱敏结果，不附原始音频。'
   ]
 }
}
const args=process.argv.slice(2)
if(args.length>1||args.some(k=>!Object.hasOwn(profiles,k)))throw Error('可指定 adapter 或 speech，也可不传参数检查两类。')
const inputs=await serviceInputs()
const target='release/review/'
await mkdir(target,{recursive:true})
for(const key of args.length?args:Object.keys(profiles)){
 const {title,files,tests,tasks}=profiles[key]
 const cases=tests.map(name=>'tests/'+name+'.test.mjs')
 const paths=[...new Set([...files,...cases,'tools/serve.mjs','tools/review-engines.mjs','package-lock.json'])].sort()
 for(const file of files){
   if(/^(?:tools|speech|runtime)\/.+\.mjs$/.test(file)&&file!=='speech/setup.mjs'&&!inputs.includes(file))throw Error('服务缺少运行依赖 '+file)
 }
 async function fingerprint(){
   const h=createHash('sha256')
   for(const file of paths)h.update(file+'\0').update(createHash('sha256').update(await readFile(file)).digest())
   return h.digest('hex')
 }
 const before=await fingerprint()
 const env={GUANLUO_MOCK_ONLY:'1'}
 for(const k of ['PATH','SystemRoot','TEMP','TMP','TMPDIR'])if(process.env[k])env[k]=process.env[k]
 const result=spawnSync(process.execPath,['--test',...cases],{env,stdio:'inherit',timeout:120000})
 if(result.status!==0)throw Error(title+'自动检查失败，未生成本轮核对单。')
 if(await fingerprint()!==before)throw Error('检查期间源文件发生变化，请重新运行。')
 const lines=['# 观络 '+pkg.version+' · '+title+'变更核对单','',
   '自动检查通过。日期 '+new Date().toISOString().slice(0,10)+' UTC。人工核对尚未开始。本单仅覆盖下列代码与模拟用例。','',
   '文件清单摘要（SHA-256） `'+before+'`','',
   '## 人工核对','',...tasks.map(s=>'- [ ] '+s),'',
   '记录环境、版本、复核角色、证据位置和未解决问题。请另存填写后的副本，重新生成会更新空白表。','',
   '## 自动检查及所列代码','', '`npm run review:engines -- '+key+'`','',...paths.map(s=>'- `'+s+'`'),'']
 await writeFile(target+key+'.md',lines.join('\n'))
 console.log('生成',target+key+'.md',before.slice(0,12))
}
