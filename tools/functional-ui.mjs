import {cases,retestList,states,contexts,empty,validate} from './functional-cases.mjs'
const $=id=>document.getElementById(id)
const version=$('version').textContent,build=$('build').textContent
let data=empty(version,build),pending,revision=0
function message(text){$('notice').textContent=text}
function change(){
 revision++
 pending=null
 $('replace').hidden=true
 message('已修改。离开前请导出。')
 update()
}
function update(){
 const visible=$('filter').value
 for(const row of document.querySelectorAll('article')){
   row.dataset.state=data.results[row.id]
   row.hidden=visible!=='all'&&row.dataset.state!==visible
 }
 for(const group of document.querySelectorAll('section'))group.hidden=!group.querySelector('article:not([hidden])')
 const values=Object.values(data.results)
 $('summary').textContent='共 '+values.length+' 项　'+states.map((name,i)=>name+' '+values.filter(n=>n===i).length).join('　')
}
const add=(host,tag,text)=>{
 const el=document.createElement(tag)
 if(text)el.textContent=text
 host.append(el)
 return el
}
function render(){
 $('environment').value=data.context
 $('cases').replaceChildren()
 const titles={
   '34':'讲解与依据','35':'初次体验与日常观察','36':'三维、传播与桌面','37':'分享、讲解与本机数据',
   '38':'局部模型、气机、复核与独立读本','381':'下载与定格分享','39':'动作问答与次日续看',
   '40':'空间复核、足踝、关系讲解、多语与创作',
   '401':'从检索到创作和随包说明',
   '41':'定格讲解、单看与手骨参照',
   '42':'经穴归属、三语对读、动态卡与持续运行',
   '421':'跨入口侧别与接收版本','43':'动作检索、阶段讲解与膈肌对照',
   '44':'相邻对读与试用反馈','441':'跨侧接收、收藏恢复与中文名称',
   '45':'动作口语、双概念搜索与多轮追问','46':'非相邻对读与反馈复查',
   '461':'侧别追问、编号与窄屏操作','47':'跨入口讲解、顺序和兼容预览','48':'原画面对照及本机试读',
   '481':'换题、原稿和单幅分享','49':'作品和足迹','410':'定格导读与投影',
   '4101':'连续追问、整包恢复和时长','411':'初访、精细结构、时辰与原文','412':'对读、视图、整组分享与分日回访',
   '4121':'草稿冲突、选择、接收和重试','413':'查原典、对读、续读和同伴接收','414':'双结构、阶段课、跨结构课和分组复核',
   '4141':'恢复、分层追问和课程搜索','415':'腕后导读、续读与同伴接收','416':'空间对照、迁移与内容贡献',
   '4161':'原文查找、交接与文字图谱','417':'漫游对读、按词续读与接续提问','4181':'交接、文字续读与复核','419':'跨篇阅读、追问与收藏','420':'腕部分层、两镜创作、离线读本和修订',
   '4201':'续读、换侧和三语检索','4210':'逐词、跨篇与连续追问','4220':'当前页、合并、落稿与实机交接',
   '4221':'文字图谱、对照和恢复','4230':'原文与图谱连续讲解','4240':'同伴交接与次日续读',
   '4241':'选择与恢复','4250':'原典与人体讲解','4260':'作品与跨设备复核',
   '4261':'选择与原处恢复','4270':'课堂与引用','4280':'成品与复测','4281':'选句与范围','4290':'文化示范课','4300':'作品、迁移与真机',
   '4301':'选句、署名与成片','4310':'原典与关系课堂','4320':'交付、复核与恢复',
   '4321':'分镜和复核范围','4330':'原文、代表课与停帧','4340':'混合成片与跨机续读','4341':'引文、复核与分支进度','4350':'连续试读与文化课','4360':'整课交付与私人恢复',
   '418':'定格交接、空间依据、春冬对读与提议'
 }
 const versions={'410':'4.10','4101':'4.10.1','411':'4.11','412':'4.12','4121':'4.12.1','413':'4.13','414':'4.14','4141':'4.14.1','415':'4.15','416':'4.16','4161':'4.16.1','417':'4.17','418':'4.18','4181':'4.18.1','419':'4.19','420':'4.20','4201':'4.20.1','4210':'4.21','4220':'4.22','4221':'4.22.1','4230':'4.23','4240':'4.24','4241':'4.24.1','4250':'4.25','4260':'4.26','4261':'4.26.1','4270':'4.27','4280':'4.28','4281':'4.28.1','4290':'4.29','4300':'4.30','4301':'4.30.1','4310':'4.31','4320':'4.32','4321':'4.32.1','4330':'4.33','4340':'4.34','4341':'4.34.1','4350':'4.35','4360':'4.36'}
 const groups=new Set(cases.map(([key])=>key.split('-')[0]))
 for(const id of groups){
   const title=titles[id]||'产品功能'
   const group=add($('cases'),'section')
   add(group,'h2','V'+(versions[id]??[...id].join('.'))+'　'+title)
   for(const [key,name,steps,expected] of cases.filter(([key])=>key.startsWith(id+'-'))){
     const row=add(group,'article'),body=add(row,'div')
     row.id=key
     add(body,'span',key)
     add(body,'h3',name)
     add(body,'p',steps)
     add(body,'p','核对　'+expected)
     const input=add(row,'select')
     input.setAttribute('aria-label',name+'验收结果')
     states.forEach((s,i)=>input.add(new Option(s,i)))
     input.value=data.results[key]
     input.onchange=()=>{data.results[key]=+input.value;change()}
   }
 }
 update()
}
contexts.forEach((name,i)=>$('environment').add(new Option(name,i)))
states.forEach((name,i)=>$('filter').add(new Option(name,i)))
$('environment').onchange=()=>{data.context=+$('environment').value;change()}
$('filter').onchange=update
$('print').onclick=()=>window.print()
$('retest').onclick=()=>{
 const text=retestList(data,version,build)
 if(!text)return message('暂无不符合或条件不足的条目。未测项仍需实际操作。')
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([text],{type:'text/markdown;charset=utf-8'}))
 link.download='观络-复测-'+build+'.md'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),5000)
 message('已请求导出复测清单。请另存完整核对表。')
}
$('export').onclick=()=>{
 const text=JSON.stringify(validate(data,version,build),null,2)
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([text],{type:'application/json'}))
 link.download='观络-功能验收-'+build+'-'+contexts[data.context]+'.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),5000)
 message('已请求导出全部条目。')
}
$('read').onclick=()=>$('file').click()
$('file').onchange=async event=>{
 const file=event.target.files[0]
 event.target.value=''
 if(!file)return
 const turn=++revision
 pending=null
 $('replace').hidden=true
 try{
   if(file.size>16384)throw Error()
   const next=validate(JSON.parse(await file.text()),version,build)
   if(revision!==turn)return
   pending=next
   message('来自同一构建，环境为「'+contexts[next.context]+'」，有 '+Object.values(next.results).filter(Boolean).length+' 项已填。确认后替换当前记录。')
   $('replace').hidden=false
 }catch{if(revision===turn)message('文件格式或构建编号不匹配，当前结果未改变。')}
}
$('replace').onclick=()=>{
 if(!pending)return
 data=pending;pending=null;revision++
 $('replace').hidden=true
 $('filter').value='all'
 render()
 message('已恢复本页记录。')
}
render()
