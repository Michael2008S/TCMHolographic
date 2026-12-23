// Separate, script-free cards. A facilitator can hand over one file at a time.
export const readingCards=[
 ['first','初次体验','手腕处，线往哪里走？',[
   '请找到手腕附近的两条线。沿着画面看，用自己的话讲讲它们各往哪里走。',
   '请把你看到的这一幕交给同伴，让对方在另一台设备上打开。',
   '一起看看是身体的哪一侧，画面相同吗？'
 ]],
 ['read','查回原文','古书里是怎么写的？',[
   '请用“从腕后直出次指内廉”找回这一组的两段原文。',
   '选一处讲给同伴听。哪些字来自古书？哪些是后来加上的说明或画法？',
   '请把这一组交给同伴，让对方独自找到两段的出处。'
 ]],
 ['save','离开前','把喜欢的读法留下来',[
   '从刚才的两段中选一个你想继续读的地方。换到喜欢的读法，保存这组书签。',
   '在“手还是足”找两处“大指”，分别保存。请同伴用其中一处的阅读编号找到出处。再用示例内容，另存一组可以来回对照的画面。',
   '把收藏和作品分别备份到主持人准备的测试目录，方便下次换设备使用。'
 ]],
 ['next','第二天','还记得昨天的两条线吗？',[
   '请回到昨天的手腕画面，看看是哪一侧。能再指一遍两条线吗？',
   '重开昨天的两幅，试着按昨天的顺序来回对照。继续读昨天留下的那一组，用同一种读法。挑一句读给同伴听。'
 ]],
 ['week','第七天','换个地方还能找回来吗？',[
   '先在原来的设备和档案中重开那组对照，记住画面的顺序，再看看上次的书签。',
   '请主持人提供一个空白测试档案和上次的两份示例备份。试着分别恢复。合并两处同名收藏，指出哪一条讲的是手。',
   '核对画面顺序、原文和读法。你认出了上次留下的地方吗？'
 ]]
]
export function readingCard([,phase,title,steps],version,id){
 return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>观络 · ${phase}</title>
<style>
body{margin:auto;padding:clamp(20px,6vw,64px);max-width:35em;font:18px/1.68 system-ui,sans-serif;background:#f6f4eb;color:#153d38}
header{border-top:5px solid;padding-top:1em;color:#156255;font-weight:600}
h1{font:600 clamp(27px,5vw,38px)/1.4 serif;margin:.65em 0 1em}
ol{list-style:decimal-leading-zero;padding-left:2em}li{margin:1em 0;padding-left:.3em}li::marker{color:#975027}
footer{margin-top:2.5em;border-top:1px solid #a8bdb3;padding-top:1em;font-size:14px;color:#42615b}
small{display:block;margin-top:1em}@media print{body{background:white}}
</style></head><body><header>观络　·　${phase}</header><main><h1>${title}</h1><ol>${steps.map(s=>'<li>'+s+'</li>').join('')}</ol></main>
<footer>请只用测试档案和示例内容。遇到不清楚的地方可以求助，也可以随时停下。<small>观察中医的文化脉络　·　${version}　${id}</small></footer></body></html>`
}
