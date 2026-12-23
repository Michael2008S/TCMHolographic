import {simplifiedCommand} from './chineseScript.js'
import {readings,readingLink} from './readings.js'
import {pairingFor} from './versePairs.js'
import {word,timeLang,readingWords,hourWords,hourSource} from './timeWords.js'
import {moment,hourReading,minuteText} from './hours.js'
import {termWords,seasonWords,seasonSource} from './seasonCulture.js'
import {topicPassage,passageRows} from './seasonPlaces.js'
import {calendarSource,positionSource} from './solarTerms.js'
import {blockedDemo} from './navigation.js'

// Buttons and typed questions use the same small, exact vocabulary. Read
// the active scene each time. A cached prompt cannot refer to a stale verse.
const questions={
 plain:['这句怎么读？','What does this line mean?'],
 source:['原文出自哪里？','Where is this line from?'],
 picture:['图中哪些是示意？','What does the diagram add?'],
 compare:['和另一句对读','Compare the two lines'],
 hour:['这个时辰怎么来的？','Where does this hour come from?'],
 term:['这个节气怎么定的？','How is this solar term set?'],
 season:['这个季节怎么读？','What does this season mean?'],
 peer:['和下一季对读','Compare with the next season']
}
const aliases={
 '这句是什么意思':'plain','这句话什么意思':'plain','这句话怎么理解':'plain','白话怎么说':'plain','原文是什么意思':'plain',
 '这句话出自哪里':'source','这句出自哪本书':'source','这句是哪一篇的':'source','这句的出处':'source','原文出处':'source',
 '图上怎么找':'picture','怎么看这幅图':'picture','图中画的是什么':'picture','为什么这样画':'picture',
 '这两句有什么区别':'compare','两句怎么对读':'compare','为什么是这个时辰':'hour','时辰的依据是什么':'hour',
 '这个节气怎么来的':'term','节气的依据是什么':'term','四季的原文是什么':'season','这一季是什么意思':'season','换一季对读':'peer'
}
const clean=s=>s.trim().toLowerCase().replace(/[？?。.！!]$/,'').replace(/^(?:请问|请|please )/,'').trim()
export function culturePrompt(key,lang=timeLang()){
 const pair=Object.hasOwn(questions,key)&&questions[key]
 return pair&&word(...pair,lang)
}
export function cultureIntent(raw){
 if(typeof raw!=='string'||!raw||raw.length>60||/[<>\x00-\x1f]/.test(raw))return
 const q=clean(simplifiedCommand(raw))
 const key=Object.hasOwn(aliases,q)?aliases[q]:Object.keys(questions).find(k=>questions[k].some(t=>clean(t)===q))
 if(!key||blockedDemo(raw))return
 const language=/[a-z]/.test(q)?'en':raw!==simplifiedCommand(raw)?'zh-Hant':undefined
 return {op:'culture',key,language}
}
export function cultureReply(s,key,lang=timeLang()){
 const w=(zh,en)=>word(zh,en,lang)
 const reply=(text,source,keys,references=[])=>({text,source,comparison:text.includes('\n'),prompts:keys.filter(k=>k!==key).map(k=>culturePrompt(k,lang)),references,language:lang})
 const quote=r=>'「'+r.line+'」'
 const cite=r=>({type:w('《灵枢·经脉第十》','Lingshu · Jingmai 10'),label:r.heading+w(' · 整理稿第',' · Transcription, character ')+r.start+w('字起',''),url:readingLink(r)})
 const pending=w('白话和图解待复核，整理稿仍需校勘。','Paraphrase and diagram await review. The transcription still needs collation.')
 const topic=s?.kind==='anatomy'?s.topic:null
 const validTopic=['season','term'].includes(topic?.kind)&&Number.isInteger(topic.index)&&topic.index>=0&&topic.index<(topic.kind==='term'?24:4)
 const isClock=s?.kind==='clock'&&Number.isInteger(s.minute)&&s.minute>=0&&s.minute<1440
 if(key==='hour'&&!isClock)return reply(w('请先打开十二时辰，选一个时间再问。','Open the twelve hours and choose a time first.'),'',[])
 if(key==='term'&&(!validTopic||topic.kind!=='term'))return reply(w('请先打开二十四节气，选一个节气再问。','Open the solar terms and choose one first.'),'',[])
 if(['peer','season'].includes(key)&&!validTopic)return reply(w('请先打开一季或一个节气。','Open a season or solar term first.'),'',[])
 if(validTopic){
   const term=topic.kind==='term'?termWords(topic.index,lang):null
   const index=term?term.season:topic.index
   const season=seasonWords(index,lang)
   const intro=(term?term.name+' · ':'')+season.label+' '+quote(season)
   const prompts=[...(term?['term']:[]),'season','picture','peer','source']
   const p=topicPassage(topic)
   if(p&&['compare','source','plain'].includes(key)){
     const rows=passageRows(p,lang),selected=rows[p.at]
     const lines=key==='compare'?rows:[selected]
     const references=lines.map(r=>({type:w('《素问》','Suwen'),label:r.ref,url:r.note?r.url:seasonSource}))
     const text=lines.map(r=>r.ref+' · '+r.quote+(key==='source'?'':'\n'+w('编者导读 · ','Reading note · ')+(r.note||r.gloss))).join('\n')
     return reply(text,pending,['plain','source','compare','peer','picture'],references)
   }
   if(key==='term'){
     return reply(term.name+w('对应太阳黄经 ',' begins at a solar longitude of ')+term.longitude+'°'+w('。一年按黄经每隔 15° 划分一个节气。','. Each of the 24 terms spans 15°.'),
       w('日期按本机时区近似推算。画中的景物用来引读，不能据此预报当地天气。','Dates are local estimates. The landscape illustrates the reading and cannot predict local weather.'),prompts,
       [{type:w('节气与黄经','Terms and longitude'),label:w('香港天文台','Hong Kong Observatory'),url:calendarSource},
        {type:w('太阳位置近似计算','Approximate solar position'),label:w('美国海军天文台','US Naval Observatory'),url:positionSource}])
   }
   const ref=[{type:w('《素问》卷一','Suwen · Vol. 1'),label:w('四气调神大论篇第二 · 整理稿','Four seasons · Chapter 2, transcription'),url:seasonSource}]
   const note=w('季节景物和人体取景由观络选编，不能用来判断个人脏腑变化。','The seasonal images and body views are editorial choices. They cannot predict changes in a person’s organs.')
   if(key==='compare')return reply(w('这里可以比较四季摘词。若想对读两句经文，请到“读原文”选一句。','Compare seasonal phrases here. Open Classics to compare two channel passages.'),'',prompts)
   if(key==='peer'){
     const other=seasonWords((index+1)%4,lang)
     return reply(intro+' · '+season.plain+'\n'+other.label+' '+quote(other)+' · '+other.plain,note,prompts,ref)
   }
   if(key==='picture'){
     const stop=season.stops[topic.kind==='term'?0:topic.step||0]
     return reply(intro+' · '+(term?.prompt||stop?.prompt||season.question),note,prompts,ref)
   }
   if(key==='source')return reply(quote(season)+w(' 是《素问·四气调神大论》的摘词。白话、问题和画面由观络编写。',' is from Suwen, chapter 2. The explanation, questions and view were composed for Guanluo.'),pending,prompts,ref)
   return reply(intro+' · '+season.plain+' '+season.question,note,prompts,ref)
 }
 const clock=isClock?hourWords(moment(s.minute).item,lang):null
 const r=clock?hourReading(clock.id):s?.kind==='reading'?readings.find(r=>r.key===s.reading?.key):null
 if(!r)return reply(w('请先从“读原文”打开一句，或进入十二时辰、四季和节气。','Open a passage in Classics or visit the hours, seasons or solar terms first.'),'',[])
 const current=readingWords(r,lang)
 const prompts=clock?['hour','plain','picture','source','compare']:['plain','picture','source','compare']
 const line=quote(r)
 if(clock&&key==='hour'){
   const title=minuteText(s.minute)+' · '+clock.label+' '+clock.span+' · '+clock.name
   return reply(title+'\n'+line+w(' 写的是循行。这个时辰与经脉的配属另有资料。',' describes a route. The traditional pairing with this hour comes from a separate source.'),
     w('光点只表示阅读进度，不能据此判断个人生理高峰。','The light tracks reading progress. It cannot identify a personal physiological peak.'),prompts,
     [{type:w('时辰配属','Hour associations'),label:w('北京中医药大学','Beijing University of Chinese Medicine'),url:hourSource},cite(r)])
 }
 if(key==='source')return reply(line+w(' 见《灵枢》第三卷，经脉第十。字序从本整理稿段首起算，含标点和夹注。',' appears in Lingshu, volume 3, Jingmai 10. The offset counts punctuation and notes from the start of this paragraph.'),pending,prompts,[cite(r)])
 if(key==='picture')return reply(line+' · '+current.hint,
   w('图中取景帮助读原文。示意线和附近标记不能用作定位，也不能证明存在同形管道。','The diagrams aid reading. Lines and nearby markers cannot establish a physical duct or locate an acupoint.'),prompts,[cite(r)])
 if(key==='compare'){
   const pair=pairingFor(r.key,lang),other=pair?.lines.find(item=>item.reading.key!==r.key)
   if(other)return reply(pair.title+'\n'+line+' · '+current.plain+'\n'+quote(other.reading)+' · '+other.plain,
     w('按字句和画面并读，不据此推断两条经脉相连。','The comparison follows the wording and imagery. It does not establish a connection between channels.'),prompts,[cite(r),cite(other.reading)])
 }
 return reply(line+' · '+current.plain,pending,prompts,[cite(r)])
}
