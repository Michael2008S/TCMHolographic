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

check('4.12 首日不展示回访项',"$('[data-field=helps]').getClientRects().length && !$('[data-field=week]').getClientRects().length","select($('#phase'),'first')")
check('4.12 七日恢复单独记录',"$('[data-field=week]').getClientRects().length && !$('[data-field=helps]').getClientRects().length && !localStorage.length","select($('#phase'),'week')")
load('acceptance/functional.html',"[...document.querySelectorAll('#cases h2')].slice(-31).map(item=>item.innerText.split('　')[0]).join('/')==='V4.10/V4.10.1/V4.11/V4.12/V4.12.1/V4.13/V4.14/V4.14.1/V4.15/V4.16/V4.16.1/V4.17/V4.18/V4.18.1/V4.19/V4.20/V4.20.1/V4.21/V4.22/V4.22.1/V4.23/V4.24/V4.24.1/V4.25/V4.26/V4.26.1/V4.27/V4.28/V4.28.1/V4.29/V4.30'")
const follow=text=>`$('#pocketQuery').value=${JSON.stringify(text)};$('#pocketForm button').click()`
atlas()
check('4.10.1 双点讲解',"$('#pocketAnswer')?.innerText.includes('定位右侧太渊')",ask('用25秒讲解右侧列缺和太渊的关系'))
check('4.10.1 同时换侧、改时长与反向',"/定位左侧太渊.*定位左侧列缺.*30 秒/s.test($('#pocketAnswer')?.innerText)",follow('换到左边，再倒过来讲，改成30秒'))
check('4.10.1 当前的前者',"$('#pocketAnswer')?.innerText.includes('定位左侧太渊')",follow('用25秒讲解前者'))
check('4.11 无独立课的原图',"$('#pocketAnswer')?.innerText.includes('胸骨柄 · 吸气末 · 单看')",follow('只看胸骨柄的吸气末'))
check('4.11 原图继续换阶段',"$('#pocketAnswer')?.innerText.includes('胸骨柄 · 呼气末 · 单看')",follow('换成呼气末'))
atlas()
check('4.11 创作中选择第二个',"$('#workScenes')?.innerText.includes('左肺下叶 · 吸气末')",`
 $('#openCreator').click()
 for(const q of ['用25秒讲解左肺的吸气末','第二个']){select($('#workPrompt'),q);$('#workGenerate').click()}`)
check('4.11 原稿改时长及呼气末',"$('#workScenes')?.innerText.includes('左肺下叶 · 呼气末') && $('#workCount').innerText.includes('30 秒')",`
 for(const q of ['换成呼气末','改成30秒']){select($('#workPrompt'),q);$('#workGenerate').click()}`)
atlas()
check('4.11 手腕精细结构',"!!$('#fieldOpen') && $('#studyLabel')?.innerText==='左手舟骨'","location.hash='#scene/1/study/wrist/L/0/0'")
check('4.11 七组全身参照',"$('#fieldCanvas')?.width>0 && document.querySelectorAll('#fieldLessons button').length===7","$('#fieldOpen').click()")
check('4.11 两个部件一起换侧',"$('#fieldName')?.innerText==='右坐骨神经' && $('#fieldPair').innerText.includes('右梨状肌')","$('#fieldLessons button:nth-child(5)').click();$('#fieldOther').click();$('#fieldSolo').click()")
check('4.12 三向同尺度投影',"document.querySelectorAll('#fieldPlanes canvas').length===3 && $('#fieldPlanes canvas').width===240","$('#fieldCheck summary').click()")
check('4.12 同一网格面',"$('#fieldMatch').innerText.includes('网格面') && $('#fieldMatch').innerText.includes('右') && !$('#fieldAim').disabled","$('#fieldPlanes button').click()")
check('4.12 画面中的临时十字',"!$('#fieldProbe').hidden && $('#fieldProbe').offsetWidth>0","$('#fieldAim').click()")
check('4.12 收起后清空标记',"$('#fieldProbe').hidden && $('#fieldAim').disabled","$('#fieldCheck summary').click()")
check('4.12 手足骨独立对照',"$('#boneTitle')?.innerText.includes('右手舟骨') && !$('#boneShow').disabled","$('#boneCheck > summary').click()")
check('4.12 同侧其他骨拟合',"$('#boneScore')?.innerText.includes('另 11 块') && $('#boneTitle')?.innerText.includes('左距骨')","select($('#boneGroup'),'feet/L')")
check('4.12 改看上方投影',"$('[data-fit-axis=\\\"2\\\"]').getAttribute('aria-pressed')==='true' && $('#bonePreview canvas').width===512","$('[data-fit-axis=\\\"2\\\"]').click()")
check('4.12 不影响固定参照',"!$('#boneCheck').open && $('#fieldPair').innerText.includes('右梨状肌')","$('#boneClose').click()")
check('4.12 固定参照与文件入口',"!$('#fieldSaveView').disabled && $('#fieldName').innerText==='右正中神经' && $('#fieldPair').innerText.includes('右梨状肌')","$('#fieldFile summary').click();select($('#fieldQuery'),'右正中神经')")
check('4.11 退出释放画布保留手腕',"!$('#fieldCanvas') && $('#studyLabel')?.innerText==='左手舟骨'","$('#close').click()")
atlas()
check('4.11 节气和当季原词',"$('#seasonCulture b')?.innerText==='「發陳」'","$('#journeys').click();$('[data-journey=terms]').click();$('.termRow [data-term=\"5\"]').click()")
check('4.12 节气对读与出处',"$('#pocketAnswer').innerText.includes('發陳') && !!$('#pocketAnswer a')","$('#askSeason').click()")
check('4.12 区分太阳位置与引文',"$('#pocketAnswer').innerText.includes('黄经') && document.querySelectorAll('#pocketAnswer a').length===2",follow('这个节气怎么定的？'))
check('4.12 回到谷雨',"!$('#pocket').open && !!$('#visitTour')","$('#pocketClose').click()")
check('4.11 预读另一季保留原图',"$('#seasonCulture b')?.innerText==='「發陳」' && $('#seasonPeer article').innerText.includes('容平')","$('#visitTour').click();$('[data-stop-time=\"1\"]').click();$('#seasonPeer summary').click();$('[data-peer-season=\"2\"]').click()")
check('4.11 换季保留站次',"$('#timeExhibit')?.dataset.season==='2' && $('[data-stop-time=\"1\"]').getAttribute('aria-pressed')==='true'","$('#peerJump').click()")
atlas()
check('4.11 从时辰看原句',"!!$('#verseLinks')","$('#journeys').click();$('[data-journey=clock]').click();$('[data-hour=\"0\"]').click();select($('#dayTime'),'189');$('#traceVerse').click()")
check('4.11 从原句查表里',"document.querySelectorAll('#netInquiry blockquote').length===2 && !!$('#netCompareBodies')","$('#verseLinks').click();$('#netInquiry summary').click()")
check('4.11 人体对照不充当解剖连线',"$('#headline')?.innerText==='肺与大肠' && $('.returnLink').innerText.includes('不表示解剖连接')","$('#netCompareBodies').click()")
check('4.11 回到同一分钟',"$('#dayTime')?.value==='189'","$('[data-network-origin]').click();$('#returnHour').click()")
atlas()
check('4.12 首页七组读图',"$('#verseSet')?.options.length===7 && document.querySelectorAll('#verseCards blockquote').length===2","$('#openVerses').click();select($('#verseSet'),'0')")
check('4.12 从对读进入人体',"!!$('#returnPair') && $('#reading h3')?.innerText.length>1","$('#versePlain').click();$('[data-onbody=\"0\"]').click()")
check('4.12 眼前摘句',"$('#pocketAnswer').innerText.includes('循魚際') && !!$('#pocketAnswer a')","$('#askVerse').click()")
check('4.12 两句两处出处',"$('#pocketAnswer').innerText.includes('從腕後') && document.querySelectorAll('#pocketAnswer a').length===2",follow('和另一句对读'))
check('4.12 仍在同一句',"!$('#pocket').open && $('#reading h3')?.innerText.includes('循魚際')","$('#pocketClose').click()")
check('4.12 返回同组白话',"$('#verseSet')?.value==='0' && !!$('.versePlain')?.getClientRects().length","$('#returnPair').click()")
atlas()
check('4.12 整组预览',"!!$('#groupPlay') && $('#groupCode textarea')?.value===location.hash","location.hash='#scene/1/deck/1/cardiac/L/4/1~hold.eject/original,fill,closed,scope'")
check('4.12 二尖瓣射血',"$('#valvePhase')?.innerText.startsWith('射血') && $('#compareBack').innerText.startsWith('1 / 4')","$('#groupPlay').click()")
check('4.12 第二幅充盈',"$('#valvePhase')?.innerText.startsWith('充盈') && $('#compareBack').innerText.startsWith('2 / 4')","$('#compareNext').click()")
check('4.12 第四幅回到原阶段含背景',"$('#studySolo')?.getAttribute('aria-pressed')==='false' && $('#compareBack').innerText.startsWith('4 / 4') && $('#valvePhase').innerText.startsWith('射血')","$('#compareNext').click();$('#compareNext').click()")

// The native WebKit runner uses a fresh nonpersistent profile. These are
// local navigation and rendering checks, separate from an iOS field result.
load('review/groups.html',`$('#revision')?.innerText.includes('${id}') && $('#choose').options.length===13 && ${narrow}`)
check('4.14 从核对页查看英语导读',"$('#name').innerText==='两根手指' && $('[data-rows=en]').innerText.includes('Two fingers')","$('[data-rows=en] summary').click()")
check('4.14 退回与筛选',`$('#choose').options.length===1 && $('#totals').innerText.includes('85') && ${narrow}`,"select($('[data-check=source]'),'source');select($('#filter'),'needsChanges')")
check('4.14 腰髋的双侧来源',"document.querySelectorAll('[data-rows=model] dt').length>=4 && !document.querySelector('[data-check=quote]')","select($('#filter'),'all');select($('#choose'),'414-hip');$('[data-rows=model] summary').click()")
atlas()
check('4.12.1 开始候选讲解',"$('#pocketAnswer')?.innerText.includes('左肺下叶')",ask('用25秒讲解左肺的吸气末'))
check('4.12.1 合并修改',"/右肺下叶.*呼气末.*60 秒/s.test($('#pocketAnswer').innerText)",follow('第二个，换到右侧，换成呼气末，改成一分钟'))
check('4.12.1 含糊修改保持原讲解',"$('#pocketAnswer').innerText.includes('保留')",follow('把它换到那边，时间缩短到半分钟'))
check('4.12.1 重试保留对象',"/左肺下叶.*呼气末.*30 秒/s.test($('#pocketAnswer').innerText)",follow('把它换到左边，时间缩短到半分钟'))
atlas()
check('4.13 从全图查原典',"document.querySelectorAll('#findList [role=option]').length===7","$('#findAtlas').click();select($('#findInput'),'原典对读')")
check('4.13 简体输入到原句',"$('#reading h3')?.innerText==='從腕後直出次指內廉'","select($('#findInput'),'从腕后直出次指内廉');$('#findOption0').click()")
atlas()
check('4.14 同名原位和全身参照保留两个入口',"$('#findOption0')?.dataset.kind==='tissue' && $('#findOption1')?.innerText.includes('ZA-290927627')","$('#findAtlas').click();select($('#findInput'),'右邊的肱二頭肌長頭')")
check('4.13 来源号目录',"$('#findList [data-kind=field]')?.innerText.includes('左坐骨神经')","select($('#findInput'),'ZA-472420027')")
check('4.13 精确打开结构',"$('#fieldName')?.innerText==='左坐骨神经'","$('#findList [data-kind=field]').click()")
check('4.12.1 侧别和精确名称',"$('#fieldName').innerText==='右胫骨'","select($('#fieldQuery'),'右侧胫骨')")
check('4.14 腕部两项投影',"/正面.*右正中神经.*右月骨/s.test($('#depthTitle').innerText) && !$('#fieldDepth').hasAttribute('aria-busy') && $('#depthFaces').innerText.match(/ZA-/g)?.length===2 && !$('#fieldRay').hidden","$('#fieldDepth summary').click();$('#nearWrist').click()")
check('4.14 旋转更新投影',"$('#depthTitle').innerText.includes('背面') && !$('#fieldDepth').hasAttribute('aria-busy')","$('#nearTurn').click()")
const askField=q=>`select($('#fieldQuestion'),${JSON.stringify(q)});$('#fieldAsk').click()`
check('4.14 按当前相机追问',"/右正中神经.*右月骨.*背面.*投影重叠/s.test($('#fieldReply').innerText)","$('#fieldChat summary').click();"+askField('谁在前面'))
check('4.14 换侧和换方向分开',"/左正中神经.*左月骨.*人体右侧/s.test($('#fieldReply').innerText)",askField('换到左侧，从右侧看'))
check('4.14 回退上次问答',"/右正中神经.*右月骨.*背面/s.test($('#fieldReply').innerText)","$('#fieldUndo').click()")
atlas()
check('4.13 七组图解提示',"document.querySelectorAll('.verseDiagram').length===2 && !$('#verseGuide').hidden","$('#openVerses').click();select($('#verseSet'),'0');$('[data-verse-mode=diagram]').click()")
check('4.13 手动书签',"JSON.parse(localStorage.getItem('guanluo.library.v1.verses'))?.[0]?.mode==='diagram'","$('#verseMark').click()")
check('4.13 回到阅读位置',"$('[data-verse-mode=diagram]').getAttribute('aria-pressed')==='true' && $('#verseSet').value==='0'","$('#close').click();$('#openVerses').click()")
check('4.13 展开接收方式',"!!$('#verseTarget')","$('#verseShare summary').click()")
check('4.13 只分享原典目录',"$('#verseCode').value==='#scene/1/verses/1/LU-surface_LU-fork' && $('#verseURL').value.endsWith($('#verseCode').value)","select($('#verseTarget'),'group')")
check('4.14 右侧腕后两句',`$('#courseRoom')?.open && $('#coursePart').innerText.includes('右侧') && $('#courseQuote').innerText.includes('次指') && ${narrow}`,"$('[data-bridge=R]').click()")
check('4.14 传统关系箭头',"$('#courseRefs strong')?.innerText.startsWith('G31') && $('#courseTime').innerText==='表里关系'","select($('#courseSelect'),'3');$('#courseRefs summary').click()")
check('4.14 跨结构课还原阅读方式', "!$('#courseRoom') && $('[data-verse-mode=diagram]')?.getAttribute('aria-pressed')==='true'","$('#courseExit').click()")
atlas()
check('4.14 打开二尖瓣',"!!$('#motionLesson') && $('#studyLabel').innerText==='二尖瓣'","location.hash='#scene/1/study/cardiac/L/4/1~hold.fill'")
check('4.14 从射血开始', "$('#courseSlider')?.value==='0' && $('#courseTime').innerText.includes('射血') && !!$('#courseRoom #atlas')","$('#motionLesson').click()")
check('4.14 二尖瓣充盈阶段',"$('#courseTime').innerText.includes('充盈') && $('#courseSelect').value==='2'","select($('#courseSlider'),'2000')")
check('4.14 回原定格', "!$('#courseRoom') && $('#valvePhase')?.innerText.startsWith('充盈') && $('#studySolo')?.getAttribute('aria-pressed')==='true'","$('#courseExit').click()")

// Exercise real file storage in the system engine. The neighboring edit
// below is a controlled byte change, separate from Chrome's two real tabs.
atlas()
const draftTitle="JSON.parse(localStorage.getItem('guanluo.creator.v1'))?.title"
const settled="!$('#creatorPage').hasAttribute('aria-busy')"
check('4.12.1 文件中保存讲解',settled+" && "+draftTitle+"==='腕后初稿'",
 "$('#openCreator').click();select($('#workTitle'),'腕后初稿');$('#workSave').click()")
check('4.12.1 旧编辑保留当前文字',settled+" && !$('#workConflict').hidden && $('#workTitle').value==='窗口内的改稿' && "+draftTitle+"==='其他窗口的新稿'",
 "const key='guanluo.creator.v1';localStorage.setItem(key,JSON.stringify({...JSON.parse(localStorage.getItem(key)),title:'其他窗口的新稿'}));select($('#workTitle'),'窗口内的改稿');$('#workSave').click()")
check('4.12.1 不用旧编辑删除新稿',settled+" && "+draftTitle+"==='其他窗口的新稿' && !$('#workConflict').hidden && $('#workStatus').innerText.includes('已更新')",
 "$('#workDiscard').click()")
check('4.12.1 打开最新版本再写',settled+" && $('#workConflict').hidden && $('#workTitle').value==='其他窗口的新稿'",
 "$('#workConflict [data-edit=load]').click()")
check('4.12.1 显式保存修订稿',settled+" && "+draftTitle+"==='腕后共同修订稿'",
 "select($('#workTitle'),'腕后共同修订稿');$('#workSave').click()")
atlas()
check('4.12.1 重开文件保护未读草稿',"!$('#workConflict').hidden && !!$('#workConflict [data-edit=copy]') && "+draftTitle+"==='腕后共同修订稿'",
 "$('#openCreator').click()")
check('4.12.1 重读修订稿',"$('#workTitle').value==='腕后共同修订稿' && $('#workConflict').hidden",
 "$('#workLoad').click()")
check('4.13 重开文件仍有对读书签',"$('#verseSet').value==='0' && $('[data-verse-mode=diagram]').getAttribute('aria-pressed')==='true' && $('#verseResult').innerText===''",
 "$('#close').click();$('#openVerses').click()")

load('review/space.html',`$('#where')?.length===39 && $('#where').value==='FJ2943' && ${narrow}`)
check('4.16 同侧腕部原件',"$('#sources').innerText.includes('原始面') && !$('#plot').hidden","$('[data-which=wrist]').click()")
load('review/contribution.html',`document.querySelectorAll('#results li').length===13 && ${narrow}`)
check('4.16 译文复核范围',"$('#totals').textContent.includes('重核 1 组')","$('[data-sample=en]').click()")
check('4.16 图示共用范围',"$('#totals').textContent.includes('重核 2 组')","$('[data-sample=model]').click()")
atlas()
check('4.14.1 日常词找课',"$('#findOption0')?.textContent.includes('两根手指')","$('#findAtlas').click();select($('#findInput'),'腕后两句')")
check('4.15 腕后词义',"$('#verseSet').value==='0' && document.querySelectorAll('[data-gloss]').length===7","$('#findOption0').click()")
check('4.15 表里的依据',"$('#wristGuide a')?.textContent.includes('G31')","$('#wristGuide').open=true;$('[data-gloss=\"5\"]').click()")
check('4.15 右腕第 4 幅',"$('#courseSelect')?.value==='3' && $('.lessonTop').textContent.includes('右腕')","$('[data-gloss-side=R]').click()")
check('4.15 当前幅说明',"$('#courseReply')?.textContent.includes('G31')","$('#askWrist').open=true;$('[data-ask-step=together]').click()")
check('4.15 本幅编号',"$('#wristCode')?.value==='#scene/1/wrist/1/R/read/G31'","$('#shareWrist').open=true")
check('4.15 保存本幅',"$('#courseSaved')?.textContent.includes('已保存')","$('#courseRefs').open=true;$('#courseKeep').click()")
check('4.16 跨结构回看',"$('#courseSelect').value==='2' && $('#lookPair').textContent.includes('回到')","$('#courseLook').open=true;$('#lookPair').click()")
check('4.16 返回原幅',"$('#courseSelect').value==='3' && $('#lookDirection').textContent.includes('G31')","$('#lookPair').click()")
check('4.15 回到同侧',"$('#verseSet')?.value==='0' && $('[data-hand=R]').getAttribute('aria-pressed')==='true'","$('#courseExit').click()")
atlas()
check('4.16 迁移五类',"document.querySelectorAll('[data-move]').length===5","$('#saved').click();$('#moveData').click()")
check('4.16 书签继续读',"!$('#moveRead').hidden","$('[data-move=places]').click()")
check('4.16 找回侧别与依据',"$('#courseSelect')?.value==='3' && $('#courseRefs').open && $('.lessonTop').textContent.includes('右腕')","$('#moveRead').click()")

await mkdir('.work',{recursive:true})
const temp=await mkdtemp(resolve('.work','webkit-'))
try{
 const exe=join(temp,'check')
 execFileSync('swiftc',['-parse-as-library','-module-cache-path','.work/swiftcache','tests/KitWebView.swift','-o',exe],{stdio:'inherit'})
 execFileSync(exe,[root],{input:JSON.stringify(steps),stdio:['pipe','inherit','inherit'],timeout:300000})
 console.log('WKWebView checks passed',id)
}finally{await rm(temp,{recursive:true,force:true})}
