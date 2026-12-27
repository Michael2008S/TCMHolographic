import {sourceEdition} from './readingEdition.js'

// Only annotate known catalogue pairs. The original question, choices, key
// and review target travel unchanged, including in previously issued codes.
const captions={
 wrist:{w0:'Solid gold line',w1:'Dashed teal line'},
 digits:{t1d0:'Spleen channel',t1d2:'Lung channel'}
}
export function quizCaptions({lang,topic},quiz){
 if(lang!=='en'||!Object.hasOwn(captions,topic)||quiz?.choices?.length!==2)return []
 const field=topic==='wrist'?'quote':'ref'
 const names=captions[topic]
 const catalog=new Map(sourceEdition('en').filter(s=>Object.hasOwn(names,s.id)).map(s=>[s[field],names[s.id]]))
 const labels=quiz.choices.map(choice=>catalog.get(choice))
 if(!labels.every(Boolean)||labels[0]===labels[1])return []
 return topic==='digits'?labels.map((name,i)=>'Passage '+(i+1)+' · '+name):labels
}

export function showQuizChoice(button,original,caption){
 if(!caption){button.textContent=original;return}
 const doc=button.ownerDocument
 const hint=doc.createElement('strong')
 hint.lang='en'
 hint.textContent=caption
 const text=doc.createElement('span')
 text.lang='zh-Hant'
 text.textContent=original
 button.replaceChildren(hint,doc.createElement('br'),text)
}
