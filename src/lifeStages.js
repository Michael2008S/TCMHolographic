// Curated reading sequence, not an age input or a personal assessment.
// Subjects without an age-specific mesh always name the missing detail.
export const stages=[
 {
   stage:'婴儿期',topic:'颅骨与囟门',aliases:['婴幼儿','新生儿','婴儿','囟门'],
   question:'宝宝的头骨间为什么留有空隙？',
   text:'婴儿的颅骨由多块骨组成。颅缝连接这些骨块，骨块间尚未闭合的柔软区域叫囟门。这些结构为脑的生长留出空间。',
   title:'颅骨与脑',ids:['skull','brain'],other:{title:'脑',ids:['brain']},
   prompt:'从侧面转到头顶，观察颅骨围绕脑的位置。成人模型没有画出婴儿的囟门。',
   check:'囟门位于哪里？',choices:['颅骨之间','脑的内部'],answer:0,
   reason:'囟门在颅骨之间，覆盖着软组织。这里只看位置，不能用图判断闭合时间。',
   source:['MedlinePlus · 颅缝与囟门','https://medlineplus.gov/ency/article/002320.htm']
 },
 {
   stage:'儿童期',topic:'长骨和生长板',aliases:['孩子','儿童','学龄期','生长板'],
   question:'手臂的长骨从哪里长长？',
   text:'儿童和青少年的长骨两端附近有一片生长组织，叫生长板。它参与决定骨长成后的长度和形状。骨骼成熟后，生长板会逐渐被骨组织替代。',
   title:'上肢长骨',ids:['arms'],other:{title:'前臂肌与长骨',ids:['arms','forearm']},
   prompt:'找到从肩到肘的长骨，沿骨干找到两端。成人模型仅标明骨的外形，没有单独显示生长板。',
   check:'生长板通常靠近长骨的哪一部分？',choices:['骨干正中','骨的两端'],answer:1,
   reason:'生长板位于长骨两端附近。图中的成人骨长不能用来预测孩子的身高。',
   source:['NIAMS · 生长板','https://www.niams.nih.gov/health-topics/growth-plate-injuries']
 },
 {
   stage:'青春期',topic:'困意和生物钟',aliases:['青少年','少年','青春期睡眠','晚睡'],
   question:'为什么许多少年更晚才感到困？',
   text:'生物钟的节奏会随年龄改变。许多青少年的褪黑素分泌时间和高峰比儿童更晚，偏好的入睡时间也可能推迟。每个人的情况都不同。',
   title:'眼与脑',ids:['eyes','iris','brain'],other:{title:'眼与眼外肌',ids:['eyes','iris','ocular']},
   prompt:'从侧面看眼和脑的位置。光信号会参与生物钟的调节。图上看不到信号传递或褪黑素水平。',
   check:'只看钟表时间能知道一个人是否困倦吗？',choices:['可以','不能'],answer:1,
   reason:'困意还受清醒时长和光照等因素影响。年龄段只能描述群体趋势。',
   source:['NHLBI · 睡眠与生物钟','https://www.nhlbi.nih.gov/health/sleep-deprivation/body-clock']
 },
 {
   stage:'成年早期',topic:'骨的更新',aliases:['青年期','成年','成年期','成年人','骨重塑'],
   question:'长高结束后，骨头还会变化吗？',
   text:'骨是不断更新的活组织。破骨细胞清除一部分旧骨，成骨细胞再形成新骨。这个过程叫骨重塑。健康的年轻成人，通常两者的量大致平衡。',
   title:'手骨',ids:['hands'],other:{title:'手骨与手内肌',ids:['hands','palm']},
   prompt:'放大掌骨，比较几根骨的形状。骨重塑发生在微观尺度，旋转这只手只能观察外形。',
   check:'骨重塑包括什么？',choices:['清除旧骨和形成新骨','只有长骨变长'],answer:0,
   reason:'即便骨的外形变化不明显，组织也在持续更新。不能从这幅图读出骨密度。',
   source:['NIAMS · 骨和骨重塑','https://www.niams.nih.gov/health-topics/what-bone']
 },
 {
   stage:'中年期',topic:'眼睛的调焦',aliases:['中年','老花','老视','调焦','晶状体'],
   question:'为什么看小字时会想拿远一些？',
   text:'随着年龄增长，眼内晶状体会逐渐变硬，弹性降低，近处的物体就更难对焦。这样的调节变化常在中年开始被注意到，称为老视。',
   title:'眼球与眼眶',ids:['skull','eyes','iris'],other:{title:'眼球外形',ids:['eyes','iris']},
   prompt:'从眼眶找到眼球，转到侧面看它的位置。当前图层显示巩膜和虹膜，没有晶状体或光路模拟。',
   check:'刚才讲的调焦变化涉及哪一部分？',choices:['眼眶骨','晶状体'],answer:1,
   reason:'晶状体参与聚焦。看近模糊的原因可能不同，专题不能判断个人视力问题。',
   source:['NEI · 老视','https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/presbyopia']
 },
 {
   stage:'老年期',topic:'关节与活动',aliases:['老年','老年人','长者','老龄','关节软骨'],
   question:'关节为什么可能变得不如以前灵活？',
   text:'在膝关节等部位，软骨和关节液参与缓冲。随着年龄增长，软骨可能发生变化，关节液可能减少。关节活动的变化程度因人而异。',
   title:'膝部与下肢骨',ids:['legs'],other:{title:'下肢骨与小腿肌',ids:['legs','calf']},
   prompt:'沿大腿骨向下找到膝部，从侧面观察两段骨的相对位置。模型没有演示软骨磨损或关节液变化。',
   check:'图上两块骨之间的距离能说明软骨状况吗？',choices:['不能','能'],answer:0,
   reason:'这里展示一个参考模型的骨性结构，无法反映某个人的关节状况。',
   source:['MedlinePlus · 骨、肌肉和关节随年龄的变化','https://medlineplus.gov/ency/article/004015.htm']
 }
]

export function lifePage(){
 return `<section id="lifePage">
   <h3>身体在一生中怎样变化？</h3>
   <p>每个阶段选一个问题。所有画面沿用同一成人参考模型，只看位置与外形。无需填写年龄。</p>
   <div class="lifeChoices">${stages.map((s,i)=>`<button data-life="${i}"><small>0${i+1}</small>
    <span>${s.stage} · ${s.topic}</span><b>${s.question}</b></button>`).join('')}</div>
   <p class="almanacNote">阶段名称方便浏览。发育与年龄变化有个体差异，不能用来评估自己或家人。</p>
 </section>`
}

export function lifeLesson(s,alt){
 return `<p class="lifeText">${s.text}</p>
   <p class="lifeTask"><strong>对照成人模型</strong>　${s.prompt}</p>
   <button id="lifeSwap">${alt?'回看':'对照'} · ${alt?s.title:s.other.title}</button>
   <fieldset class="lifeQuiz"><legend>想一想 · ${s.check}</legend>
    ${s.choices.map((c,j)=>`<button data-answer-life="${j}" aria-pressed="false">${c}</button>`).join('')}
    <p aria-live="polite" role="status"></p>
   </fieldset>`
}
export function bindLifeQuiz(panel,s,selected){
 const buttons=panel.querySelectorAll('[data-answer-life]')
 const output=panel.querySelector('.lifeQuiz [role=status]')
 function choose(index){
   const right=index===s.answer
   for(const [i,option] of buttons.entries())option.setAttribute('aria-pressed',String(i===index))
   output.textContent=(right?'答对了。':'再想一想。')+s.reason
 }
 for(const [i,b] of buttons.entries())b.onclick=()=>choose(i)
 if(buttons[selected])choose(selected)
}
