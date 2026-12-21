import {wristSources} from './wristQuiz.js'
import {word} from './timeWords.js'
import {captureLens} from './captureLens.js'
import {modalInk} from './inkPass.js'
import {mountTour} from '../examples/hand-tour/tour.js'
import page from '../examples/hand-tour/page.html'

// Keep the offline page and desktop view on the same trajectory and timeline.
// Mount once, on first use, so the main atlas opens without a second WebGL scene.
export function handTour(beforeOpen,save,share,read){
  const dialog=document.createElement('dialog')
  dialog.id='handTour'
  dialog.setAttribute('aria-label','肺经主线和支脉的三维演示')
  document.body.append(dialog)
  let tour,hide,notice,host,wash,ticket=0
  dialog.addEventListener('close',()=>{
    ticket++
    clearTimeout(hide)
    if(notice)notice.textContent=''
    tour?.pause()
    wash?.dispose();wash=null
  })
  function mount(){
    host=document.createElement('div')
    dialog.append(host)
    const root=host.attachShadow({mode:'open'})
    const template=new DOMParser().parseFromString(page,'text/html')
    root.append(template.querySelector('style'),template.querySelector('main'))
    const exit=root.getElementById('exit')
    exit.hidden=false
    exit.onclick=()=>dialog.close()
    exit.focus()
    const style=document.createElement('style')
    style.textContent=`#saveHand{padding:7px 16px;border:1px solid #44736c;border-radius:20px;color:var(--jade);font-size:14px}
      #handSaved:not(:empty){position:absolute;bottom:30%;left:50%;transform:translateX(-50%);background:#083833f0;color:#f6f1dc;padding:10px 16px;border-radius:14px;z-index:4;pointer-events:none;min-width:min(80%,320px)}
      #bar{position:static;opacity:1;accent-color:var(--gold);grid-row:2;height:18px}
      #reset{min-width:50px;min-height:34px}
      footer{gap:6px}
      #segments button{padding:8px 0 4px}
      main[lang=en] #step{letter-spacing:.02em}
      main[lang=en] section h1{letter-spacing:0;line-height:1.15}
      main[lang=en] #segments button{white-space:normal}
      main[lang=en] #handReadings button{white-space:normal;text-align:left}
      @media(max-width:560px){
        main[lang=en] section h1{font-size:clamp(18px,5vw,24px)}
        main[lang=en] #step:before{display:none}
        main[lang=en] #words{font-size:13px;line-height:1.42}
        main[lang=en] header{gap:7px}
        main[lang=en] .brand svg{display:none}
        main[lang=en] #reset{min-width:0}
        main[lang=en] .line:last-child{line-height:1.3}
      }
      #voice:disabled{display:none}
      #voice:disabled+#more{margin-left:auto}
      @media(max-width:780px),(max-height:520px){
        main{min-height:500px;display:grid;grid-template-rows:auto auto minmax(0,1fr) auto}
        header,footer,section,figure{position:relative;inset:auto;transform:none;width:auto;height:auto}
        header{grid-row:1;padding:0 5%;height:52px;gap:10px}
        header button{font-size:13px;min-height:38px}
        section{grid-row:2;padding:0 5%}
        h1{margin:3px 0 6px}#start{margin:8px 0 0;padding:9px 16px}
        figure{grid-row:3;min-height:0;overflow:hidden}
        figure:before{top:50%;left:50%;width:min(78vw,46dvh)}
        figure:after{background:linear-gradient(#07171f,transparent 10%,transparent 92%,#07171f)}
        footer{grid-row:4;gap:4px;padding:0 4% max(6px,env(safe-area-inset-bottom))}
        #saveHand{padding:6px 12px;font-size:13px}
        #segments{gap:6px}#segments button{font-size:clamp(11px,3.1vw,14px);min-height:34px}
        .line:last-child span+span{display:none}
      }
      @media(max-width:369px){
        header{gap:7px}.brand{font-size:18px;gap:5px}.brand svg{width:20px}header button{font-size:12px}
        #segments{gap:3px}#words{font-size:13px}h1{font-size:20px}
      }
      @media(max-height:520px) and (min-width:535px){
        main{min-height:304px;grid-template-columns:38% 62%;grid-template-rows:44px minmax(0,1fr) auto}
        header{grid-column:1/-1;height:44px}
        section{grid-column:1;grid-row:2;align-self:center;padding:0 0 0 9%}
        h1{font-size:clamp(19px,2.7vw,27px);margin:2px 0 5px}h1 br{display:none}
        small{font-size:10px;letter-spacing:.1em}
        #words{font-size:13px;line-height:1.48}#start{font-size:13px;margin-top:7px;padding:6px 14px}
        figure{grid-column:2;grid-row:2}
        footer{grid-row:3;grid-column:1/-1;grid-template-columns:44% 1fr;gap:0 2%;padding:0 4% 6px}
        #clock{letter-spacing:0;white-space:nowrap}
        #saveHand{padding-inline:6px}
        #reset{min-width:42px}
        main[lang=en] #step:before{display:none}
        main[lang=en] #step{letter-spacing:0}
        #bar{grid-row:2;grid-column:1}#segments{grid-row:1;grid-column:2}
        .line{font-size:10px}#segments i{display:none}#segments button{font-size:12px}
        .line:last-child{grid-row:2;grid-column:2}
      }
      :host(.ink){--jade:#135949;--gold:#89520a;--soft:#4c5d59;color:#192f2d;background:#f6f1e4}
      :host(.ink) main{background:var(--paper-texture),radial-gradient(ellipse at 65% 40%,#fffdf5,#e7e0cb)}
      :host(.ink) figure:before{border-color:#8d7e6333;box-shadow:0 0 0 46px #876f3c09}
      :host(.ink) figure:after{background:linear-gradient(90deg,#f6f1e4 2%,#f6f1e4c7 19%,transparent 48%)}
      :host(.ink) :is(.brand,#segments button,#segments i,#words,.line){color:var(--soft)}
      :host(.ink) :is(#start,#segments button[aria-current=true]){color:#fffaef;background:#a7351f}
      :host(.ink) #segments button[aria-current=true] i{color:inherit}
      :host(.ink) .brand svg{stroke:#a7351f}
      :host(.ink) .tag{background:#fbf5e6ec;text-shadow:none;padding:4px 8px;border-radius:12px}
      :host(.ink) dialog{color:#17312c;background:#f8f4e9}
      @media(max-width:780px){:host(.ink) figure:after{background:none}}`
    root.append(style)
    const sources=root.getElementById('handReadings')
    const translate=()=>{
      sources.innerHTML=wristSources(document.documentElement.lang)
      dialog.setAttribute('aria-label',word('肺经主线和支脉的三维演示','Lung channel · Main path and branch'))
      tour?.language(document.documentElement.lang)
    }
    translate()
    document.addEventListener('guanluo:language',translate)
    sources.onclick=event=>{
      const button=event.target.closest('[data-wrist-read]')
      if(!button)return
      const frame=tour.snapshot()
      root.getElementById('notes').close()
      dialog.close()
      read(Number(button.dataset.wristRead),{
        hand:true,label:word('返回手部短片','Back to film'),run:()=>open(frame)
      })
    }
    const button=document.createElement('button')
    button.id='saveHand';button.textContent='保存画面';button.disabled=true
    notice=document.createElement('output')
    notice.id='handSaved';notice.setAttribute('role','status')
    const reset=root.getElementById('reset')
    reset.textContent='回正 ↺'
    const send=button.cloneNode()
    send.id='shareHand';send.textContent='分享'
    send.onclick=()=>{tour.pause();share()}
    reset.before(button,send)
    style.textContent+='#shareHand{color:var(--jade);font-size:13px;min-width:38px;min-height:36px}@media(max-width:360px){#saveHand{padding:4px}}'
    root.querySelector('main').append(notice)
    tour=mountTour(root,(renderer,scene,camera)=>{
      if(dialog.open&&host.classList.contains('ink')){
        wash??=modalInk(renderer)
        if(wash)return wash.draw(()=>renderer.render(scene,camera))
      }
      renderer.render(scene,camera)
    })
    tour.ready.then(()=>{send.disabled=button.disabled=!tour.snapshot()})
    button.onclick=()=>{
      clearTimeout(hide)
      save(notice)
      hide=setTimeout(()=>notice.textContent='',3300)
    }
  }
  function open(saved){
    if(dialog.open)return
    const token=++ticket
    beforeOpen()
    dialog.showModal()
    const mounted=!!tour
    if(!mounted)mount()
    host.classList.toggle('ink',document.documentElement.dataset.art==='ink')
    if(mounted)tour.refresh()
    if(saved)tour.ready.then(()=>{
      if(dialog.open&&ticket===token){
        if(saved.direct)tour.seek(saved.time)
        else tour.restore(saved)
      }
    })
  }
  const lens=(w,h)=>captureLens(...tour.view(),w,h,!!wash)
  return {open,lens,snapshot:()=>tour?.snapshot(),get active(){return dialog.open}}
}
