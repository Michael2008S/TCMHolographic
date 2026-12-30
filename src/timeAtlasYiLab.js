import {hex,trigram,matches,echoes,forms} from './timeAtlasYiModel.js'

// 卦序表按下卦查行、上卦查列。两边都沿用下方的八项索引。
// https://zh.wikisource.org/wiki/周易#六十四卦速查表
export const gua=[
 '乾','兑','离','震',
 '巽','坎','艮','坤'
]
const numbers=[
 [1,43,14,34,9,5,26,11],
 [10,58,38,54,61,60,41,19],
 [13,49,30,55,37,63,22,36],
 [25,17,21,51,42,3,27,24],
 [44,28,50,32,57,48,18,46],
 [6,47,64,40,59,29,4,7],
 [33,31,56,62,53,39,52,15],
 [12,45,35,16,20,8,23,2]
]
const names=[
 '乾 坤 屯 蒙 需 讼 师 比 小畜 履 泰 否 同人 大有 谦 豫',
 '随 蛊 临 观 噬嗑 贲 剥 复 无妄 大畜 颐 大过 坎 离 咸 恒',
 '遯 大壮 晋 明夷 家人 睽 蹇 解 损 益 夬 姤 萃 升 困 井',
 '革 鼎 震 艮 渐 归妹 丰 旅 巽 兑 涣 节 中孚 小过 既济 未济'
].join(' ').split(' ')

export function describe(seq){
 const low=trigram(seq.slice(0,3)),high=trigram(seq.slice(3))
 const number=numbers[gua.indexOf(low)][gua.indexOf(high)]
 return {seq,low,high,number,name:names[number-1],right:matches(seq),pairs:echoes(seq)}
}

export const operations=[
 ['交换上下卦','把下三爻与上三爻整组交换，各组三爻的顺序不变。',s=>s.slice(3)+s.slice(0,3)],
 ['错卦','六画逐一阴阳互换，位置不动。',s=>[...s].map(invert).join('')],
 ['综卦','把整卦上下倒转，初爻与上爻对换，二与五、三与四也对换。',s=>[...s].reverse().join('')],
 ['互卦','从下往上取二、三、四为下卦，三、四、五为上卦。',s=>s.slice(1,4)+s.slice(2,5)]
]
function invert(c){return c==='1'?'0':'1'}
export const levels=['初','二','三','四','五','上']
export const changed=(a,b)=>levels.filter((_,i)=>a[i]!==b[i])
export function begin(seq=forms[0]){
 return {trail:[{seq,action:'起点',why:'从最下方初爻读起，下三画为下卦，上三画为上卦。'}],cursor:0}
}

// An edit after stepping back starts a new branch. Selecting the same
// trigram twice is inert. Symmetries that preserve the drawing are recorded.
export function change(track,key,n){
 const {trail,cursor}=track
 const {seq,low,high}=describe(trail[cursor].seq)
 let next,action,why
 if(key==='flip'){
   next=seq.slice(0,n)+invert(seq[n])+seq.slice(n+1)
   action=levels[n]+'爻变'
   why='只换这一画，'+(seq[n]==='1'?'阳变阴。':'阴变阳。')+'另外五画保持原位。'
 }else if(key==='upper'||key==='lower'){
   const up=key==='upper',g=gua[n]
   next=up?hex(low,g):hex(g,high)
   action=(up?'上卦取':'下卦取')+g
   why=(up?'下卦仍为'+low:'上卦仍为'+high)+'，比较另一组的三画。'
 }else if(key==='operation'){
   const [name,detail,transform]=operations[n]
   next=transform(seq)
   action=name
   why=detail
 }else if(key==='example'){
   next=forms[n]
   action='对照示例'
   why='用同一套规则，逐个检查当位与相应。'
 }else if(key==='carry'){
   next=n
   action='接续读图'
   why='从当前读图带入六画，只比较卦画结构。'
 }else return track
 if(next===seq&&key!=='operation')return track
 return {trail:[...trail.slice(0,cursor+1),{seq:next,action,why}],cursor:cursor+1}
}
