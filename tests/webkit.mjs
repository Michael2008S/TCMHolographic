// Optional macOS smoke test for the offline kit with the system WebKit.
import {execFileSync} from 'node:child_process'
import {mkdir,mkdtemp,readFile,rm} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import assert from 'node:assert/strict'
import {cases} from '../tools/functional-cases.mjs'
import {buildInfo} from '../tools/build-info.mjs'
import pkg from '../package.json' with {type:'json'}

if(process.platform!=='darwin')throw Error('需要 macOS、Swift 和可用的图形桌面。')
const html=await readFile('dist/index.html','utf8')
const {id,version}=buildInfo(html,pkg.version)
const root=resolve('release','GuanLuo-'+version+'-'+id+'-acceptance')
assert((await readFile(join(root,'acceptance/atlas.html'),'utf8'))===html,'请运行 npm run acceptance:bundle 更新材料。')
const steps=[]
const check=(label,condition,action='')=>steps.push({label,action,condition})
const load=(file,condition)=>steps.push({file,label:file,condition})
const narrow='document.documentElement.scrollWidth<=innerWidth+1'
const atlas=()=>load('acceptance/atlas.html',`
 document.querySelector('meta[name=guanluo-build]')?.content==='${id}' &&
 $('#loading')?.hidden && !$('#displayIssue')?.open && !$('#textAtlas')?.open &&
 $('#atlas').width>0 && !!$('#atlas').getContext('webgl2')`)
const ask=text=>`$('#startAsk').click();$('#pocketQuery').value=${JSON.stringify(text)};$('#pocketForm button').click()`

load('index.html',`$('header')?.innerText.includes('${id}') && document.querySelectorAll('article').length===3 && ${narrow}`)
load('acceptance/functional.html',`document.querySelectorAll('article').length===${cases.length} && $('#build')?.innerText==='${id}' && ${narrow}`)
check(cases.length+' 项功能与筛选',"[...document.querySelectorAll('article')].filter(a=>a.getClientRects().length).length===1",
 "select($('article select'),'2');select($('#filter'),'2')")
load('acceptance/index.html',`document.querySelectorAll('#people fieldset').length===5 &&
 document.querySelectorAll('#phones fieldset').length===2 && $('#build')?.innerText==='${id}' && ${narrow}`)
check('虚构试用结果与本页隐私',"$('#result').innerText.includes('完整观察 1 / 5') && localStorage.length===0",
 "for(const k of ['wrist','explain','link','peer'])select($('[data-field='+k+']'),'1')")
check('4.6 同一项需独立确认',`$('.decision')?.dataset.action==='observe' &&
   !$('#downloadReview').hidden && $('#priorities .compare a')?.href.endsWith('/0~hold.inhale') && ${narrow}`,
 "for(const item of [...document.querySelectorAll('[data-field=motion]')].slice(0,2))select(item,'1')")
check('4.6 优先排查设备',"$('.decision')?.dataset.action==='repair' && $('#deviceAdvice')?.innerText.includes('iPhone')",
 "select($('[data-check=ios]'),'2')")
load('review/first-pass.html',"document.querySelectorAll('section').length===5")
load('review/edition/review.html',`document.querySelectorAll('nav button').length===7 &&
 $('article h1')?.innerText==='右正中神经' && $('header')?.innerText.includes('待审样稿') && !!$('canvas') && ${narrow}`)
check('3.8 读本分页',"$('article:not([hidden]) h1').innerText==='二尖瓣' && document.querySelectorAll('canvas').length===1","$('#next').click()")

atlas()
check('3.4 关系镜头',"$('.planCard')?.innerText.includes('G31')",ask('用一分钟讲解肺与大肠的关系'))
check('3.4 双结构标签',`$('#projectTitle').innerText.includes('G31') &&
 [...document.querySelectorAll('.linkedBodyLabel')].filter(b=>b.offsetWidth).length===2`,
 "$('#playPlan').click();$('#projectNext').click();$('#projectNext').click()")

atlas()
check('3.5 观察讲解排版',`document.body.classList.contains('observingScene') &&
 $('#tools').getBoundingClientRect().top>$('#headline').getBoundingClientRect().bottom &&
 $('#observation section.guide').getBoundingClientRect().top>=$('#viewer').getBoundingClientRect().bottom-1`,
 "$('#openObservation').click();$('#observation [data-do=topic1]').click();$('#observation [data-do=present]').click()")
check('3.5 肩颈第二步',"$('#observation h2')?.innerText.includes('颈胸椎')","$('#observation [data-do=next]').click()")

atlas()
check('3.6 指骨讲解',"$('#playPlan')?.offsetWidth>0",ask('用一分钟讲解右手食指远节指骨'))
check('3.6 右侧定位',"$('#projectTitle')?.innerText.includes('右食指远节指骨')","$('#playPlan').click()")
check('3.6 局部精读',"$('#projectTitle').innerText.includes('单独看右食指远节指骨')","$('#projectNext').click()")
check('3.7 旧版右手参照',"$('#sceneURL')?.value.endsWith('/parts/hands/hand/R/-')","$('#shareScene').click();select($('#shareReceiver'),'legacy')")
check('3.6 公开分镜',"$('#sceneURL')?.value.includes('shot/solo/wrist.44/R/')","select($('#shareReceiver'),'exact')")

atlas()
check('3.8 右腕神经',"$('#headline')?.textContent==='右正中神经' && document.querySelectorAll('[data-detail]').length===72","location.hash='#scene/1/study/wrist/R/54/1'")
check('3.8 右肺上叶',"$('#headline')?.textContent==='右肺上叶' && document.querySelectorAll('[data-detail]').length===27","location.hash='#scene/1/study/pulmonary/L/22/0'")
check('3.8 呼吸定格',"$('#airPhase')?.innerText==='吸气末' && $('#pulse').getAttribute('aria-pressed')==='false'",`$('[data-respire="2.4"]').click()`)
check('3.8 瓣膜',"$('#headline')?.textContent==='二尖瓣' && !!$('#valveExplanation')","location.hash='#scene/1/study/cardiac/L/4/1'")
check('3.8 等容定格',"$('#valvePhase')?.innerText==='等容' && $('#valveExplanation')?.innerText.includes('均关')",`$('[data-valve-time="0.385"]').click()`)
check('3.8.1 定格链接',"$('#valvePhase')?.innerText==='射血' && $('#pulse').getAttribute('aria-pressed')==='false'","location.hash='#scene/1/study/cardiac/L/4/1~hold.eject'")
check('3.8.1 定格分享',"$('#sceneURL')?.value.endsWith('~hold.eject')","$('#shareScene').click()")
check('3.8.1 兼容 3.8',"$('#sceneURL')?.value.endsWith('/cardiac/L/4/1')","select($('#shareReceiver'),'v38')")
check('3.8.1 返回定格',"!$('#sceneShare').open","$('#closeShare').click()")
check('3.8 气机图例',"!$('#symbolBar')?.hidden && $('#vitals')?.hidden","location.hash='#scene/1/image/qi'")
check('3.8 传统与现代对照',"$('#qiComparison')?.innerText.includes('一一对应')","$('#symbolKey').click();$('#qiContrast').click()")

atlas()
check('3.9 本机动作',"$('#pocketAnswer')?.innerText.includes('射血') && $('#valvePhase').textContent==='射血'",ask('把二尖瓣停在射血期'))
check('3.9 动作切换',"$('#valvePhase').textContent==='等容'","$('#pocketQuery').value='下一帧';$('#pocketForm button').click()")
check('3.9 动作对照',"$('#pocketAnswer')?.innerText.includes('刚才 射血')","$('#pocketQuery').value='比较上一帧';$('#pocketForm button').click()")
check('3.9 气机分镜',"$('#projectTitle')?.innerText.includes('气机 · 升')","$('#pocketQuery').value='用一分钟讲解气机升降出入';$('#pocketForm button').click();$('#playPlan').click()")
atlas()
check('3.9 精细进度',"$('#partTotal')?.innerText.includes(' / ') && $('#frameTotal')?.innerText==='0 / 9'","$('#myAtlas').click()")

atlas()
check('内经图首帧前选景',"!$('#landShare').disabled && $('#scenery').value==='15'",`
 $('#journeys').click();$('[data-journey=land]').click()
 if(!$('#landShare').disabled)throw Error('未覆盖首帧前操作')
 select($('#scenery'),'15')`)
check('内经图分享',"$('#sceneURL')?.value.endsWith('/land/15')","$('#landShare').click()")

load('review/lobe-fit.html',`$('#summary')?.textContent.includes('278') && $('#branch')?.value==='FJ2973' &&
 $('#fitCanvas')?.width>0 && $('#canvasIssue').hidden && ${narrow}`)
check('4.0 肺叶草稿复位',"$('#shiftX').value==='0'","select($('#shiftX'),'3.25');$('#reset').click()")
load('review/surface.html',`$('#task')?.options.length===63 && ${narrow}`)
check('4.0 保留锚点的路径候选',"$('#task')?.options.length===1 && $('#item')?.innerText.includes('BL59')",
 "select($('#category'),'remaining')")
atlas()
check('4.0 复核进度',`$('#reviewProgress')?.open && document.querySelectorAll('.publicCounts tbody tr').length===8 &&
 $('.progressBuild').innerText.includes('${id}')`,"$('#help').click();$('#reviewProgress summary').click()")
check('4.0 贡献模板',"document.querySelectorAll('#practicePacks a[download]').length===3","$('#practicePacks summary').click()")
check('4.0 本机预览',"!!$('#packFile')","$('#practicePreview').click()")
atlas()
check('4.0 表里分镜',"$('.planCard')?.innerText.includes('G37')",ask('用一分钟讲解心包经和三焦经的表里关系'))
check('4.0 经脉三步对读',"$('#projectTitle')?.innerText.includes('三步对读')",
 "$('#playPlan').click();$('#projectNext').click();$('#projectNext').click()")
atlas()
check('4.0 右侧跟骨',"$('#studyLabel')?.innerText==='右跟骨'","location.hash='#scene/1/study/ankle/R/1/1'")
check('4.0 从原镜头创作',"$('#workCapture')?.innerText.includes('右跟骨')","$('#shareScene').click();$('#shareCreator').click()")
check('4.0 镜头所需目录',"$('#workCompatibility')?.innerText.includes('4.0') && !$('#workUndo').disabled","$('#workStart').click()")
check('4.0 撤销后重做',"!$('#workRedo').disabled","$('#workUndo').click()")
check('4.0 保留原镜头',"$('.workShot')?.innerText.includes('右跟骨')","$('#workRedo').click()")
atlas()
check('4.0 英文问答',"$('#pocketAnswer')?.innerText.includes('Right median nerve')",`
 const key='guanluo.language.v1'
 localStorage.setItem(key,'en')
 window.dispatchEvent(new StorageEvent('storage',{key,newValue:'en'}))
 ${ask('Show the right median nerve')}`)
check('4.0 英文切侧',"$('#pocketAnswer')?.innerText.includes('Left median nerve')",
 "$('#pocketQuery').value='Swap sides';$('#pocketForm button').click()")

atlas()
check('4.0.1 英文检索腕后双线',"$('#findOption0')?.innerText.includes('Two paths')",
 "$('#findAtlas').click();$('#findInput').value='Two paths';$('#findInput').dispatchEvent(new Event('input'))")
check('切回默认语言',"!localStorage.getItem('guanluo.language.v1')","localStorage.removeItem('guanluo.language.v1')")
atlas()
check('4.0.1 原题搜索腕后双线',"$('#findOption0')?.innerText.includes('腕后两条线')",
 "$('#findAtlas').click();$('#findInput').value='腕后两条线';$('#findInput').dispatchEvent(new Event('input'))")
check('4.0.1 手骨暂停',"$('#projectSeek')?.value==='840' && $('#projectPause')?.innerText==='继续'","$('#findOption0').click()")
atlas()
check('4.0.1 定格胸骨柄',"$('#studyLabel')?.innerText==='胸骨柄' && $('#airPhase')?.innerText==='吸气末'","location.hash='#scene/1/study/cage/L/0/0~hold.inhale'")
check('4.0.1 可选保留链接',"!$('#shareCreator').hidden && $('#shareChanges')?.innerText.includes('吸气末') && !$('#keepScene').hidden","$('#shareScene').click()")
check('4.0.1 主动选择省略阶段',"$('#workCapture')?.innerText.includes('仅用结构')","$('#shareCreator').click()")

atlas()
check('4.1 射血定格',"$('#valvePhase')?.innerText==='射血'","location.hash='#scene/1/study/cardiac/L/4/1~hold.eject'")
check('4.1 讲这一帧或结构',"$('#viewLessonChoices')?.innerText.includes('讲这个结构')","$('#openPocket').click()")
check('4.1 从当前阶段开讲',"$('.planCard')?.innerText.includes('射血 · 单看')","$('#viewLessonChoices button').click()")
check('4.1 保留单看和阶段',"$('#studySolo')?.getAttribute('aria-pressed')==='true' && $('#projectTitle')?.innerText.includes('射血')","$('#playPlan').click()")
check('4.1 兼容定格',"$('#sceneURL')?.value.endsWith('/study/cardiac/L/4/1~hold.eject')","$('#shareScene').click();select($('#shareReceiver'),'v40')")
atlas()
check('4.1 右腕手骨',"$('#projectTitle')?.innerText.includes('手骨参照')","location.hash='#scene/1/shot/fork/LU.hands/R/840'")
check('4.1 旧版保侧别',"$('#sceneURL')?.value.endsWith('/shot/fork/LU/R/840') && $('#shareScope')?.innerText.includes('省略手骨')","$('#shareScene').click();select($('#shareReceiver'),'v40')")
check('4.1 手骨可选',"$('#workHands')?.checked","$('#shareCreator').click()")
check('4.1 去掉手骨',"!$('.workShot')?.innerText.includes('手骨参照') && !!$('.workShot')","$('#workHands').click();$('#workStart').click()")

atlas()
check('4.2 两条依据',"$('.planCard')?.innerText.includes('G78') && $('.planCard').innerText.includes('G29')",ask('用一分钟讲解右侧列缺和肺的关系'))
check('4.2 归属单镜',"$('#projectTitle')?.innerText.includes('右侧列缺') && $('#projectTitle').innerText.includes('G78')","$('#playPlan').click();$('#projectNext').click()")
atlas()
check('4.2 反向两步对读',"$('#netCourse')?.innerText.includes('两步') && !!$('#netCard')","location.hash='#scene/1/net/e882ba/4c5537/2d/R'")
check('4.2 英文原向',"$('#netReading b')?.innerText.includes('Lung channel') && $('#netCard')?.innerText.includes('Interactive')","$('#netReading').open=true;select($('#netReading select'),'en')")
check('4.2 离线动态卡',"window.cardLoaded && $('#relationMaker').open && !$('#relationFile').disabled && $('#relationView').srcdoc.includes('G29') && $('#relationView').srcdoc.includes('G78') && $('#relationView').srcdoc.includes('data:image/png')","document.addEventListener('load',e=>{if(e.target.id==='relationView')window.cardLoaded=true},true);$('#netCard').click()")
check('4.2 关闭卸载',"!$('#relationView') && !$('#sceneShare').open","$('#closeShare').click()")
check('4.2 反向保留右侧和本次语言',"$('#projectTitle')?.innerText.includes('Right') && $('#projectLine').lang==='en' && document.documentElement.lang==='zh-CN'","$('#netCourse').click()")
atlas()
check('4.2 印堂在正中',"$('#projectTitle')?.innerText.includes('正中') && $('#projectTitle')?.innerText.includes('G429')","location.hash='#scene/1/shot/belongs/G429/M/500'")

atlas()
check('4.4.1 识别完整穴名',"$('.planCard')?.innerText.includes('G425') && $('.planCard').innerText.includes('G424')",ask('讲解前顶和百会的关系'))
atlas()
check('4.5 动作口语',"$('.planCard')?.innerText.includes('二尖瓣 · 射血')",ask('讲解二尖瓣的射血期'))
check('4.5 单独查看两条依据',"document.querySelectorAll('#pocketAnswer [data-locate]').length===2 && !$('#playPlan')?.getClientRects().length",
 "$('#pocketQuery').value='讲解右侧列缺与鱼际的关系';$('#pocketForm button').click()")
atlas()
check('4.6 搜索四组试点',"document.querySelectorAll('#findList [role=option]').length===4",
 "$('#findAtlas').click();select($('#findInput'),'非相邻对读')")
check('4.6 迎香倒读',"$('#findOption0')?.innerText.includes('右侧迎香 ↔ 左侧扶突')","select($('#findInput'),'右侧迎香与扶突')")
check('4.6 两端位置和目录中间项',"$('#netReading')?.textContent.includes('口禾髎 LI19') && $('#netReading').textContent.includes('左侧 · 扶突 LI18')",
 "$('#findOption0').click()")
check('4.6 旧站分端点定位',"$('#relationView')?.srcdoc.includes('/route/LI/LI20/R') && $('#relationView').srcdoc.includes('/route/LI/LI18/L')",
 "$('#netCard').click()")

atlas()
check('4.6.1 双编号与正中侧别',"$('.planCard')?.innerText.includes('G424') && $('.planCard').innerText.includes('G426')",ask('讲解GV20 GV22的关系'))
check('4.6.1 单看倒装',"$('.planCard')?.innerText.includes('左肺上叶 · 吸气末 · 单看')","$('#pocketQuery').value='仅看吸气末的左肺上叶';$('#pocketForm button').click()")
check('4.6.1 输入栏独立布局',"$('.pocketBody').getBoundingClientRect().bottom<=$('#pocketForm').getBoundingClientRect().top+1")
check('4.6.1 记住两个位置',"$('#pocketAnswer h3')?.innerText.includes('列缺 与 太渊')","$('#pocketQuery').value='右侧列缺和太渊有什么关系';$('#pocketForm button').click()")
check('4.6.1 模糊追问不猜测',"document.querySelectorAll('#pocketAnswer .lessonChoices button').length===2","$('#pocketQuery').value='它和肺经有什么关系';$('#pocketForm button').click()")
check('4.6.1 选择第二项',"$('#pocketAnswer h3')?.innerText.includes('太渊 与 手太阴肺经')","$('#pocketAnswer .lessonChoices button:last-child').click()")

atlas()
check('4.7 同一部件两帧暂停切换',"$('.comparePhases [data-phase=exhale]') && $('.comparePhases [data-phase=inhale]')",ask('左肺上叶的吸气末和呼气末有什么区别'))
check('4.7 从第二个阶段暂停打开',"$('#projectTitle')?.innerText.includes('左肺上叶 · 呼气末') && $('#projectPause').innerText==='继续'","$('.comparePhases [data-phase=exhale]').click()")
check('4.7 上一步仍是同一肺叶',"$('#projectTitle')?.innerText.includes('左肺上叶 · 吸气末')","$('#projectPrev').click()")
atlas()
check('4.7 搜索保留时长',"$('#findOption1')?.innerText.includes('25 秒')","$('#findAtlas').click();select($('#findInput'),'用25秒讲解左肺的吸气末')")
check('4.7 逐条查到两份资料',"$('#netSources')?.innerText.includes('G81') && !$('#netCompose')","select($('#findInput'),'列缺与鱼际');$('#findOption0').click()")
check('4.7 按接收端预览',"$('#sentFeatures')?.dataset.level==='graph' && $('#predictedFeatures')?.dataset.level==='course'","$('#netClose').click();$('#findAtlas').click();select($('#findInput'),'列缺和太渊');$('#findOption0').click();$('#shareNetwork').click()")
check('4.7 整段预览与资料顺序',"document.querySelectorAll('#workSequenceShots>details').length===6 && $('#workSequence').innerText.includes('G78 · G80')","$('#shareCreator').click()")
check('4.7 以整段新建',"document.querySelectorAll('.workShot').length===6 && !$('#workUndo').disabled","$('#workSequenceStart').click()")
check('4.7 撤销后原分镜仍在',"document.querySelectorAll('.workShot').length===3 && !$('#workRedo').disabled","$('#workUndo').click()")

atlas()
check('4.8 吸气末原定格',"$('#studyLabel')?.innerText==='胸骨柄' && $('#airPhase')?.innerText==='吸气末'","location.hash='#scene/1/study/cage/L/0/0~hold.inhale'")
check('4.8 原始模型依据和两个阶段',"$('#compareTitle')?.innerText.includes('胸骨柄 · 吸气末') && $('#compareSources')?.textContent.includes('FMA7486') && !!$('#compareOptions [data-view=\"1\"]')","$('#shareScene').click();$('#compareStudy').click()")
check('4.8 三向投影有可见参照',"document.querySelectorAll('#viewPlanes canvas').length===3 && !!$('#viewPlanes select')","$('#viewPlanes summary').click()")
check('4.8 两帧对照作品',"document.querySelectorAll('#deckEdit article').length===2 && $('#deckEdit').innerText.includes('呼气末')","$('#compareEdit').click()")
check('4.8 增补单看',"document.querySelectorAll('#deckEdit article').length===3 && !$('#deckUndo').disabled","$('#deckEdit [data-deck=add]').click()")
check('4.8 撤销对照作品变更',"document.querySelectorAll('#deckEdit article').length===2 && !$('#deckRedo').disabled","$('#deckUndo').click()")
check('4.8 预览和换帧',"$('#compareBack')?.innerText.includes('呼气末')","$('#deckPlay').click();$('#compareNext').click()")
atlas()
check('4.8 试编清单默认为空',"$('#trialStatus')?.innerText.includes('当前版本') && !$('#trialRows article') && $('#trialClear').disabled","$('#openCreator').click();$('#trialPanel summary').click()")
load('acceptance/index.html',"document.querySelectorAll('.courseFilter input').length===5")
check('4.8 按两个编号筛选候选',"$('[data-field=course]')?.options.length===2 && $('[data-field=course]').options[1].textContent.includes('迎香')","select($('.courseFilter input'),'li17 li20')")

await mkdir('.work',{recursive:true})
const temp=await mkdtemp(resolve('.work','webkit-'))
try{
 const exe=join(temp,'check')
 execFileSync('swiftc',['-parse-as-library','-module-cache-path','.work/swiftcache','tests/KitWebView.swift','-o',exe],{stdio:'inherit'})
 execFileSync(exe,[root],{input:JSON.stringify(steps),stdio:['pipe','inherit','inherit'],timeout:300000})
 console.log('WKWebView checks passed',id)
}finally{await rm(temp,{recursive:true,force:true})}
