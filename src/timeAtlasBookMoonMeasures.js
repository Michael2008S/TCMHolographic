import {row,group,pick,figure,line,text,compare} from './timeAtlasStudyKit.js'
import {inquiry,ledger,fork,tag,on,sources} from './timeAtlasSeminarInquiry.js'
import {gold,mint,blue,ink,reading} from './timeAtlasSeminarKit.js'

const phases=['月初生','月渐满','月复空']
const sense=['从气血开始充养、卫气运行说起。','用充实和坚实形容这一阶段。','转向相对减弱的描述。']
const scales=['时辰','月序','经水外合']
function measure({branch:b,ruler:j,phase:k,gloss:g},c){
 const channel=b?10:0,r=c.shuRows[channel],name=c.short[channel]
 const h=c.hours.find(t=>t.id===r.id),spoke=c.yi.indexAt({hour:h})
 const labels=[h.label,c.yi.months[spoke]+'月',r.river]
 const extra=c.bookLessons.get(r.points[0].code).rows[5]
 const reasons=[h.span+'，按地支与经名合读。','月序借同一地支排列，不能由月份推知当晚的月亮。','从经名另查所合的古水名。没有把河流安在穴位上。']
 const note=g?'作者谈到卫气时转用经气解释，又引入时间上的变化。这一步包含解释与推测。':'已收起转释。月候文字和时辰图仍可分别查读，其间的推导待核。'
 const art=labels.map((word,i)=>{
   const y=37+57*i
   return line(135,y,175,y,i===j?gold:ink,2)+tag(241,y,word,j===i?gold:mint,118)
 }).join('')
 const pins=scales.map((t,i)=>[70,37+57*i,'ruler',i,t,j===i,118])
 const strips=phases.map((t,i)=>[55+105*i,230,'phase',i,t,k===i,94,blue])
 return {title:name+' · '+scales[j]+labels[j]+' · '+phases[k],
  controls:row('固定经名，核对三个读数','branch',[c.short[0],c.short[10]],b,2)+
   group('经典与作者解释分开',pick('gloss',1-g,g?'收起作者转释':'恢复作者转释',!!g))+
   '<button class="phOpen" data-six-phases="" data-phase-scale="'+h.label[0]+'" aria-haspopup="dialog">六经时相辨析 · '+h.label+'分尺度</button>',
  plot:figure('经名固定。下行任选月候，不按上方刻度联动',267,art+
    text(160,190,'独立问题 · 月候文字',blue,15),[...pins,...strips])+
    ledger([[scales[j],labels[j],reasons[j]],['古典文义',phases[k],sense[k]],['作者转释',note,'',!!g]]),
  caption:'月序与时辰在同一分区。经水来自另一组材料。月候可自行换读，不与钟表同步。',
  bodyText:reasons[j]+' '+sense[k]+' '+note,
  contrast:'这些关系用于读懂古代论述。不能由此判断个人经气、推算实测月相或挑选针灸时机。',
  bids:'BRLRZJTK BRXU9VJY BRJPL2FD BR3TD6WA ARRD6AU8 BRVSFHCQ '+extra.bids.join(' ')+(b?' BRWNMYLZ':'')+(g?' BRBYANVK BRS49X4E':''),
  rows:[2],more:'Q14',links:[reading('回到同一经 · 三序',37,{tab:1,channel,readRing:[2,0,1][j]}),
   reading('换尺度 · 同一地支',32,{scale:j===1?2:4,spoke}),reading('查时序边界',54,{tab:0}),reading('同经的循行文义',36,{tab:1,channel})],
  quiz:g?['从卫气转到经气，属于哪层？',['术语本来等同','作者的解释'],1,note]:
   ['转释撤下后，能否由月候推出经气与时辰的固定关系？',['不能直接推出','必然如此'],0,note]}
}
function resolve({duet:i,mask:m},c){
 const channels=[6,10],column=[1,0][i],channel=channels[i],r=c.shuRows[channel],point=r.points[column]
 const alt=i?'GB11':'KI20',other=c.markedPoint(alt).mark.name
 const title=i?'窍阴':'通谷',foot=point.name,full=m===7
 const evidence=[c.channels[r.id].name,point.role+'列','足部']
 const issues=['先看是哪一经。',i?'同一经还要找井列。':'再确认荥列。','核清部位，简称本身不足以认定。']
 const note=full?'三项相符，'+foot+' '+point.code+'只列为足部候选，仍待专业复核。':issues.find((_,k)=>!on(m,k))
 const otherRegion=i?'头部':'腹部'
 const cells=ledger(['经名','五输列','部位'].map((a,k)=>[a,on(m,k)?evidence[k]:'待核',on(m,k)?'':issues[k],on(m,k)]))
 return {title:title+' · '+(full?'只列候选':'尚未核全'),controls:row('从省称开始，换字重新核查','duet',['通谷','窍阴'],i,2)+sources('逐一列出三项依据',m,['核经','核列','核部位']),
  plot:cells+compare('足部 · '+(full?'待复核':'待补证'),foot+' '+point.code,otherRegion+' · 同字另查',other+' '+alt)+ledger([['本轮判断',note,'',full]]),
  caption:'比较全称。头部和腹部条目不作足部候选，未选定全称时不显示点位。',
  bodyText:note,contrast:other+'属'+c.channels[alt.slice(0,2)].name+'。'+(i?'即使经名相同，部位和栏目也要核清。':'同样两个字出现在不同经名下。'),
  bids:'BRWCRP96 BRFXZZUV BRPWB67N BRRCQVNR BRWNMYLZ',rows:[i?5:4],
  links:[reading('同字并排 · 另选全称',37,{tab:3,duet:i,member:2}),reading('核对假说与定位',53,{tab:1})],
  quiz:['本轮证据可以到哪一步？',['仍待核全','只列足部候选','自动点亮穴位'],full?1:0,note]}
}
function water({compareNo:i,sourceType:k},c){
 const evidence=['所属经的归类','阴阳表头和穴列','说明次序的比拟']
 const p=c.shuRows[0].points[1],q=c.shuRows[10].points[1]
 const a=[['经的配行',c.short[0]+'属'+c.shuRows[0].element+'。另查'+p.name+'的荥列，其列配'+p.phase+'。'],
  ['换表头','同在荥列，'+p.name+'读'+p.phase+'，'+q.name+'读'+q.phase+'。要先说明阴经还是阳经。'],
  ['换水喻','外合古水名的主语是经脉。五输的比喻说明各列如何接续，另一种用法是借水流描述流注。']][i]
 return {title:'经水与五输 · '+a[0],controls:row('保留提问，换读表依据','compareNo',['问经','问荥列','问水喻'],i)+
   row('固定外合'+c.shuRows[0].river+'，这一问还需什么？','sourceType',evidence,k,1),
  plot:fork('水字随问法换义','水',[['问外合','古水名'],['问表头','五行之一'],['问次序','流动之喻'] ])+ledger([a,['保留外合',c.shuRows[0].river,k===3?'先选一份材料':i===k?'对应 · '+evidence[i]:'仍缺 · '+evidence[i],i===k]]),
  caption:'配行、比拟和古水名各读一层。',bodyText:a[1],contrast:'形容传递次序的水流不能证明经脉内有一条对应的河。',
  bids:'BR5LP56V BRVSFHCQ BRDN85XR BR4J9SQS BRPWB67N BRLV4RB8 BRU9B5DL',rows:[0,1,3],more:'LU10',
  links:[reading('原课 · 五输',19,{tab:1,channel:i===1?10:0,shu:1}),reading('原课 · 经水',19,{tab:2,channel:i===1?10:0})],
  quiz:['能由一个古水名推出某穴的五行吗？',['足够','不能'],1,'查穴的配行要看阴阳经表及所在列。']}
}
export const moonMeasures=inquiry(86,{branch:0,ruler:0,phase:0,gloss:1,duet:0,mask:0,compareNo:0,sourceType:3},'PBR5VNDTE PBRG945CT PBRLV4RB8 PBRUYCRVD PBR3TD6WA PBR5USZYC',
 'R26.0 R26.2 R30.3 Q08.0 BL66.1 GB44.0',
 [['月候单列',measure],['省称三核',resolve],['三种水义',water]],(s,k,n)=>{
 if(k==='compareNo')s.sourceType=3
   if(k==='duet'&&n!==s.duet)s.mask=0
 s[k]=n
})
