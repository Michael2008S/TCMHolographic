import {routeIntent,spoken} from './navigation.js'
import {choices} from './director.js'

const actions=new Map(Object.entries({
 放大:'plus',缩小:'minus',复位:'reset',重置:'reset',正面:'front',背面:'rear',侧面:'side',
 旋转:'rotate',停止旋转:'still',暂停:'pause',继续:'resume',继续播放:'resume',下一条:'next',上一条:'prev',
 开启透视:'透视',关闭透视:'关闭',骨骼肌肉:'骨骼肌肉',内脏观察:'内脏观察',血管走行:'血管走行',
 手部:'hand',头面:'face',胸腔:'chest',腹部:'abdomen',足部:'foot',回到首页:'home'
}))
export function command(text){
 const q=spoken(text).replace(/^(显示|查看|切换到|转到|放大到)/,'')
 if(actions.has(q))return actions.get(q)
 const intent=routeIntent(text)
 if(intent)return (intent.play?'play:':'show:')+intent.route.id
 const choice=choices(text)[0]
 if(!choice)return null
 if(['organ','add','fork','plan'].includes(choice.op))return choice
 return ({previous:'prev',back:'rear'})[choice.op]||choice.op
}
export function commandPanel(run,interrupt){
 const $=id=>document.getElementById(id)
 const mic=$('talk'),modal=$('commands'),status=$('commandStatus')
 const stop=()=>{if(mic.dataset.command){$('cancelMic').click();delete mic.dataset.command}}
 const send=text=>{
  stop()
  const action=command(text)
  if(!action){status.textContent='未识别指令「'+text+'」，请改用下方示例。';return}
  modal.close()
  run(action)
 }
 $('commandBtn').onclick=()=>{
  interrupt()
  status.textContent='点击开始后说一句指令，识别成功会立即执行。仅使用本机听写。'
  $('commandText').value=''
  modal.showModal()
 }
 $('listenCmd').onclick=()=>{
  if(mic.getAttribute('aria-pressed')==='true'&&mic.dataset.command){mic.click();return}
  stop()
  mic.dataset.command='1'
  mic.click()
 }
 mic.addEventListener('commandText',e=>{if(modal.open)send(e.detail)})
 mic.addEventListener('commandStatus',e=>{if(modal.open)status.textContent=e.detail||'已停止听写。'})
 new MutationObserver(()=>{
  $('listenCmd').textContent=mic.getAttribute('aria-pressed')==='true'?'停止听写':'开始听写'
 }).observe(mic,{attributeFilter:['aria-pressed']})
 const pack=$('installSpeech')
 const updatePack=()=>{$('cmdPack').hidden=pack.hidden;$('cmdPack').disabled=pack.disabled}
 new MutationObserver(updatePack).observe(pack,{attributes:true,attributeFilter:['hidden','disabled']})
 $('cmdPack').onclick=()=>pack.click()
 $('cmdClose').onclick=()=>modal.close()
 modal.onclose=stop
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&modal.open)modal.close()})
 $('cmdForm').onsubmit=e=>{e.preventDefault();send($('commandText').value)}
 for(const text of ['放大','缩小','转到背面','查看手部','血管走行','关闭透视','播放肺经','下一条','暂停','继续','复位','回到首页']){
  const btn=document.createElement('button')
  btn.textContent=text;btn.onclick=()=>send(text)
  $('cmdList').append(btn)
 }
}
