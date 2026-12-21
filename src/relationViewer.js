// This viewer is self-contained. The exported HTML has no runtime
// dependency on the atlas, service worker, storage, speech or a network.
export const cardStyle=`
*{box-sizing:border-box}
html{background:#e9e6dc;color:#203b37;font:16px/1.6 system-ui,sans-serif}
body,h1,p{margin:0}
[hidden],.js,html[lang="en"] [data-copy]:not([data-copy="en"]),html[lang="zh-CN"] [data-copy]:not([data-copy="zh-CN"]),html[lang="zh-Hant"] [data-copy]:not([data-copy="zh-Hant"]){display:none!important}
html.ready .js:not([hidden]){display:block!important}
main{max-width:660px;margin:auto;background:#faf8f0;min-height:100vh;padding:clamp(14px,4vw,30px);overflow-wrap:anywhere}
header,.address,#status,.buttons{display:flex;align-items:center;justify-content:space-between;gap:8px}
button,select{font:inherit;line-height:1.25;color:#195449;background:#eff3ea;border:1px solid #94b6a9;border-radius:10px;min-height:44px;padding:6px 12px;cursor:pointer}
:focus-visible{outline:3px solid #a44518;outline-offset:3px}
.brand{font-size:14px;color:#3f635c;letter-spacing:.5px}
select{font-size:16px;max-width:48%;padding:6px}
h1{font:600 clamp(22px,5vw,32px)/1.32 Georgia,serif;margin:12px 0 6px}
.intro,.limit,footer,aside{font-size:14px;color:#52675f}
nav{margin-top:12px}
nav button{font:600 14px/1.4 monospace;margin:0 7px 4px 0}
#play,[aria-current="step"]{background:#126252;color:white;border-color:#126252}
article{margin:10px 0 14px;border-radius:18px;padding:clamp(12px,3.5vw,24px);background:#103c3b;color:#f9fbf5}
article header{font-size:13px;color:#addbd0}
article header b{font:700 15px monospace;color:#ffcf87}
.figure{display:grid;grid-template-columns:minmax(0,1fr) 48px minmax(0,1fr);align-items:center;margin:15px 0 18px;row-gap:9px;text-align:center}
.verb{grid-area:1/1/2/-1;font-size:14px;color:#e5eede}
.node{display:grid;place-items:center;padding:10px 5px;min-height:74px;border:1px solid #548982;border-radius:14px;font:600 clamp(15px,3.5vw,20px)/1.3 system-ui}
.start{grid-area:2/1}.goal{grid-area:2/3}
.arrow{position:relative;height:2px;background:#a7cabc;grid-area:2/2}
.arrow:after{content:"";position:absolute;right:2px;top:-4px;width:8px;height:8px;border-top:2px solid #a7cabc;border-right:2px solid #a7cabc;transform:rotate(45deg)}
.arrow i{position:absolute;left:0;top:-4px;width:10px;height:10px;border-radius:100%;background:#ffcf87}
[data-stage="1"] .arrow i{left:40%}
[data-stage="2"] .arrow i{left:76%}
[data-stage="0"] .start,[data-stage="2"] .goal{background:#c8f2db;color:#103c3b;border-color:#c8f2db}
[data-stage="1"] .verb{color:#ffcf87;font-weight:bold}
[data-stage="1"] .arrow{background:#ffcf87}
.meaning{line-height:1.66}
.limit{color:#bdd4cd;margin-top:8px}
details{font-size:14px;margin-top:12px;border-top:1px solid #47716a}
summary{padding:9px 0 0;cursor:pointer;color:#ffda9f}
a{color:#075c50;text-underline-offset:3px}
details a{display:block;margin-top:7px;color:#c4f4e6}
#status{font-size:14px;color:#38655d;font-variant-numeric:tabular-nums}
input{width:100%;height:28px;margin:4px 0;accent-color:#146658}
.buttons button{flex:1;min-width:0;padding:8px 4px}
button:disabled{opacity:.45;cursor:default}
aside{margin:18px 0 10px;padding:12px 0;border-block:1px solid #cdd7ca}
.address{gap:14px;margin:10px 0}
.address a{display:block;padding:9px 0}
footer img{width:min(30%,116px);image-rendering:pixelated}
footer div{flex:1;min-width:0}
footer code{display:block;margin-top:5px;font-size:12px;overflow-wrap:anywhere}
@media(prefers-reduced-motion:no-preference){.arrow i{transition:left .6s ease}.node{transition:background .3s,color .3s}}
@media(max-width:360px){main{padding:11px}article{padding:12px}.figure{grid-template-columns:minmax(0,1fr) 32px minmax(0,1fr)}.buttons{gap:5px}.buttons button{font-size:14px}}
@media print{html.ready .js:not([hidden]){display:none!important}article[hidden]{display:block!important}article{break-inside:avoid;color:black;background:white;border:1px solid #888}article *{color:black!important}.arrow{border:1px solid black}}
`

// Keep all data in escaped HTML. The script has no dynamic code or data input.
export const cardPlayer=`(()=>{
 const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)]
 const root=document.documentElement,links=all('[data-go]'),pages=all('article'),last=pages.length*3-1
 let pos=0,timer=0
 function paint(n){
   pos=Math.min(last,Math.max(0,n))
   const page=Math.floor(pos/3)
   if(pos===last)pause()
   pages.forEach((el,i)=>{el.hidden=i!==page;el.dataset.stage=pos%3})
   links.forEach((el,i)=>el.setAttribute('aria-current',i===page?'step':'false'))
   $('timeline').value=pos
   $('back').disabled=!pos
   $('next').disabled=pos===last
   $('position').textContent=(pos+1)+' / '+(last+1)
   all('#status b').forEach((el,i)=>el.hidden=i!==pos%3)
   state()
 }
 function state(){
   $('play').setAttribute('aria-pressed',String(!!timer))
   all('#play b').forEach((el,i)=>el.hidden=i!==(timer?1:pos===last?2:0))
 }
 function pause(){clearInterval(timer);timer=0;state()}
 function seek(n){pause();paint(n)}
 $('language').onchange=()=>{
   pause();root.lang=$('language').value
   document.title=document.querySelector('h1 [data-copy="'+root.lang+'"]').textContent+' · 观络'
 }
 $('back').onclick=()=>seek(pos-1)
 $('next').onclick=()=>seek(pos+1)
 $('play').onclick=()=>{
   if(timer)return pause()
   if(pos===last)paint(0)
   timer=setInterval(()=>paint(pos+1),2300)
   state()
 }
 $('timeline').oninput=()=>seek(+$('timeline').value)
 links.forEach((el,i)=>el.onclick=()=>seek(i*3))
 all('details').forEach(el=>el.ontoggle=()=>{if(el.open)pause()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 window.addEventListener('pagehide',pause)
 document.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,select'))return
   const n=({ArrowLeft:pos-1,ArrowRight:pos+1,Home:0,End:last})[e.key]
   if(Number.isInteger(n)){e.preventDefault();seek(n)}
 })
 paint(0);root.classList.add('ready')
})()`
