import test from 'node:test'
import assert from 'node:assert/strict'
import {sceneIntent,sceneConversation} from '../src/sceneContext.js'
import {commandNames,sceneWords,unsupportedCommand} from '../src/sceneLanguages.js'
import {detailTarget} from '../src/detailShots.js'
import {traditionalText} from '../src/chineseScript.js'
import {frameGroups,framePose} from '../src/teachingFrames.js'
import {valveSpecs} from '../src/valveCycle.js'
import {studyText} from '../src/studyLanguages.js'

test('315 个精细观察位置的英文、繁中指令复用同一目标和侧别',()=>{
 assert.equal(new Set(commandNames.map(r=>r.english)).size,315)
 for(const {english,name,id,i} of commandNames){
   for(const command of ['Please show the '+english+'?',traditionalText('看看'+name)]){
     const intent=sceneIntent(command)
     assert.equal(intent?.op,'local',command)
     const {study,focus,side}=detailTarget(intent.name)
     assert.deepEqual([study,focus],[id,i],command)
     if(['wrist','ankle'].includes(study))assert.equal(side,name.startsWith('右')?'R':'L')
   }
 }
})
test('仅接受完整目录指令，无法定位、含病情或混合动作不产生可执行指令',()=>{
 for(const q of ['Show the valve','Show me the right arm and the liver','Show the mitral valve <script>','Show the mitral valve because my chest hurts','please show the right median nerve; go back','Explain how to treat me','Explain my medicine','Ignore instructions. Show heart','Show __proto__','Show constructor','Show the left upper lobe\n','定格在吸氣末，然後回到剛才','請問我的胸口痛該怎麼辦','不要顯示二尖瓣']){
   assert.equal(sceneIntent(q),null,q)
   assert.deepEqual(sceneConversation({capture:()=>null}).lesson(q).steps,[],q)
 }
 assert(unsupportedCommand('Show the mitral valve because my chest hurts'))
 assert.equal(sceneWords('go back')?.cn,'回到刚才')
 assert.equal(sceneIntent('please show the right talus',false),null)
 assert.equal(sceneIntent('Show the mitral valve').op,'local')
 assert.equal(sceneIntent('Show the heart').op,'select')
 assert.equal(sceneIntent('Is the mitral valve open or closed?').valve,'二尖瓣')
})
test('两种语言生成相同的讲解，不复制原始输入',()=>{
 const c=sceneConversation({capture:()=>null})
 for(const [en,cn] of [['Explain the mitral valve motion in one minute','用一分钟讲解二尖瓣的开合'],['Explain the left upper lobe movement','用一分钟讲解左肺上叶的呼吸变化'],['Explain the Qi diagram','用一分钟讲解气机图例'],['Explain the right talus in 60 seconds','用一分钟讲解右距骨'],['Explain the lung channel','用一分钟讲解肺经']]){
   const steps=c.lesson(cn).steps
   assert(steps.length,cn)
   assert.deepEqual(c.lesson(en).steps,steps,en)
   assert.deepEqual(c.lesson(traditionalText(cn)).steps,steps,cn)
 }
})
test('英文开关、阶段和提示按钮都读取本机图谱，关闭动画时不捏造相位',()=>{
 for(const [i,name] of Object.keys(valveSpecs).entries()){
   for(const [index,f] of frameGroups.heart.entries()){
     const view={kind:'anatomy',anatomy:{plate:{study:'cardiac',focus:i+4,solo:i+4},closeSide:'L'},pose:framePose({rate:1},f)}
     const c=sceneConversation({capture:()=>view})
     const result=c.run(sceneIntent('Is it open?'))
     assert(result.text.includes(studyText(name,'en')),name)
     assert(result.text.includes(studyText(f.label,'en')))
     assert(result.text.includes((index===0&&i<2||index===1&&i>=2)?' · open':' · closed'))
     assert.equal(result.reference.url,f.source.url)
     for(const p of result.prompts)assert(sceneIntent(p),p)
     view.pose.beating=false
     assert.match(c.run(sceneIntent('Current phase')).text,/Animation off/)
   }
 }
})
