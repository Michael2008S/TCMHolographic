import {exercise,checkExercise,formulas,pathways,compareFormulas} from './study.js'
import {nodes,edges,sources} from './graph.js'
import {graphEvidence} from './graphPanel.js'
import {herbs} from './herbs.js'

const name=id=>nodes.get(id).name
const names=ids=>ids.map(name).join('、')||'无'
const tabs=(items,key,attr)=>'<div class="tabs">'+Object.entries(items).map(([id,v])=>
  `<button data-${attr}="${id}" class="${key===id?'selected':''}" aria-pressed="${key===id}">${v.name}</button>`).join('')+'</div>'
const link=id=>`<a href="${sources[id].url}" rel="noreferrer" target="_blank">${sources[id].locator} ↗</a>`

export function formulaState(id='sjzt'){
 const group=0
 return {id,group,focus:formulas[id].groups[group].ids[0],compare:null}
}
export function formulaView({id,group,focus,compare}){
 const f=formulas[id],g=f.groups[group],keys=Object.keys(f.roles)
 const [common,onlyA,onlyB]=compare?compareFormulas(id,compare):[[]]
 const active=compare?common:g.ids
 const points=keys.map((k,i)=>{
   const a=(i*2/keys.length-(keys.length===2?0:.5))*Math.PI
   return [50+38*Math.cos(a),50+38*Math.sin(a)]
 })
 let paths='',pins=''
 keys.forEach((k,i)=>{
   const [x,y]=points[i],hot=active.includes(k)
   paths+=`<line x1="50" y1="50" x2="${x}" y2="${y}" class="${hot?'lit':''}"/>`
   pins+=`<button data-ingredient="${k}" aria-pressed="${k===focus}" style="left:${x}%;top:${y}%" class="${hot?'lit':''}"><b>${name(k)}</b><small>${f.roles[k]}</small></button>`
 })
 const diagram=`<div class="dispensary">
   <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="38"/><circle cx="50" cy="50" r="29"/>${paths}</svg>
   <div class="recipe"><small>${keys.length} 味</small><b>${f.name}</b><small>${compare?'同名 '+common.length+' 味':f.theme}</small></div>${pins}</div>
   <div class="mapKey"><i></i>${compare?'两方同名':'当前配伍'}　<i></i>选中药材　·　点药名查看</div>`
 const groups=f.groups.map((r,i)=>`<button data-group="${i}" aria-pressed="${!compare&&i===group}">${r.title}</button>`).join('')
 const pair=Object.keys(formulas).filter(k=>k!==id).map(k=>
   `<button data-compare="${k}" aria-pressed="${compare===k}">${name(k)}</button>`).join('')
 const detail=compare?`<h3>${f.name} × ${name(compare)}</h3><p>同名　${names(common)}</p>
   <p>仅${f.name}　${names(onlyA)}</p><p>仅${name(compare)}　${names(onlyB)}</p>
   <small>按所列名称比较，不能据此加减、替换或推断疗效。</small>`:
   `<h3>${names(g.ids)}</h3><p>${g.text}</p>`
 const info=tabs(formulas,id,'recipe')+`<section class="study">
   <div class="switches">${groups}</div><div class="studyText" aria-live="polite">${detail}</div>
   <div class="studyRow"><strong>${name(focus)}　·　${f.roles[focus]}</strong>${herbs[focus]?`<button data-trace="${focus}">归经演示 →</button>`:'<small>暂无归经动画</small>'}</div>
   <div class="studyRow"><span>与另一方对照</span><div class="switches">${pair}</div></div>
   <p class="note">${f.edition}</p>
   <div class="studyRow"><button data-practice>组方练习 ↗</button><button data-study-graph="${id}">${f.name} · 组成图谱 →</button></div>
   </section>`
 return {diagram,info,title:'方剂配伍',sub:'文献组方　·　'+(compare?'同名药材对照':'点选配伍组或药材'),en:'FORMULA STUDY',prompts:['桔梗汤组成','逍遥散配伍','甘草归经']}
}

export function pathState(id='cough'){
 return {id,branch:0,step:0}
}
const stages=['读线索','追病机','看联系','比异同']
export function pathView({id,branch,step}){
 const p=pathways[id],active=p.branches[branch],label=name(active.id)
 const columns=p.branches.map((b,i)=>{
   const rows=[[b.cue,'资料线索'],[b.theme,b.via],[name(b.id),'病机课']]
   return `<div class="pathLane lane${i}" data-current="${branch===i}">`+
     rows.map(([text,sub],j)=>`<button data-lane="${i}" data-level="${j}" aria-pressed="${branch===i&&step===j}"><small>${j===0?(i?'B':'A')+'　':''}${sub}</small><b>${text}</b></button>`).join('')+'</div>'
 }).join('')
 const diagram=`<div class="branchMap" data-fork="${step===3?'both':branch}">
   <div class="pathRoot">${p.name}</div><div class="fork"></div>
   <div class="lanes">${columns}</div></div><div class="mapKey">由症状回看资料　·　连线表示阅读顺序</div>`
 const steps=stages.map((s,i)=>`<button data-step="${i}" aria-pressed="${step===i}">${i+1} ${s}</button>`).join('')
 const evidence=active.refs.map(ref=>{
   const e=edges.find(item=>item.id===ref)
   return '<button data-edge="'+e.id+'"><b>'+name(e.from)+'　'+e.relation+'　'+name(e.to)+'</b>'+e.id+' ↗</button>'
 }).join('')
 const rows=[
   [active.cue,'这是资料中的伴随表现。先比较另一列的线索，再想一想，为什么两段资料都提到'+p.name+'？'],
   [active.theme+' · '+active.via,active.explain],
   [label+'与'+p.name,'按原文方向读下面两条关系，点开可查出处。由表现回查病机时，不能把关联倒过来当作诊断。'],
   ['同一表现，两种思路',p.summary]
 ]
 const recap=p.branches.map((b,i)=>`<button data-lane="${i}" data-level="1"><b>${i?'B':'A'}　${name(b.id)}</b>${b.theme} · ${b.via}</button>`).join('')
 const info=tabs(pathways,id,'symptom')+`<section class="study">
   <div class="switches pickLane">${p.branches.map((b,i)=>`<button data-lane="${i}" aria-pressed="${branch===i}">${i?'B':'A'}　${name(b.id)}</button>`).join('')}</div>
   <div class="switches milestones">${steps}</div>
   <div class="studyText" aria-live="polite"><h3>${rows[step][0]}</h3><p>${rows[step][1]}</p>${step===3?recap:step===2?evidence:''}</div>
   <div class="studyRow"><button data-step="${step-1}" ${step?'':'disabled'}>← 上一步</button>
   <button data-step="${(step+1)%4}">${step===3?'重新推演':stages[step+1]+' →'}</button></div>
   <button class="atlasLink related" data-replay="${active.id}">${label} · 三维演示 →</button>
   <div class="studyRow"><button data-study-graph="${id}">${p.name}图谱 ↗</button><button data-practice>路径自测 ↗</button>${id==='cough'?'<button data-go="cough">咳嗽辨析 →</button>':''}</div>
   <p class="note">${p.scope}。两条路径仅作对读，不能由症状确定病因、证候或用药。</p>
   </section>`
 return {diagram,info,title:'症状推演',sub:p.scope,en:'SYMPTOM PATHWAYS',prompts:['咳嗽有哪些病机','腹泻推演','失眠病机']}
}

export function practiceView(mode,state,open){
 const q=exercise(mode,state.id,state.branch)
 const input=mode==='formula'?'checkbox':'radio'
 open(name(state.id)+(mode==='formula'?' · 组方练习':' · 路径自测'),
   '<form id="practice"><h3>'+q.prompt+'</h3><p>'+q.hint+'</p><div>'+
   q.options.map(id=>'<label><input name="answer" type="'+input+'" value="'+id+'">'+name(id)+'</label>').join('')+
   '</div><button class="atlasLink related" type="submit">核对答案</button><output aria-live="polite"></output></form>')
 const form=document.getElementById('practice')
 const result=form.querySelector('output')
 form.onchange=()=>result.replaceChildren()
 form.onsubmit=e=>{
   e.preventDefault()
   const selected=new FormData(form).getAll('answer')
   if(!selected.length){result.textContent='请先选择一项。';return}
   const {missing,extra}=checkExercise(q,selected)
   const feedback=missing.length||extra.length?
      [missing.length?'漏选　'+names(missing):'',extra.length?'多选　'+names(extra):''].filter(Boolean).join('<br>'):
      '回答正确　'+names(q.correct)
   result.innerHTML='<b>'+feedback+'</b><p>'+q.explain+'</p>'+link(q.source)
   result.scrollIntoView({block:'nearest'})
 }
}

export function studyEvidence(mode,state){
 const {id,compare}=state
 if(mode==='formula')return [id,compare].filter(Boolean).map(k=>{
   const f=formulas[k]
   const refs=edges.filter(e=>e.from===k&&e.relation==='组成含')
   return `<article><h3>${name(k)} · 组成与方解</h3><p>${names(refs.map(e=>e.to))}　${refs.map(e=>e.id).join(' / ')}</p><p>${f.edition}</p>${[f.source,...f.notes].map(link).join('<br>')}</article>`
 }).join('')+'<p>配伍分组用于阅读方解，可有重叠。内容待复核，不用于选药或开方。</p>'
 const p=pathways[id]
 return '<p>从表现回查资料，以下关系保留文献方向。'+p.scope+'。</p>'+p.branches.map((b,i)=>
   `<article><h3>${i?'B':'A'}　${name(b.id)}</h3><p>${b.cue}。${b.explain}</p>${link(b.source)}</article>`).join('')+
   graphEvidence(p.branches.flatMap(b=>b.refs.map(ref=>edges.find(e=>e.id===ref))))
}
