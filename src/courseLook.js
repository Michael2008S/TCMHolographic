import {mountStop} from './courseStop.js'
import {word} from './timeWords.js'

// Editorial prompts refer only to existing scenes and citations. Bridge
// indices follow the forward catalogue even when the reader goes backwards.
const prompts={
 cage:[
   [1,0,'盯住肋骨下缘。比较时镜头会跟着弧顶移动吗？','Look at the lower ribs. Will the camera follow the dome?',
    '镜头固定','Fixed camera','镜头跟随','Tracking camera','用同一根肋骨作参照，再看弧顶。','Use the same rib as a landmark and compare the dome.'],
   [0,1,'和开始相比，弧顶的位置怎样变了？','How does the dome compare with the first view?',
    '更高','Higher','更低','Lower','对照两次定格，看金色弧顶的高度。','Compare the height of the gold dome at the two stops.'],
   [1,1,'回到呼气末，金色弧顶往哪里走？','Back at the end of exhalation, which way does the gold dome go?',
    '继续向下','Further down','回到上方','Up again','再看吸气末，分清形变与转动镜头。','Compare with the end of inhalation and distinguish shape change from camera rotation.']
 ],
 pulmonary:[
   [1,1,'比较前先认颜色，金色的是哪一叶？','Before comparing, which lobe is gold?',
    '右肺上叶','Upper right','左肺上叶','Upper left','沿选中肺叶的外缘看，保持同一视角。','Follow the selected lobe’s outer edge from the same viewpoint.'],
   [0,0,'同一条边向哪边展开？','Which way does the same edge expand?',
    '向外','Outwards','向内','Inwards','请用同一侧胸廓作参照。','Use the same side of the chest as a reference.'],
   [1,0,'画面能否说明每一叶各自的通气量？','Can this show the ventilation of each lobe?',
    '不能','No','能','Yes','五叶共用一组演示变化，回看另一阶段的外缘。','The five lobes share a demonstration transform. Compare the outline at the other stop.']
 ],
 cardiac:[
   [2,0,'先看两片瓣叶。此幅画成什么样？','Look at the two leaflets. How are they shown?',
    '合拢','Closed','分开','Apart','用同一视角对照充盈定格。','Compare with the filling frame from the same angle.'],
   [2,1,'单看这一幅，能看到其他瓣膜吗？','Can you see the other valves in this isolated view?',
    '都看得到','All are visible','只见二尖瓣','Only the mitral valve','对照充盈时的二尖瓣，其他瓣膜没有出现在单看画面中。','Compare the mitral valve during filling. Other valves are outside this isolated view.'],
   [1,0,'和关闭定格相比，两片瓣叶怎样了？','Compared with the closed frame, how have the leaflets moved?',
    '分开','Apart','合拢','Together','注意两片瓣叶的边缘，镜头方向保持不变。','Watch the edges of both leaflets. The camera direction remains fixed.'],
   [2,1,'回到射血，和最初那幅的开合相同吗？','Back at ejection, does it match the opening frame?',
    '不同','No','相同','Yes','开头和结尾使用同一定格。对照中间的充盈幅。','The first and last stops match. Compare them with the filling view.']
 ],
 'wrist-bridge':[
   [5,1,'原句中哪一个词能和食指对读？','Which term in the quotation goes with the index finger?',
    '大指','大指 · Thumb','次指','次指 · Index finger','从腕后两线移到食指端。留意原句没有写商阳。','Move from the wrist lines to the index fingertip. The passage does not name Shangyang.'],
   [0,0,'这两句原文写了“列缺”吗？','Do these two quotations name Lieque?',
    '没有','No','写了','Yes','从 LU7 的标记回看腕后两句。穴位由编者选来对照。','Move from LU7 to the wrist passages. The point is an editorial choice.'],
   [3,1,'收起经线后，哪个轮廓仍在另一幅对照图里？','Which outline remains when the channel line is removed?',
    '只有手腕','Wrist only','肺','Lung','从肺经和肺的同屏图转到肺与大肠两个轮廓。','Switch from the channel with its lung outline to the two organ outlines.'],
   [2,0,'同屏的两种轮廓用来读什么？','What are the two outlines shown together for?',
    '传统表里关系','A traditional pairing','实体管道','A physical duct','从两个轮廓回到肺经和肺。读 G31 时先看资料箭头。','Return to the Lung channel and lung. Check the recorded arrow for G31.'],
   [3,1,'从大肠查回大肠经，会改写 G30 的方向吗？','Does tracing back to the Large Intestine channel reverse G30?',
    '会','Yes','不会','No','收起经线再看两种轮廓，区分查阅次序和资料方向。','Hide the channel and compare the two outlines. Distinguish reading order from record direction.'],
   [0,0,'商阳所在的这一端，对应哪根手指？','Which fingertip is shown at Shangyang?',
    '食指','Index finger','拇指','Thumb','从 LI1 回看两句，看哪一句提到次指。','Move from LI1 back to the two lines and find 次指.']
 ]
}
export function lookTitles(lang){
 return Object.entries(prompts).flatMap(([key,rows])=>rows.map(([, ,cn,en],step)=>({key,step,question:word(cn,en,lang)})))
}
export function courseLook(lesson,i){
 const {id,steps,reverse,lang}=lesson
 const index=n=>reverse?steps.length-1-n:n
 const [other,answer,cn,en,a,b,c,d,how,hint]=prompts[id][index(i)]
 const w=(s,t)=>word(s,t,lang)
 return {to:index(other),answer,question:w(cn,en),choices:[w(a,b),w(c,d)],hint:w(how,hint)}
}

export function mountCourseLook(root,lesson,{jump,pause,refs}){
 const w=(cn,en)=>word(cn,en,lesson.lang)
 let current,returnTo
 function add(tag,text,id,handler){
   const el=document.createElement(tag)
   if(id)el.id=id
   el.textContent=text
   if(handler)el.onclick=handler
   root.append(el)
   return el
 }
 function openAt(index){
   jump(index)
   root.open=true
   root.querySelector('summary').focus()
 }
 function render(i,moving){
   // Do not leave a hold question visible during interpolation.
   const slot=i+'/'+moving
   if(current===slot)return
   current=slot
   root.replaceChildren()
   root.open=false
   returnTo=undefined
   const label=n=>w('第 '+(n+1)+' 幅','Step '+(n+1))+' · '+lesson.steps[n].label
   add('summary',w('看图答一问 · 来回对照','Look and compare'))
   if(moving){
     add('p',w('两幅之间只看变化。到定格后再答。','Watch the transition. Answer at a stop.'))
     add('button',label(i),'lookStop',()=>openAt(i))
     add('button',label(i+1),'lookNextStop',()=>openAt(i+1))
     add('small',w('选择一个定格后才能交给同伴。','Choose a stop before sharing.'))
     return
   }
   const {question,choices,answer,hint,to}=courseLook(lesson,i)
   const step=lesson.steps[i]
   add('small',w('编者提问 · 不计分，不保存','Editorial prompt · No score or record'))
   add('h4',question,'lookQuestion')
   for(const [k,choice] of choices.entries()){
     const b=add('button',choice,'lookChoice'+k,()=>{
       pause()
       root.querySelectorAll('[aria-pressed]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)))
       reply.textContent=(k===answer?w('和本幅一致。','Matches the view. '):w('再看一眼。','Look again. '))+step.text
     })
     b.setAttribute('aria-pressed','false')
   }
   const reply=add('p','','lookReply')
   reply.setAttribute('role','status')
   add('p',hint,'lookHint')
   if(step.arrows)add('small',step.arrows.join('\n'),'lookDirection')
   const pair=add('button',w('对照 ','Compare ')+label(to),'lookPair',()=>{
     const back=returnTo??i
     const there=returnTo??to
     openAt(there)
     if(back===i){
       returnTo=i
       root.querySelector('#lookPair').textContent=w('回到 ','Back to ')+label(i)
     }
   })
   pair.setAttribute('aria-controls','courseModel')
   add('button',w('查本幅依据','Check sources'),'lookSource',()=>{
     pause()
     refs.open=true;refs.querySelector('summary').focus()
   })
   if(lesson.kind==='motion')mountStop(root,lesson,i,to,pause)
 }
 return render
}
