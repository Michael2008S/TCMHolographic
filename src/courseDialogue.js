import {simplifiedCommand} from './chineseScript.js'

// Only a complete supported phrase may move the view. Never split a request.
const intents={
 why:['刚才为什么变了','剛才為什麼變了','why did it change'],
 near:['它旁边是什么','它旁邊是什麼','what is next to it'],
 text:['原文是什么','原文是什麼','原句是什么','原文','what is the original','original text'],
 art:['图上加了什么','圖上加了什麼','图上画了什么','图上多了什么','what does the diagram add'],
 compare:['换幅','換幅','换一幅','对照另一幅','compare'],
 next:['下一句','下一幅','next','next step'],
 back:['回到刚才','回到剛才','回到上一句','go back','back'],
 diff:['两幅有什么不同','兩幅有什麼不同','compare changes']
}
const clean=s=>simplifiedCommand(s.normalize('NFKC').trim().toLowerCase()).replace(/[?？。.]$/,'')
const phrases=new Map(Object.entries(intents).flatMap(([key,items])=>items.map(s=>[clean(s),key])))
export const dialogueIntent=s=>typeof s==='string'&&s.length<=80?phrases.get(clean(s)):undefined
