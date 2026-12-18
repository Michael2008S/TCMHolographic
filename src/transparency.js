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
export function mountLayers(root,current,update){
 let state=current
 const box=document.createElement('section')
 box.className='xray'
 function draw(){
  box.innerHTML='<button id="xraySwitch" aria-pressed="'+!!state+'">'+(state?'退出多层透视':'多层透视')+'</button>'
  if(!state)return
  box.innerHTML+='<div>'+Object.keys(presets).map(n=>'<button data-preset="'+n+'">'+n+'</button>').join('')+'</div>'+
   groups.map(([id,label])=>'<label>'+label+'<input type="range" data-density="'+id+'" aria-label="'+label+'不透明度" value="'+Math.round(state[id]*100)+'" min="0" max="100"><output>'+Math.round(state[id]*100)+'%</output></label>').join('')+
   '<small>各层为配准示意，神经仅含部分结构。点击模型外的空白处收起。</small>'
 }
 box.onclick=e=>{
  if(e.target.id==='xraySwitch')state=state?null:levels('综合透视')
  else if(e.target.dataset.preset)state=levels(e.target.dataset.preset)
  else return
  update(state);draw()
 }
 box.oninput=e=>{
  state[e.target.dataset.density]=Number(e.target.value)/100
  e.target.nextElementSibling.textContent=e.target.value+'%'
  update(state)
 }
 root.prepend(box);draw()
}
