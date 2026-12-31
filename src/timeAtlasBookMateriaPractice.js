import {figure,group,pick,row,line,text} from './timeAtlasStudyKit.js'
import {mint,gold,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {ask,practice,positions} from './timeAtlasSeminarPractice.js'

// These comparisons are classroom prompts. Keep what was described,
// the classification and our suggested analogy separate.
const examples={
 甘草:['BRRQWG8N','BRNS6WZP','把黄色和甘味放在土这一类下对读'],
 山药:['BRSXD6DK','BRGYYSS7','由断面的白联想到五行中的金'],
 蜂蜜:['BR7WJ9BH','BRCDYBHK','以蜂蜜的稠润来比喻舒缓'],
 冬虫夏草:['BRCYCLLA','BR275UNG','借名字里的冬夏对读阴阳'],
 阿胶:['BRBNCJ3F','BRK852CH','由表面的光泽联想到润'],
 枸杞子:['BRBNCJ3F','BRJWAG2M','借红色往五行中的火去想'],
 黑芝麻:['BRBNCJ3F','BRFAXNG5','借黑色联想到五行中的水']
}
const sources=['七例表','观络同名表','撤下归经表']
const headings=['性味','来源或部位','形貌与质地','归经','课堂联想']
const classes=['材料描述','传统归类','取象推想']
const meanings=['甘和平是这组例子共用的分类标签。','给的是材料从何而来，或对应哪一部分。','这里仅整理材料的外观或质地线索。','列出的是七例表登记的归经。','从相似处又引出一个意思，先当作讨论的设想。']
const limits=['这里只问材料自身的描述。','要有性味或归经一类的标签。','要有从一个特征联想到另一种意思的过程。']
const fields=['心','肺','脾','胃','肾','肝','大肠']
const results=['有这一项','该行未列','无行可查']
const rowFor=f=>[0,2,2,1,2][f]

function problem(s,c){
 const {material:i,slip:f,table:t,field:k}=s
 const [name,assigned,origin,look]=c.sweet[i],target=fields[k]
 const [record,description,thought]=examples[name]
 const inspected=['味甘 · 性平',origin,look,'归入'+assigned,thought][f]
 const level=[1,0,0,1,2][f]
 const a=positions(5*i+f)[0],b=positions((i*3+t)*7+k)[1]
 const one=ask('上卡这句属于哪一层',a,[classes[level],meanings[f]],
   ...[0,1,2].filter(j=>j!==level).map(j=>[classes[j],limits[j]]))
 const exact=t===1?Object.values(c.herbs).find(r=>r.name===name):null
 const list=t===0?fields.filter(u=>assigned.includes(u)):
   exact?exact.codes.map(id=>c.channels[id].name.slice(3,-1)):null
 const caption=t===2?'表已撤下':!list?'没找到完全同名的记录':list.join(' · ')
 const result=!list?2:list.includes(target)?0:1
 const why=result===2?(t===2?'本题已撤下下卡的表。':'观络表没有完全同名的一行，不能靠近似名称补齐。'):
   name+'在'+sources[t]+'有一行，'+(result===0?'里面列了':'这行没有列')+target+'。'
 const alt=['要找到同名行，且其中写了'+target+'。','得先找到同名行，再确认其中没有'+target+'。','已找到同名行，能直接检查。']
 const two=ask('只查下卡 · '+name+'这一行列了'+target+'吗',b,[results[result],why],
   ...[0,1,2].filter(j=>j!==result).map(j=>[results[j],alt[j]]))
 const other=fields[(k+1)%fields.length],seen=t===0||f===3
 const check=!seen?2:assigned.includes(other)?0:1
 const follow=ask('换查「'+other+'」。两卡中能看到的七例表归经怎么记？',a+b,[results[check]],
   [results[(check+1)%3]],[results[(check+2)%3]])
 const r=rowFor(f)
 const rows=[['R18',r,'对照 · '+['只知性味','再读归经','再看材料'][r]]]
 if(r!==1)rows.push(['R18',1,'另查 · 归经怎么读'])
 if(f===4)rows.push(['R33',2,'旁读 · 从联想到核实'])
 const basis=[...new Set([f===0||f===3?record:description,...(t===0?[record]:[])])]
 // Group by material while retaining the original indices for deep links.
 const material=n=>pick('material',n,c.sweet[n][0]+'<small>'+c.sweet[n][2]+'</small>',n===i)
 return {focus:name+' · 第'+(f+1)+'签',subject:name,questions:[one,two],rows,basis,
   cards:['PBRRQWG8N',...(f===0||f===3?[]:['PBRNS6WZP'])],
   controls:group('换材料 · 植物四例',[0,1,5,6].map(material).join(''))+
     group('换材料 · 其他三例',[2,4,3].map(material).join(''))+row('下卡 · 选择登记表','table',sources,t,3)+
     row('下卡 · 要查哪一项','field',fields,k,4),
   instruction:'点图上的签号更换上卡。描述、归类和课堂联想分别判断。第二步只用下卡，同名行里没写和没有同名行要分开。',
   before:'本课练读表。解释签由观络提出，用来练习辨别推想，不作疗效依据。',
   diagram:done=>{
     const word=(q,x)=>q.choices[done?q.correct:x]?.[0]||'？'
     const top=word(one,s.first),bottom=word(two,s.second)
     const pins=headings.map((_,n)=>[32+64*n,24,'slip',n,'签'+(n+1),n===f,55,gold])
     const label=done?headings[f]+(f===3?' · 七例表':f===4?' · 观络举例':''):'上卡 · '+(f===3?'七例表中的一栏':f===4?'观络课堂例句':name)
     return figure(label+'。'+inspected+'。'+top+'。下卡'+sources[t]+'。'+caption+'。查'+target+'。'+bottom,251,
       text(160,60,label,blue,13)+text(160,87,inspected,gold,15)+text(160,113,top,mint,14)+line(14,136,306,136,ink)+
       text(160,159,'下卡 · '+sources[t]+' · '+name,blue,13)+text(160,189,caption,gold,15)+text(160,224,'查「'+target+'」 · '+bottom,mint,14),pins)
   },
   after:'上卡读'+headings[f]+'，下卡只看所选表。'+(f===4?'联想可供讨论，不能当作已证实的效果。':'不能从名称或外观推定个人用药。'),
   links:[reading(f===4?'另读七例的解释':'七例中看同一栏',41,{tab:1,material:i,dimension:f}),
     reading('带入甲栏 · 另选乙对照',24,{tab:1,left:i,right:(i+1)%7,reveal:f===3?2:f?1:0}),
     i===1&&reading('换看同名的另一种归类',130,{tab:0,chartNo:0,organ:3,check:t===1?2:1})],
   quiz:[follow.label,follow.choices.map(x=>x[0]),follow.correct,
     seen?'可从'+(t===0?'下':'上')+'卡核对七例表，其中'+(check?'没列':'列了')+other+'。':'两卡都没展示七例表的归经行。不能拿其他表补写。']}
}

export const materiaPractice=practice(144,{material:1,slip:2,table:0,field:2},problem,(s,k,n)=>{
 if(k==='nextPair'){
   const z=(((s.material*5+s.slip)*3+s.table)*7+s.field+113)%735
   Object.assign(s,{material:Math.floor(z/105),slip:Math.floor(z/21)%5,table:Math.floor(z/7)%3,field:z%7});return
 }
 if(!['material','slip','table','field'].includes(k)||s[k]===n)return false
 s[k]=n
 if(k==='slip')return 'first'
 if(k==='field'||k==='table')return 'second'
},'条件练习')
