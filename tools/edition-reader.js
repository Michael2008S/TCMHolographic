// Runs inside the single-file reader. It only traverses the pre-rendered
// approved pages. There is no atlas router, cache or network request.
const pages=[...document.querySelectorAll('article')]
const tabs=[...document.querySelectorAll('nav button')]
const select=id=>document.getElementById(id)
let active=0
function show(number){
 if(!Number.isInteger(number)||number<0||number>=pages.length)return
 active=number
 pages.forEach((item,i)=>item.hidden=i!==active)
 tabs.forEach((tab,i)=>tab.setAttribute('aria-current',String(i===active)))
 select('back').disabled=active===0
 select('next').disabled=active===pages.length-1
 const heading=pages[active].querySelector('h1')
 heading.focus({preventScroll:true})
 tabs[active].scrollIntoView({block:'nearest',inline:'nearest'})
 window.scrollTo(0,0)
 document.dispatchEvent(new Event('edition-page'))
}
tabs.forEach((tab,i)=>tab.onclick=()=>show(i))
select('back').onclick=()=>show(active-1)
select('next').onclick=()=>show(active+1)
for(const button of document.querySelectorAll('.quiz button')){
 button.onclick=()=>{
   const quiz=button.parentElement
   for(const node of quiz.querySelectorAll('button'))node.setAttribute('aria-pressed',String(node===button))
   for(const node of quiz.querySelectorAll('p'))node.hidden=node.dataset.result!==button.dataset.result
 }
}
select('savePage').onclick=()=>{
 const page=pages[active]
 const file=new Blob([page.querySelector('[data-export]').content.textContent],{type:'text/plain;charset=UTF-8'})
 const link=document.createElement('a')
 link.href=URL.createObjectURL(file)
 link.download='观络-专题-'+document.body.dataset.edition.slice(0,12)+'-'+(active+1)+'.txt'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
