import {mountTour} from '../examples/hand-tour/tour.js'
import page from '../examples/hand-tour/page.html'

// Keep the offline page and desktop view on the same trajectory and timeline.
// Mount once, on first use, so the main atlas opens without a second WebGL scene.
export function handTour(beforeOpen){
  const dialog=document.createElement('dialog')
  dialog.id='handTour'
  dialog.setAttribute('aria-label','肺经主线和支脉的三维演示')
  document.body.append(dialog)
  let tour
  dialog.addEventListener('close',()=>tour?.pause())
  function open(){
    if(dialog.open)return
    beforeOpen()
    dialog.showModal()
    if(tour){tour.refresh();return}
    const host=document.createElement('div')
    dialog.append(host)
    const root=host.attachShadow({mode:'open'})
    const template=new DOMParser().parseFromString(page,'text/html')
    root.append(template.querySelector('style'),template.querySelector('main'))
    const exit=root.getElementById('exit')
    exit.hidden=false
    exit.onclick=()=>dialog.close()
    exit.focus()
    tour=mountTour(root)
  }
  return {open,get active(){return dialog.open}}
}
