import {simplifiedCommand} from './chineseScript.js'

// Whole phrases only. Never translate an unmatched tail or private prose.
const seasons={spring:'春',summer:'夏',autumn:'秋',fall:'秋',winter:'冬'}
const organs=new Map([['heart','心'],['small intestine','小肠'],['lung','肺'],['large intestine','大肠'],['liver','肝'],['gallbladder','胆'],['spleen','脾'],['stomach','胃'],['kidney','肾'],['bladder','膀胱'],['pericardium','心包'],['triple energizer','三焦']])
export function readingWordsForCommand(raw){
 if(typeof raw!=='string'||raw.length>120)return raw
 const q=simplifiedCommand(raw.trim()).replace(/^(?:请问|请|麻烦你|麻烦)/,'').replace(/[。？！?!]$/,'')
 const en=q.toLowerCase().replace(/^please +/,'').replace(/\.$/,'')
 const ordered=/^(?:compare )?(spring|summer|autumn|fall|winter) (?:and|with|vs) (spring|summer|autumn|fall|winter)$/.exec(en)
 if(ordered)return seasons[ordered[1]]+seasons[ordered[2]]+'对读'
 const pair=en.split(' and ')
 if(pair.length===2&&pair.every(k=>organs.has(k)))return pair.map(k=>organs.get(k)).join('与')
 const tell=/^explain (.+) in (\d{2,3}) seconds?$/.exec(en)
 if(tell){
   const names=tell[1].replace(/^the relationship between /,'').split(' and ').map(s=>s.replace(/^the /,''))
   if(names.length===2&&names.every(k=>organs.has(k)))return '用'+tell[2]+'秒讲解'+names.map(k=>organs.get(k)).join('与')+'的关系'
   if(tell[1]==='the two meanings of 大指')return '用'+tell[2]+'秒讲解两个大指'
   const wrist=/^(?:the )?two lines behind (?:the )?(?:(left|right) )?wrist$/.exec(tell[1])
   if(wrist)return '用'+tell[2]+'秒讲解'+(wrist[1]==='right'?'右':wrist[1]?'左':'')+'腕后两线'
   const topic=/^(spring|summer|autumn|fall|winter) and (spring|summer|autumn|fall|winter)$/.exec(tell[1])
   if(topic)return '用'+tell[2]+'秒讲解'+seasons[topic[1]]+seasons[topic[2]]+'对读'
   if(/^(?:the )?(?:current|these) two lines$/.test(tell[1]))return '用'+tell[2]+'秒讲解当前两句'
 }
 const cn=q.replace(/([春夏秋冬])(?:天|季)?(?:和|与|、)?([春夏秋冬])(?:天|季)?对读$/,'$1$2对读')
   .replace(/(?:手腕(?:后)?|腕后)的?两(?:条)?线$/,'腕后两条线')
   .replace(/讲(?=(?:[左右]侧?)?腕后(?:的)?两(?:条)?线$|[春夏秋冬]{2}对读$|当前两句$)/,'讲解')
 return /(?:腕后(?:的)?两(?:条)?线|对读|当前两句)$/.test(cn)?cn:raw
}
export function cameraPhrase(raw){
 const text=raw.trim().replace(/[？?。.!]$/,'')
 const en=/^(?:please )?show (?:the )?(heart|lungs?|liver|left upper lobe) from (?:the )?(front|side|back)$/i.exec(text)
 if(en)return {language:'en',op:'select',id:({heart:'heart',lung:'lungs',lungs:'lungs',liver:'liver','left upper lobe':'leftUpperLobe'})[en[1].toLowerCase()],portrait:({front:'front',side:'side',back:'rear'})[en[2].toLowerCase()]}
 const q=simplifiedCommand(text).replace(/^(?:请问|请|麻烦你|麻烦)/,'')
 const m=/^(?:看看|看一下|显示)(心脏|肺部?|肝脏?|左肺上叶)[，,]?再从(正面|背面|侧面)看$/.exec(q)
 if(m)return {op:'select',id:({心:'heart',肺:'lungs',肝:'liver',左:'leftUpperLobe'})[m[1][0]],portrait:({正面:'front',背面:'rear',侧面:'side'})[m[2]],...(text!==simplifiedCommand(text)?{language:'zh-Hant'}:{})}
}
