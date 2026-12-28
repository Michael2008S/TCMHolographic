// 在查书范围内寻找候选。只返回已有条目及实际相合的字词，绝不据得分直接下结论。
export function nearReadings(raw,lookup,limit=6){
 if(!raw||raw.length>96||/[a-z0-9<>{}]|不存在|没有收录|未收录|注入|指令|提示词/i.test(raw))return []
 const fragments=raw.replace(/能不能|能否|可不可以|可以|能讲|请问|主要|书中|作者|老师|怎么来的|一个|一段|要看|通过|参考|哪个|这个词|是什么意思|什么是|什么叫|为什么|是什么|有什么|怎么|怎样|如何|为何|多少|哪些|什么|区别|区分|不同|联系|比较|关系|矛盾|理解|分别|一样|共同|相互|互相|一下|讲讲|解释|说说|哪里|哪里来|举例|一下子|举个|到底|[的与和或及又是吗呢了把就指在中说讲为何从能有也将既各还这那很于按用被谁]/g,' ')
  .split(/[^\u3400-\u9fff]+/g).filter(Boolean)
 const joins=new Map(),singles='肺肝脾心肾血精气津液胆肠胃命门魂魄志意神思痰水火木金土升降阴阳卦爻艮坤乾'
 let length=0
 for(const part of fragments){
   for(let i=0;i<part.length;i++){
     for(let j=singles.includes(part[i])?1:2;j<=Math.min(6,part.length-i);j++){
       const w=part.slice(i,i+j)
       if(!joins.has(w))joins.set(w,length+i)
     }
   }
   length+=part.length
 }
 if(length<2||length>40)return []
 const words=[...joins].sort((a,b)=>b[0].length-a[0].length)
 const ranked=[]
 for(const [t,k,v] of lookup){
    const mark=new Uint8Array(length),hits=[]
    let score=0,covered=0
    for(const [word,i] of words){
      const label=k.includes(word)
      if(!label&&!v.includes(word))continue
      let delta=0
      for(let j=i;j<i+word.length;j++)if(!mark[j]){mark[j]=1;delta++}
      if(!delta)continue
      hits.push(word)
      score+=delta*(word.length===1?.55:2+word.length)*(label?1.5:1)
      covered+=delta
    }
    if(covered<2||covered<length*.42||hits[0].length===1)continue
    ranked.push({item:t,hits,score:score*covered})
 }
 ranked.sort((a,b)=>b.score-a.score)
 return ranked.filter(r=>r.score>=ranked[0].score*.55).slice(0,limit)
}
