import {word,timeLang} from './timeWords.js'
import {terms,termDate,termStart} from './solarTerms.js'
import {tours} from './seasonTours.js'
import {solar,seasons as stops} from './topicEnglish.js'

export const seasonSource='https://zh.wikisource.org/zh/黃帝內經/素問第一卷#四氣調神大論篇第二'
const readings=[
 ['發陳','用新芽破土想一想“发”。古人写春天，把注意力放在万物重新舒展上。','Picture a shoot breaking through soil. This reading of spring draws attention to life unfolding again.',
 '找一找萌芽和枝叶，哪一处最先让你感到春天？','What is the first sign of spring you notice, a bud or a leaf?',
 'Spring','Blossoms','An arm unfolds','From shoulder to fingertips'],
 ['蕃秀','“蕃”有茂盛的意思。看夏日枝叶铺开、花果渐多的景象。','Think of abundance. Leaves spread and flowers and fruit fill the summer landscape.',
 '同一株树，夏日的树影和春日有什么不同？','How might the shade of one tree change from spring to summer?',
 'Summer','Lotus breeze','Blood vessels','From the heart to two kinds of vessel'],
 ['容平','从秋日庄稼渐熟、收成入仓的画面，读出由繁盛转向平稳的意味。','Imagine crops ripening and the harvest coming in. The image shifts from abundance to a calmer pace.',
 '想想秋收。什么被收拢，什么仍留在田里？','At harvest, what is gathered and what stays in the field?',
 'Autumn','Maple leaves','Breathing','From airway branches to the diaphragm'],
 ['閉藏','从冬日种子藏于土中，理解“藏”字。这里用景物帮助读古文。','Imagine a seed resting in soil through winter. This image helps explain the idea of keeping something in reserve.',
 '和春天的新芽对读，冬天有哪些变化藏在视线之外？','Compared with spring shoots, what might stay out of sight in winter?',
 'Winter','Snow and pine','The skeleton','From skull and spine to pelvis']
]
const scenes=['A new bud','Rain by a stream','Spring thunder','Day meets night','Clear hills','New leaves',
 'Leafy shade','Ripening grain','Wind in the wheat','A long day','Lotus breeze','A passing shower',
 'A falling leaf','Fading heat','Dew on grass','Paired silhouettes','Moonlit dew','Frost on branches',
 'A quiet landscape','First snow','Snowy peaks','Light in a long night','Wind on the ridge','Waiting for spring']
export function termWords(i,lang=timeLang()){
 const term=terms[i]
 const [name,title,prompt]=solar[i]
 const w=(cn,en)=>word(cn,en,lang)
 return {...term,name:w(term.name,name),title:w(term.title,title),poem:w(term.poem,scenes[i]),prompt:w(term.prompt,prompt)}
}
export function seasonWords(i,lang=timeLang()){
 const [line,plain,en,ask,askEn,season,image,title,lead]=readings[i]
 const tour=tours[i],w=(cn,english)=>word(cn,english,lang)
 return {...tour,line,plain:w(plain,en),question:w(ask,askEn),label:w(tour.label,season),poem:w(tour.poem,image),
   name:w(tour.name,title),lead:w(tour.lead,lead),
   terms:tour.terms.map(t=>termWords(t.index,lang)),
   stops:tour.stops.map((s,j)=>{
     const [,part,prompt]=stops[3*i+j]
     return {...s,label:w(s.label,part),title:w(s.title,part),prompt:w(s.prompt,prompt)}
   })}
}
export function localTermDate(year,index,full=false,lang=timeLang()){
 if(lang!=='en')return termDate(year,index,full)
 return new Date(termStart(year,index)).toLocaleDateString('en-GB',{month:'short',day:'numeric',...(full?{year:'numeric'}:{})})
}
export function culturePanel(index,lang=timeLang()){
 const t=seasonWords(index,lang)
 const say=(cn,en)=>word(cn,en,lang)
 return `<section id="seasonCulture">
  <small>${say('《素问·四气调神大论》摘词','Suwen · Four seasons · Key phrase')}</small>
  <div><b lang="zh-Hant">「${t.line}」</b> · ${say('白话导读','One reading')}</div>
  <p>${t.plain}</p>
  <details id="seasonPeer"><summary>${say('换一季对读','Compare seasons')}</summary>
   <div class="peerTabs">${tours.map((_,i)=>i===index?'':`<button data-peer-season="${i}">${seasonWords(i,lang).label}</button>`).join('')}</div>
   <article aria-live="polite"></article>
   <button id="peerJump"></button>
  </details>
  <p>${t.question}</p>
  <button id="askSeason" data-culture="season">${say('问这一季','Ask about this season')}</button>
  <a href="${seasonSource}" target="_blank" rel="noreferrer">${say('《素问》卷一 · 整理稿 ↗','Suwen, vol. 1 · Transcription ↗')}</a>
  <small>${say('白话和景物由观络编写，待复核。身体观察另选主题，不能据此推断脏腑变化。','Interpretations and scenery are editorial and await review. The separate model activity cannot predict changes in organs.')}</small>
 </section>`
}
export function bindCulture(index,open){
 const panel=document.getElementById('seasonPeer')
 if(!panel)return
 const buttons=panel.querySelectorAll('[data-peer-season]'),jump=panel.querySelector('#peerJump')
 function show(i){
   const other=seasonWords(i)
   for(const b of buttons)b.setAttribute('aria-pressed',String(+b.dataset.peerSeason===i))
   panel.querySelector('article').textContent='「'+other.line+'」 · '+other.plain
   jump.textContent=word('去看'+other.label+'季 · '+other.name,'Explore '+other.label+' · '+other.name)+' →'
   jump.onclick=()=>open(i)
 }
 for(const b of buttons)b.onclick=()=>show(+b.dataset.peerSeason)
 show((index+1)%4)
}
