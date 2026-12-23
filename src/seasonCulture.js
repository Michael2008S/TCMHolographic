import {readingWordsForCommand} from './lessonPhrases.js'
import {seasonPlace,seasonCode} from './passageAnchor.js'
import {simplifiedCommand} from './chineseScript.js'
import {publicAtlas} from './shareLink.js'
import {downloadText} from './storySheet.js'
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
// Both excerpts are openings in the same chapter. Leave their script intact.
const contexts=['春三月，此謂發陳。天地俱生，萬物以榮。','夏三月，此謂蕃秀。天地氣交，萬物華實。','秋三月，此謂容平。天氣以急，地氣以明。','冬三月，此謂閉藏。水冰地坼，無擾乎陽。']
export function seasonReading(first=0,lang=timeLang(),peer=3-first,origin={}){
 if(![0,1,2,3].includes(peer)||peer===first)throw Error('无效对照季')
 const w=(cn,en)=>word(cn,en,lang)
 const source=w('《素问·四气调神大论篇第二》','Suwen · Chapter 2')
 const middle=first===1||first===2
 const entries=[first,peer].map((i,at)=>{
   const place=seasonPlace(first,'opening',at,origin.step,origin.term,origin.via,peer)
   const t=seasonWords(i,lang)
   return {index:i,readingURL:publicAtlas+seasonCode(place),line:t.line,ref:source+' · '+t.label+w('段开头',' opening'),
     quote:contexts[i],
     gloss:i===1?w('读“蕃秀”时，接着看“華實”，把视线从花移向果实。','Read 蕃秀 alongside 華實. Shift your attention from blossom to fruit.'):
       i===2?w('读“容平”时，找下一句中分别写天与地的两个字“急”和“明”。','Read 容平 with the paired descriptions of sky and earth. Look for 急 and 明.'):
       i===0?w('读“发”时，接着找“生”和“荣”，看这一段如何展开春景。','Read 發 with 生 and 榮 in the next sentence. Look for an image of emerging life.'):
       w('读“藏”时，接着找“冰”和“坼”，想一想藏在地表之下的景象。','Read 藏 with 冰 and 坼 in the next sentence. Imagine what stays out of sight beneath the ground.'),
     scene:t.plain,task:t.stops[0].prompt,url:publicAtlas+'#scene/1/season/'+i+'/0'}
 })
 const note=w('这是同篇两段。释读和选景待复核。模型任务由编者另选，现代节律资料需另查，不能从古文推出个人作息。','Two passages from one chapter. Readings and imagery await review. Model tasks are separate editorial choices. Modern rhythms need independent sources. These excerpts give no personal schedule.')
 const title=(first>1||peer!==3-first?[first,peer].map(i=>seasonWords(i,lang).label).join(' / ')+w('对读',' comparison'):middle?w('夏秋对读','Summer and autumn'):w('春冬对读','Spring and winter'))+' · '+entries.map(e=>e.line).join(' / ')
 const labels=[w('原句','Text'),w('读词','Reading'),w('编者景物','Editorial imagery'),w('另看人体','Model task')]
 const rows=entries.map(e=>[e.ref+' · '+e.line,...[e.quote,e.gloss,e.scene,e.task].map((v,j)=>labels[j]+' · '+v)])
 const focus=origin.section==='opening'?origin.at:0
 const text=[title,w('从当前句重开对读','Reopen at the selected line'),entries[focus].readingURL,
   ...entries.map((e,i)=>[...rows[i],seasonSource,w('从本句重开对读','Reopen from this line'),e.readingURL,w('另看人体第一站','Model stop 1'),e.url].join('\n')),note].join('\n\n')
 return {entries,title,rows,text,note}
}
export function shapeReading(lang=timeLang()){
 const w=(a,b)=>word(a,b,lang)
 return [
   {ref:w('上古天真论篇第一','Suwen · Chapter 1'),quote:'故能形與神俱',url:seasonSource.split('#')[0]+'#上古天真論篇第一',
    note:w('读“俱”，看“形”和哪个字并列。这里把形与神放在一起读。','Look at 俱. Which character stands alongside 形? Read 形 and 神 as a pair.')},
   {ref:w('四气调神大论篇第二 · 春段','Suwen · Chapter 2 · Spring'),quote:'被髮緩形',url:seasonSource,
    note:w('转到春段，读“缓”怎样修饰“形”。两处同字的语境不同，图中没有对应的定位点。','In the spring passage, see how 緩 modifies 形. The contexts differ. Neither gives a model location.')}
 ]
}
function seasonPair(index,lang,peer){
 const w=(cn,en)=>word(cn,en,lang),pair=seasonReading(index,lang,peer)
 return `<details id="seasonPair"><summary>${pair.title}</summary>
  ${pair.rows.map((rows,i)=>`<article><strong>${rows[0]}</strong>
   ${rows.slice(1).map(line=>'<p>'+line+'</p>').join('')}
   <a href="${seasonSource}" target="_blank" rel="noreferrer">${w('核对出处','Check source')} ↗</a>
   <button data-pair-tour="${pair.entries[i].index}">${w('看人体第一站','View model stop 1')}</button></article>`).join('')}
  <small>${pair.note}</small>
  <button id="seasonSave">${w('保存对读文本','Save reading as text')}</button>
  <button id="seasonCopy">${w('复制两段与观察链接','Copy readings and model links')}</button>
  <small role="status"></small><textarea readonly hidden aria-label="${w('对读文本','Reading text')}"></textarea></details>`
}
export function culturePanel(index,lang=timeLang(),peer){
 const t=seasonWords(index,lang)
 const say=(cn,en)=>word(cn,en,lang)
 return `<section id="seasonCulture">
  <small>${say('《素问·四气调神大论》摘词','Suwen · Four seasons · Key phrase')}</small>
  <div><b lang="zh-Hant">「${t.line}」</b> · ${say('白话导读','One reading')}</div>
  <p>${t.plain}</p>
  <details id="seasonPeer"><summary>${say('换一季对读','Compare seasons')}</summary>
   <div class="peerTabs">${tours.map((_,i)=>i===index?'':`<button data-peer-season="${i}">${seasonWords(i,lang).label}</button>`).join('')}</div>
   <article aria-live="polite"></article>
   <button id="pairChosen">${say('按这两季对读','Read these two seasons')}</button>
   <button id="peerJump"></button>
  </details>
  ${seasonPair(index,lang,peer)}
  <details id="shapeReading"><summary>${say('跨篇读“形”','Compare 形 in two chapters')}</summary>
   ${shapeReading(lang).map(e=>`<article><a href="${e.url}" target="_blank" rel="noreferrer">${e.ref} ↗</a><blockquote>${e.quote}</blockquote><p>${say('编者导读 · ','Editorial note · ')}${e.note}</p></article>`).join('')}
  </details>
  <p>${t.question}</p>
  <button id="askSeason" data-culture="season">${say('问这一季','Ask about this season')}</button>
  <a href="${seasonSource}" target="_blank" rel="noreferrer">${say('《素问》卷一 · 整理稿 ↗','Suwen, vol. 1 · Transcription ↗')}</a>
  <small>${say('白话和景物由观络编写，待复核。身体观察另选主题，不能据此推断脏腑变化。','Interpretations and scenery are editorial and await review. The separate model activity cannot predict changes in organs.')}</small>
 </section>`
}
export function bindCulture(index,open,select,peer,origin=()=>undefined){
 const panel=document.getElementById('seasonPeer')
 if(!panel)return
 const buttons=panel.querySelectorAll('[data-peer-season]'),jump=panel.querySelector('#peerJump')
 function show(i){
   const other=seasonWords(i)
   for(const b of buttons)b.setAttribute('aria-pressed',String(+b.dataset.peerSeason===i))
   panel.querySelector('article').textContent='「'+other.line+'」 · '+other.plain
   jump.textContent=word('去看'+other.label+'季 · '+other.name,'Explore '+other.label+' · '+other.name)+' →'
   jump.onclick=()=>open(i)
   panel.querySelector('#pairChosen').onclick=()=>{
     select(i)
     const pair=document.getElementById('seasonPair')
     pair.open=true;pair.querySelector('summary').focus()
   }
 }
 for(const b of buttons)b.onclick=()=>show(+b.dataset.peerSeason)
 show(peer??(index+1)%4)
 const pair=document.getElementById('seasonPair')
 if(!pair)return
 const status=pair.querySelector('[role=status]'),box=pair.querySelector('textarea')
 for(const b of pair.querySelectorAll('[data-pair-tour]'))b.onclick=()=>open(+b.dataset.pairTour,0)
 function manual(text){
   box.hidden=false;box.value=text;box.focus();box.select()
   status.textContent=word('请手动复制下方文本。','Copy the text below manually.')
 }
 pair.querySelector('#seasonSave').onclick=()=>{
   const {text}=seasonReading(index,timeLang(),peer,origin())
   try{downloadText(peer!==undefined&&peer!==3-index?`guanluo-seasons-${index}-${peer}.txt`:index===1||index===2?'guanluo-summer-autumn.txt':'guanluo-spring-winter.txt',text,'text/plain')}
   catch{manual(text)}
 }
 pair.querySelector('#seasonCopy').onclick=async()=>{
   const {text}=seasonReading(index,timeLang(),peer,origin())
   try{await navigator.clipboard.writeText(text);box.hidden=true;status.textContent=word('两段及链接已复制。','Both excerpts and links copied.')}
   catch{manual(text)}
 }
}

const normal=s=>simplifiedCommand(s.toLowerCase()).replace(/[謂]/g,'谓').replace(/[\s\p{P}]/gu,'')
const chapter=['四气调神大论','四气调神大论篇第二','素问四气调神大论','素问四气调神大论篇第二','suwenchapter2','fourseasons']
export function seasonEntries(raw,section){
 if(!['全部','漫游'].includes(section)||raw.length>96)return []
 const q=normal(readingWordsForCommand(raw)).replace(/^(?:我想看|查看|搜索|请问)/,'')
 if(!q)return []
 const term=solar.findIndex(([name])=>normal(name)===q)
 if(term>=0)return [{kind:'term',key:term,section:'漫游',culture:true,rank:-2,title:terms[term].name,english:solar[term][0],detail:terms[term].title,enDetail:solar[term][1]}]
 const shape=shapeReading('zh-CN').flatMap(({ref,quote},i)=>{
   if(q!=='形'&&q!==normal(quote)&&!(i===0&&['上古天真论','上古天真论篇第一','素问上古天真论','suwenchapter1'].includes(q)))return []
   const en=shapeReading('en')[i]
   return [{kind:'season',key:0,shape:i,choose:q==='形',section:'漫游',culture:true,rank:-2,title:ref+' · '+quote,english:en.ref+' · '+quote,detail:'跨篇读形',enDetail:'Compare 形'}]
 })
 if(shape.length)return shape
 const ordered=/^([春夏秋冬])(?:与|和)?([春夏秋冬])对读$/.exec(q)
 if(ordered&&ordered[1]!==ordered[2]){
   const [season,peer]=ordered.slice(1).map(s=>'春夏秋冬'.indexOf(s))
   const rows=seasonReading(season,'zh-CN',peer).entries
   return rows.map(({index:key,line,quote},at)=>({kind:'season',key,openPair:true,section:'漫游',culture:true,rank:-2,choose:true,
     title:seasonWords(key,'zh-CN').label+'季 · '+line,english:seasonWords(key,'en').label+' · '+line,
     detail:'四气调神大论 · '+quote,enDetail:'Suwen · Chapter 2 · '+quote,ordered:{season,peer,at}}))
 }
 const both=['春冬对读','春冬對讀','发陈和闭藏','springandwinter'].includes(q)
 const summer=['夏秋对读','蕃秀和容平','summerandautumn'].includes(q)
 const rows=[]
 for(const [key,quote] of contexts.entries()){
   const t=seasonWords(key,'zh-CN'),en=seasonWords(key,'en')
   if(!(summer&&(key===1||key===2))&&!(both&&(key===0||key===3))&&!chapter.includes(q)&&
      !(q.length>=2&&normal(quote).includes(q))&&q!==normal(en.label+' opening')&&q!==normal(t.line+'是什么意思'))continue
   rows.push({kind:'season',key,openPair:true,section:'漫游',culture:true,rank:-2,
     title:t.label+'季 · '+t.line,english:en.label+' · '+t.line,detail:'四气调神大论 · '+quote,enDetail:'Suwen · Chapter 2 · '+quote})
 }
 return rows.map(r=>({...r,choose:rows.length>1}))
}
