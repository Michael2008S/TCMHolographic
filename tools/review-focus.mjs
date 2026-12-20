// The focus list is a navigation aid into the complete evidence and notes
// ledger. Review state, scope and the release check stay in that ledger.
export const groups=[
 ['肺经和双腕','按人体左右分别核对列缺、主线至拇指、腕后分支至食指，再叠看手骨。逐侧查看新增神经、关节囊、韧带与手部肌群，关注原始来源和配准例外。核对引文、带出处海报及字幕。',
  ['route/LU','shot/point/LU7','reading/LU-surface','reading/LU-fork','graph/R03','graph/R04','graph/R05','motion/wrist','shot/fork/LU','parts/study-wrist-L','parts/study-wrist-R','parts/registration','theme/lung-two-fingers']],
 ['心肺与胸廓','核对参考网格、肺估算轮廓、心腔分组及呼吸与心跳的独立控制。核对五叶与分支的越界项、充盈与射血时的瓣膜开合。分开核对气机图例和现代呼吸，勿建立一一对应。',
  ['motion/rhythm','motion/study-breath','motion/valves','parts/lobe-fit','symbol/qi','motion/qi-compare','shot/organ/chest','shot/organ/heart','shot/organ/lungs','parts/study-cage','parts/study-pulmonary','parts/study-cardiac','organ/airway','organ/diaphragm']],
 ['肺与大肠','从讲解切到关系网络，核对 G31 的来源、箭头、传统关系限定语和两处标签。',
  ['graph/G31','shot/relation/G31','shot/recap/G31','route/LI']],
 ['午间困意','分别核对循行、时辰配属和睡眠科普。核对答案、干扰项与记录提示。',['observation/noon','check/noon','hour/HT','clock/HT','reading/HT-surface']]
]
const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function focusPage(report,rows,build){
 const entries=new Map(rows.map(row=>[row.key,row]))
 const extra=rows.filter(row=>['observation','check','rings'].includes(row.area)&&!row.key.endsWith('/noon')).map(row=>row.key)
 const sections=[...groups,['其余观察与身体年轮','核对说明、资料与记录之间的边界。复核包只定位到公开教学图层，勿录入个人资料。',extra]]
 const cards=sections.map(([title,task,keys])=>{
   const items=keys.map(key=>{
     const row=entries.get(key)
     if(!row)throw Error('复核条目缺失 '+key)
     const targets=row.targets.filter(t=>t.token.startsWith('clip/')||!key.startsWith('motion/wrist')).slice(0,3)
     const links=(key==='route/LU'?'<a href="surface.html">体表预警对读 ↗</a> ':key==='parts/lobe-fit'?'<a href="lobe-fit.html">肺叶空间对照与试调 ↗</a> ':'')+targets.map(t=>'<a href="atlas.html#inspect/'+report.digest+'/'+encodeURI(t.token)+'" target="_blank" rel="noreferrer">'+escape(t.label)+' ↗</a>').join(' ')
     return '<li><a href="review.html#'+key+'">'+escape(row.name)+'</a> <small>'+key+' · '+(row.ready?'检查通过':'待核对')+'</small><div>'+links+'</div></li>'
   }).join('')
   return '<section><h2>'+title+'</h2><p>'+task+'</p><ul>'+items+'</ul></section>'
 }).join('')
 return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>观络 · 首批复核</title><style>body{max-width:800px;margin:3em auto;padding:0 18px;font:16px/1.7 system-ui;color:#183637;background:#f8f7ef}section{padding-block:1em;border-top:1px solid #abc}small{color:#566}a{color:#006a65;margin-right:.7em}li{padding:6px}div{font-size:.9em}code{overflow-wrap:anywhere}</style><h1>观络 · 首批复核</h1><p>点击条目查看完整出处和记录意见。箭头链接打开本版三维图谱。意见只存于本机，可在完整索引导出。正式签核需由有权人员另行完成。</p><p><a href="review.html">完整索引</a><a href="wrist.html">腕后支线工程检查</a>构建 '+escape(build)+'<br><code>'+report.digest+'</code></p>'+cards+'</html>'
}
