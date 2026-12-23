import {readingWordsForCommand} from './lessonPhrases.js'
import {simplifiedCommand} from './chineseScript.js'
import {blockedDemo,spoken,pointCodeQuery} from './navigation.js'
import {relationPhrase} from './graph.js'
import {lessonTiming} from './lessonDuration.js'

const relation=/(?:的|有|有什么|之间的)?(?:表里|相生|相克)?(?:关系|关联|联系)$/

// Only remove conversational words around a duration or a verb. The original
// input still goes through the privacy and urgency guards at both entry points.
export function lessonRequest(raw){
 if(typeof raw!=='string'||!raw.trim()||raw.length>120||/[<>\x00-\x1f]/.test(raw))return
 const timing=lessonTiming(simplifiedCommand(readingWordsForCommand(raw).normalize('NFKC')))
 if(!timing)return
 const {query,total,explicit:duration}=timing
 let q=spoken(pointCodeQuery(query))
 if(duration)q=spoken(q.replace(/的$/,''))
 if(blockedDemo(q))return
 q=q.replace(/^讲(?=这一帧$|这帧$|当前帧$|当前定格$|这个动作$|这一阶段$|这个结构$|当前结构$|这个部件$)/,'讲解')
 const make=q.match(/^(?:制作|做|编排|生成|来|播放|设计|创建)?(?:一个|一段|一节|一份)?(?:关于|有关|以)?(.+?)(?:为主题)?(?:的)?(?:三维|3d|科普|三维科普)?(?:讲解|导览|短课|小课|解说|讲解动画)$/)
 const tell=q.match(/^(?:生成|做|播放)?(?:一个|一段)?(?:三维|3d|科普)?(?:带我了解|带我认识|带我理解|带我探索|讲解一下|讲解|介绍一下|讲一讲|讲讲|介绍|说说|带我看)(?:一下)?(.+)$/)
 if(!make&&!tell)return
 const subject=(make?.[1]||tell[1]).replace(/^的?(?:关于|有关)?/,'')
 const specific=subject.match(/表里|相生|相克/)?.[0]
 const phrase=specific?subject:relationPhrase(subject)
 const linked=relation.test(phrase)
 const text=phrase.replace(relation,'').replace(/(?:的区别|的走向|的路线|的循行|的结构)$/,'')
 const explicit=!!(make||duration||/三维|3d|科普|带我了解|带我认识|带我理解|带我探索/.test(q))
 return {text,subject,total,linked,specific,explicit}
}
