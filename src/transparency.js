import {configureSymbol,theoryMenu} from './theory.js'
import {channels,codes,colors} from './routes.js'
export const groups=[
 ['skin','体表',[]],
 ['muscle','肌肉','torso upper lower forearm calf palm sole ocular diaphragm'.split(' ')],
 ['bone','骨骼','ribs spine pelvis arms legs skull jaw hands feet'.split(' ')],
 ['vessel','血管','vessels arteries veins armFlow legFlow'.split(' ')],
 ['nerve','脑与局部神经','brain nerves orbital'.split(' ')],
 ['organ','内脏与眼','heart lungs airway liver gall digestive spleen pancreas small colon kidneys bladder eyes iris'.split(' ')]
]
export const presets={'综合透视':[16,9,34,89,85,78],'骨骼肌肉':[9,34,100,0,0,0],'血管走行':[10,0,12,100,0,12],'内脏观察':[12,0,8,0,0,100]}
export const tissue=Object.fromEntries(groups.flatMap(([id,,keys])=>keys.map(k=>[k,id])))
export const levels=name=>Object.fromEntries(groups.map(([k],i)=>[k,presets[name][i]/100]))
export function routeLayers(choice,mode,id,layers,home){
 if(choice==='none')return []
 if(choice==='all')return codes
 if(choice==='twelve')return codes.slice(0,12)
 if(Object.hasOwn(channels,choice))return [choice]
 if(mode==='route')return [id]
 if(mode==='all')return home?['LU']:codes.slice(0,layers.central?14:12)
 if(mode==='tropism')return layers.codes
 return []
}
const routeChoice={auto:'跟随当前页面',none:'隐藏经络',all:'十四经脉',twelve:'十二经脉',...Object.fromEntries(codes.map(k=>[k,channels[k].name]))}
function meridians(state,defaults){
 const choice=state.meridian||'auto'
 const shown=choice==='auto'?defaults:routeLayers(choice)
 const options=Object.entries(routeChoice).map(([id,name])=>`<option value="${id}" ${id===choice?'selected':''}>${name}</option>`).join('')
 const keys=shown.map(k=>`<span style="--swatch:${colors[channels[k].index]}">${channels[k].name}</span>`).join('')
 return `<section class="tradition">
 <label>经络图层<select id="pathLayer">${options}</select></label>
 <div class="layerLegend">${keys||'当前未显示经络'}</div>
 <small>彩线为传统经脉体表示意。颜色只区分路线，浅色段为遮挡提示。</small></section>`
}
export function mountLayers(root,current,update,defaults=[],tools={}){
 let state=current
 const box=document.createElement('section')
 box.className='xray'
 function draw(){
  box.innerHTML='<button id="xraySwitch" aria-pressed="'+!!state+'">'+(state?'退出多层透视':'多层透视')+'</button>'
  if(!state)return
  box.innerHTML+=theoryMenu(state)+meridians(state,defaults)+'<div>'+Object.keys(presets).map(n=>'<button data-preset="'+n+'">'+n+'</button>').join('')+'</div>'+
   groups.map(([id,label])=>'<label>'+label+'<input type="range" data-density="'+id+'" aria-label="'+label+'不透明度" value="'+Math.round(state[id]*100)+'" min="0" max="100"><output>'+Math.round(state[id]*100)+'%</output></label>').join('')+
   '<small>百分比表示各层不透明度。解剖参照只包含部分结构，跨模型配准待复核。</small>'
 }
 box.onclick=e=>{
  if(e.target.id==='symbolAbout')return tools.about()
  if(e.target.id==='symbolFit')return tools.fit()
  if(e.target.id==='xraySwitch')state=state?null:levels('综合透视')
  else if(e.target.dataset.preset)state={...state,...levels(e.target.dataset.preset)}
  else return
  update(state);draw()
 }
 box.onchange=e=>{
  const {id,value}=e.target
  if(id==='pathLayer')state.meridian=value
  else if(id==='symbolLayer')configureSymbol(state,value,matchMedia('(prefers-reduced-motion: reduce)').matches)
  else return
  update(state);draw();box.querySelector('#'+id).focus({preventScroll:true})
 }
 box.oninput=e=>{
  const key=e.target.id==='symbolPower'?'ink':e.target.dataset.density
  if(!key)return
  state[key]=Number(e.target.value)/100
  e.target.nextElementSibling.textContent=e.target.value+'%'
  update(state)
 }
 root.prepend(box);draw()
}
