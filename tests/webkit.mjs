// Optional macOS smoke test for the offline kit with the system WebKit.
import {execFileSync} from 'node:child_process'
import {mkdir,mkdtemp,readFile,rm} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import assert from 'node:assert/strict'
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
load('acceptance/functional.html',`document.querySelectorAll('article').length===22 && $('#build')?.innerText==='${id}' && ${narrow}`)
check('22 项功能与筛选',"[...document.querySelectorAll('article')].filter(a=>a.getClientRects().length).length===1",
 "select($('article select'),'2');select($('#filter'),'2')")
load('acceptance/index.html',`document.querySelectorAll('#people fieldset').length===5 &&
 document.querySelectorAll('#phones fieldset').length===2 && $('#build')?.innerText==='${id}' && ${narrow}`)
check('虚构试用结果与本页隐私',"$('#result').innerText.includes('完整观察 1 / 5') && localStorage.length===0",
 "for(const k of ['wrist','explain','link','peer'])select($('[data-field='+k+']'),'1')")
load('review/first-pass.html',"document.querySelectorAll('section').length===5")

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
check('3.7 旧版右手参照',"$('#sceneURL')?.value.endsWith('/parts/hands/hand/R/-')","$('#shareScene').click()")
check('3.6 公开分镜',"$('#sceneURL')?.value.includes('shot/solo/wrist.44/R/')","select($('#shareReceiver'),'exact')")

atlas()
check('内经图首帧前选景',"!$('#landShare').disabled && $('#scenery').value==='15'",`
 $('#journeys').click();$('[data-journey=land]').click()
 if(!$('#landShare').disabled)throw Error('未覆盖首帧前操作')
 select($('#scenery'),'15')`)
check('内经图分享',"$('#sceneURL')?.value.endsWith('/land/15')","$('#landShare').click()")

await mkdir('.work',{recursive:true})
const temp=await mkdtemp(resolve('.work','webkit-'))
try{
 const exe=join(temp,'check')
 execFileSync('swiftc',['-parse-as-library','-module-cache-path','.work/swiftcache','tests/KitWebView.swift','-o',exe],{stdio:'inherit'})
 execFileSync(exe,[root],{input:JSON.stringify(steps),stdio:['pipe','inherit','inherit'],timeout:300000})
 console.log('WKWebView checks passed',id)
}finally{await rm(temp,{recursive:true,force:true})}
