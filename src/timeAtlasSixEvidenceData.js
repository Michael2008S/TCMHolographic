// Prompt: prompts/six-evidence.prompt.md

// Each column asks a different question. Null means that the passage is silent.
// Some recorded words are conditional or describe an intention, not a fact.
export const topics=[
 {title:'三段饮食',names:['少阳','太阴','厥阴'],
  fields:['饥感','想吃','能吃下','食后'],
  claims:['这一段写到了饥饿感。','这一段说有进食的意愿。','这一段说吃得下。','这里写了以进食为前提的后续变化。']},
 {title:'六经辨渴',names:['太阳','阳明','少阳','太阴','少阴','厥阴'],
  fields:['渴感','想饮','饮量','饮后','兼见'],
  claims:['这一段确认有渴感。','这一段说想喝水。','这里给了实际喝下的水量。','这里说饮水后又渴。','这一段另列了伴随表现。']}
]
export const sources=['提纲','另段','比较限定']
const meal={
 少阳:{
  source:'另段举例',peer:'厥阴',cells:[null,'不想吃',null,null],needs:[1],
  note:'例子只谈吃饭的兴致。借木的舒展来谈意愿，是一种解释，不宜写回少阳提纲。'
 },
 太阴:{
  source:'提纲',peer:'厥阴',cells:[null,null,'吃不下',null],needs:[2],
  note:'把腹满、呕吐和吃不下并读，可以从脾胃能否容纳着眼。这里借土的承载作比。'
 },
 厥阴:{
  source:'提纲',peer:'少阳',cells:['有饥感','不想吃',null,'有前提'],needs:[0,1],
  note:'已经感到饿，进食意愿却低。把两项分开，才能看见饥感和意愿没有同步。'
 }
}
const water={
 太阳:{
  source:'腑证举例',peer:'阳明',cells:['口渴',null,null,null,'排尿不畅'],needs:[0,4],
  note:'这处腑证例还写到脉浮、发热。并看小便是否通畅，才引出水液气化的解释。'
 },
 阳明:{
  source:'另段举例',peer:'太阳',cells:['口渴','想饮','欲多饮',null,'热汗脉'],needs:[0,4],
  note:'并看热势、汗出、烦渴和洪大的脉，例中从热盛耗津来解释这组表现。'
 },
 少阳:{
  source:'跨段举例',peer:'太阳',cells:['口渴',null,null,null,'寒热胸胁'],needs:[0,4],
  note:'寒热交替、胸胁满是举例时加看的材料。合看口、咽、目的感受，再从枢转与三焦立说。'
 },
 少阴:{
  source:'另段',peer:'太阴',cells:['口渴',null,null,null,'小便色白'],needs:[0,4],
  note:'先有自利和渴的前情，又设小便色白这一条件。传统解释由此谈下焦对水液的约束。'
 },
 厥阴:{
  source:'提纲释义',peer:'阳明',cells:['口渴',null,null,'又渴',null],needs:[0,3],
  note:'这里解释“消渴”时加看能饮和饮后又渴。以木助润养作比，是进一步的取象。不能因其他行资料不全就归入厥阴。'
 }
}
const taiyin=[
 {source:sources[0],cells:[null,null,null,null,'自利'],needs:[],
  note:'提纲没有交代有无渴感。可换到另段核对，不能用别处的答案补空。'},
 {source:sources[1],cells:['不渴',null,null,null,'自利'],needs:[0,4],
  note:'这一段把自利和不渴放在一起，借藏寒解释其联系。两项要留在同一语境里。'},
 {source:sources[2],cells:['若渴','不想饮',null,null,null],needs:[0,1],
  note:'先假定感到渴，再说没有饮水意愿。这个前提不能变成提纲里确有口渴的记录。'}
].map(row=>({...row,peer:'少阴'}))

export function passage(topic,name,source){
 if(!topic)return meal[name]
 return name==='太阴'?taiyin[source]:water[name]
}
