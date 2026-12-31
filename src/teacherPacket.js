import {studyWording} from './teacherWording.js'

// The verified local packet supplies the key material. The public app
// carries aliases only. No page map, page viewer or external resolver.
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const encoder=new TextEncoder()
async function tokens(data,ids){
 const prefix=encoder.encode('guanluo.study.references/v1\0')
 const domain=new Uint8Array(prefix.length+data.length)
 domain.set(prefix);domain.set(data,prefix.length)
 const seed=await crypto.subtle.digest('SHA-256',domain)
 const key=await crypto.subtle.importKey('raw',seed,{name:'HMAC',hash:'SHA-256'},false,['sign'])
 const names=new Map(),seen=new Set()
 for(let start=0;start<ids.length;start+=96){
   await Promise.all(ids.slice(start,start+96).map(async id=>{
     const digest=await crypto.subtle.sign('HMAC',key,encoder.encode(id))
     const first=new DataView(digest).getUint32(0)
     const token=id[0]+'R'+[25,20,15,10,5,0].map(shift=>alphabet[first>>>shift&31]).join('')
     if(seen.has(token))throw Error('研读编号重复')
     seen.add(token)
     names.set(id,token)
   }))
 }
 const labels=await Promise.all(Array.from({length:150},async (_,i)=>{
   const digest=await crypto.subtle.sign('HMAC',key,encoder.encode('diagram/'+(i+1)))
   return [i+1,new DataView(digest).getUint32(0)]
 }))
 const diagrams=new Map(labels.sort((a,b)=>a[1]-b[1]).map(([id],i)=>[id,301+i]))
 return {names,diagrams}
}

// Editorial alternatives for longer quotations and lists. Keywords are
// for matching only and do not become the participant's lesson text.
const editorial={
 'PBR73HB6M':{3:'奇恒六项',4:'从所藏',5:'比较不同的归类角度',6:'可把骨与髓放在一起读，另看脑和脉。读到胆要留意它还在六腑中。第六个名称是女子胞。'},
 'PBR3D3FVN':{6:'借十二官讲分工时，可以分别问谁在负责、负责哪件事。职官的比喻只用来理清功能联系。'},
 'PBR8Y5K6X':{3:'把三焦列入六腑后',4:'再问',5:'元气怎样联系诸气',6:'在这套解释中，三焦给元气的通行提供条件。由这里再谈它与全身气机的联系。'},
 'PBR6UFUV7':{3:'络脉和连属部分怎样分读',4:'比较',5:'分支、结聚与分区',6:'分支里先找十五别络，另从浅表或细分来读浮络、孙络。问到筋肉怎样结聚，就转看经筋。换成皮面的分区，再查皮部。'},
 'PBRE8GMNV':{3:'经络先分哪三类',4:'对照',5:'经脉、络脉和连属部分',6:'到经脉这一支再找十二经脉、经别和奇经。这里的分叉表示归类，不能当作循行方向。'},
 'PARZUYLQ7':{3:'身体部位怎样配卦',4:'这里参考',5:'《说卦传》等材料'},
 'PARG5TWE9':{3:'从阴阳看道',4:'作者借',5:'刚与柔的推移来说明变化'},
 'PAR6QAPJS':{4:'取自',5:'六十四卦中体现消长的十二卦'},
 'PBRGXFZVR':{5:'时令、方位和色味等线索',6:'时令可取长夏，也有按四季末月来读的说法。另看辰、未、戌、丑，再从至阴、化和湿读到黄与甘。方位要分清中央与西南。'},
 'PBR3DGPAU':{4:'分看',5:'卫怎样从肺向外布散，以及肺与心怎样配合行血'},
 'PBRRZ9FEN':{4:'按部位分读',5:'骨、脊与脑中的髓'},
 'PBRBLHJ66':{3:'肾与窍的联系',4:'分读',5:'听觉和前后二阴各自的功能'},
 PBR2RF4RE:{5:'储存血液并按需要调配，另谈防止血液逸出和对肝气的濡养'},
 PBRET5Y3Q:{6:'先从经络的联系读心和小肠，另从心气与饮食所化的精微讨论血的生成。'},
 PBRRQWG8N:{6:'这几个例子的归经记录里没有脾。即使味的名称一样，也要逐项查它们分别归在哪些经。'},
 'W03':{9:'三焦 津液 水道'},
 'PARX7EJXP':{6:'这里的配图用来谈一种解释，后面的目录用来说明阅读线索。两者各有用途。'},
 'PAR6FSH6V':{6:'前三种传各自又有上、下两部分。其余四种不再细分，合计十篇。'},
 'PARWEJU7H':{6:'每次操作都要经过分、挂、揲与处理余数。再另数要做几次才能得到一爻。'},
 'PAR2FS29K':{5:'贯穿一场疾病的共同特点'},
 'PAR9QHXBP':{5:'一个证如何出现、接下来有何演变'},
 'PARX56N9N':{5:'正邪之间的权衡、阴阳的调节和气血的协调'},
 'PAR4PY6XX':{6:'先找对象，把看到的特征和后来作的比拟分别记下。再问哪些解释属于理解，哪些已经涉及做法。',9:'立象 说明事理 医学举例'},
 'PARZGHPBZ':{5:'身心活动与呼吸怎样调节'},
 'PAR6C7HBB':{6:'作者先从坎阳说动力，再用离火下行说明如何相助，最后推广到其他几脏。'},
 'PAREVH5E8':{6:'向上输送的是精微和津液。另一面，食物及余渣要向下传。以枢作比，重在两向配合。'},
 'PARQ35GKH':{9:'天地 升降'},
 'PARDRSU9X':{6:'先读天与地、山与泽等四对关系。切换图式后再按相应图例查看。'},
 'PARWAP9NP':{9:'有余 不足 损补'},
 'PARBMETYY':{6:'由水道理解行水，再由治节联想到四时的节律。后一项取土能承载的含义。'},
 'PAR2T9CK9':{3:'以卦和爻比五行的不同层次',4:'用于说明',5:'换一个角度还可细分'},
 'PBRE6PBP9':{3:'肝的条达',4:'以枝木舒展作比',5:'再问抑郁何以相反'},
 'PBRQ5LWRA':{3:'众脏和胆的关系',4:'有两读',5:'一种取决断的意思，另一种对此存疑'},
 'PBRLX398B':{6:'从脾送来的津液出发，向外和向下分路追踪。由肺的作用再看水液的去向。'},
 'PBRRXWLM7':{6:'从饮食化生的精微要经过脾胃和小肠的处理。既能充养脏腑，也能转为气血津液。余下的部分由肾贮备，再按需供应。'},
 'PBRRU96JN':{6:'一层追问肾与其他脏腑如何配合。另一层以开合为线索，分别问尿液怎样生成、如何暂存和排出。'},
 'PBRV55SXB':{3:'君火与相火的比喻'},
 'PBR3TD6WA':{3:'图 425 的时间参照',4:'可分栏看',5:'地支和时段的配合，另看经脉、月份、节气及方位'},
 'PBR5USZYC':{5:'沿经运行的气，以及它所起的作用'},
 'PBRCY96SP':{3:'图 339 的两种提问',4:'比较',5:'相对平衡、阶段性的证与平时偏向'},
 'PBRRLND5H':{5:'在一定体质条件下，病证呈现相应的变化方向'},
 'PBR5G4Q62':{6:'先补读性质不同且彼此并不对立的一种组合。再把运动方向当成说明趋势的比喻。'},
 'PBRTNR8MQ':{6:'作者用简化的先后关系来解释几个名称，特别追问体质偏向和亚健康这两个概念各指哪个阶段。'},
 'PBRWURH88':{6:'第一册还讨论观察者怎样选择问题。作者并未排除参考局部资料。'},
 'PBRW8NYWZ':{6:'先看各季取什么升降趋向，再另看一组材料为何把寒或温放在不同一侧。'},
 'PBRCJ9ERB':{5:'已有的方论和作者为解释方意所作的图解'},
 'PBREJQX7K':{3:'从观察到运用',4:'逐层追问',5:'取了什么特征，凭什么类比，又怎样据此理解和行动'},
 'PARW7HKUE':{9:'天道 医事 推演'},
 'PBRSDL5FL':{5:'以宫城比拟膻中和心的关系'},
 'PARMVRW56':{5:'符号及其占筮用途，兼及哲学、伦理'},
 'PAR6HXMFK':{9:'清代医家 草木 配卦'},
 'PAR94D7Y3':{9:'乾 坤 首腹 手与艮'},
 'PARPC4ECR':{6:'先从下卦取一画，再在上卦找同一高度。两画相应还要检查阴阳，只有位置不够。'},
 'PARAQRAB6':{5:'从探求道理谈到性与命的关系'},
 'PBREJ76DM':{5:'几种象的用法与气、阴阳和五行的解释'},
 'PBRGQCQUL':{5:'心神怎样与各脏的作用相联'},
 PBR4LN7N2:{4:'从后天看',5:'人在经历中形成的觉察和思考',6:'这里以人如何意识到自己为线索。一面看认识和思考，另一面看情志活动。'},
 PBRUFJKH6:{6:'转引和解说采用太阴，校注还列出少阴这一读法。两处所据不同，不能相互覆盖。'},
 S00:{3:'谈学科传统时的元神',5:'理解这门学问的思想方法',6:'这里借一个熟悉的词讨论思考方式。要讨论形神学说，可另读先天与后天。',7:'此处是比喻。分辨具体术语时可对照 S01 和 S02。',9:'元神 思想方法 学术传统'},
 PARWLGQXQ:{3:'元神一词的两种角色',4:'分开读',5:'先天的一面与学科的思想基础',6:'一处谈形神，另一处谈怎样理解传统。同样的立论在两份材料中重现，不能重复计为两条理由。',9:'元神 语境'},
 PARKVUZUD:{1:'学法讨论',3:'从用词到问题',4:'辨析',5:'学科特色和形神术语',6:'一个词既可用于解释人的活动，也可用来谈学习方法。分别列出谈论的对象，再看两次解释能否互换。',9:'辨义 学习方法'},
 'PARP57T8Q':{9:'气候 性别候 年龄候'},
 'W01':{6:'这里问的是肺怎样参与水液分布。先辨向外宣散和向下肃降，再追问各处如何得到水液以及余水如何排出。',4:'另从水道来讲',5:'通调的职分'},
 'PBRCQGKF4':{4:'也叫胞宫或子宫。另看它',5:'和天癸、冲任及心、肝、脾的关系'},
 'PAR9PK7PN':{5:'把阴和阳各自再分，分别辨太与少'},
 'PARC9KN9E':{9:'方位 西北 东南'},
 'PARRS6ASX':{9:'东南 西北 天地'},
 'PAR3FQMD8':{9:'云 雨 交感 天地'},
 'PARFLUFYD':{9:'易理 通变'},
 'PAR9LFWQ8':{9:'爻位 取义 取象'},
 'PAR5VN5UW':{9:'气逆 气滞 气闭 气陷 气脱'},
 'PARPZQJE9':{9:'卦对 山泽 天地 水火 雷风'},
 'PBR5FYXBV':{9:'气与津液 气与血'},
 'PARFXR4P9':{9:'爻位 吉凶'},
 M08:{6:'这个例子借两种点的明暗谈阴阳。另几幅的图例需各自确认。'},
 'PARSU5CC6':{5:'先列三阳，再列三阴，逐位读名称'},
 'PAR4ARGDB':{5:'象、数、理、占四项和侧重不同的三条研习线'},
 'PARPQVEN2':{5:'使之运行、参与变化、抵御外来影响、保持温暖和约束'},
 'PARE8NQYP':{5:'看变化的起点与终点，各自可以取形或气'},
 'PAR27YW9W':{5:'从复到乾看阳长，从姤到坤看阴长'},
 'PARYW4BCN':{5:'用莲子与芡实等作对读，另辨山药和薏苡仁'},
 'PBR9EWKCQ':{6:'有的象来自观察，有的用于表达看法。还可追问理解方式及据以行事的条件。'},
 'PBRZTWVRF':{5:'在理解之外，把自己的体察与领会放回材料检验'},
 'PBRBBZWVC':{5:'心的推动之力、血是否充足，以及脉能否让血通行'},
 'PBRDYLZBF':{3:'心的形体与主神明的角色'},
 'PBRRNXA8X':{3:'心的形体与主神明的角色'},
 'PBR8JHNPP':{6:'从呼吸这件事入手，进而看肺如何参与全身之气的生成与调节。',5:'呼吸这一职分和对全身气机的统摄'},
 'PBRU55K5T':{6:'两条线索分别交代来源。放到肾的封藏这个问题下，作者也把二者合起来说。',5:'一面支持后来的生化，另一面持续回养'},
 'PBRXYWBK9':{6:'由下部几种相关脏腑谈排泄，再对比另一套从精血与命门立论的解释。'},
 'PBRVAVZ6V':{5:'外形与征候、取象作比、意中的象及法象'},
 'PBRRJAU74':{5:'体形、功能及心理方面较持久的特点',6:'先看原有禀赋，再看日后怎样变化。一次记录不能概括平时。'},
 'PBR8V8FX7':{5:'用一个阶段的病机来组织多项所见与所述'},
 'PBRC537E2':{5:'从味追问作用为常见思路，也有由作用赋味的讨论'},
 'PBR4BQQ66':{6:'同一名称下还可分别考察土壤与地形、温度和水分，以及日照等条件。'},
 'PBR2B5LMK':{5:'如何解释病机、理解原则及方法',6:'如谈釜底抽薪时借用火与水的关系。另两个比喻各有自己的动作与取象。'},
 'PARSF7GM7':{5:'相互约束、彼此依存、盈亏变化、交感与转化等多种关系'},
 'PARKTZ6JX':{5:'对看心肾，另读脾胃和肝肺两组的升降'},
 'PAR2WNVL2':{6:'作者分别谈从哪里来和怎样变化，将两个问题放在同一框架内。'},
 'PBRRRKYSC':{5:'从水液、呼吸的摄纳、封藏及守位等角度分开查找'}
}
// Keep the old wording only as a local lookup key for readers who
// already know a heading. Never put it in the returned card or a label.
const clearer={
 // Titles, rows and explanations must also read well when joined together.
 'PBR7H88UY':{5:'以中气为轴，观察它怎样带动轮'},
 'PBRSJMTLL':{5:'靠轴和轮共同转动来说明配合'},
 'PARV6FE3R':{6:'先从心阳、脾的充养和肺阴谈起，另把肝血与肾精放在一起读。再从肾气这一面回看四脏，分别追问哪些联系是在讲肾阴，哪些在讲肾阳。'},
 'PARW3VZF2':{6:'先按乾配天、兑配泽、离配火、震配雷读一轮，再看巽配风、坎配水、艮配山和坤配地。这里举的是各卦借用的自然现象。'},
 'PARANS5LQ':{4:'分组读',5:'元气和宗气，再对照营气与卫气'},
 'PARQFLBFZ':{4:'先看',5:'相生和相克，另看乘侮、母子间的影响及多方联系'},
 'PBRPBTG5W':{4:'再看',5:'唇的荣泽。眼睑则另按肉轮来读'},
 'PBRSKXQ7U':{4:'再看',5:'毛的荣泽，分读卫外与濡养'},
 'PAR7DRDH8':{4:'成对看',5:'天与地、山与泽、雷与风、水与火',6:'把乾和坤作一对，艮和兑作一对，再分别读震与巽、坎与离。要核对每一画的形状，需另看卦画，只有名称还不够。'},
 'PARE8NQYP':{4:'先分',5:'起点与终点，各自可以取形或气',6:'先标出变化两端，再看讲解如何联系气和血、精和气，以及津液和血、精和血。箭头能否反过来要另找说明。'},
 'PBR9EWKCQ':{4:'区分',5:'所见的形象、可供辨认的征象、心中构成的意象及用作准则的法象'},
}
export async function editPacket(data,rememberTitle){
 const raw=new TextDecoder('utf-8',{fatal:true}).decode(data)
 const pattern=/[AB]\d{1,3}\.\d{1,3}/g
 const {names,diagrams}=await tokens(data,[...new Set(raw.match(pattern))])
 const label=s=>s.replace(pattern,k=>names.get(k))
   .replace(/([图表] ?)(\d+)(?:[ 、与至–-]{1,3}\d+)*/g,match=>
     match.replace(/–/g,'、').replace(/\d+/g,k=>diagrams.get(Number(k))||k))
 const packet=JSON.parse(raw,(k,x)=>['edition','source'].includes(k)?undefined:
    typeof x==='string'?studyWording(label(x)):x)
 const themes=new Map()
 for(const card of packet.cards){
   const patch=editorial[card[0]]
   if(patch)Object.assign(card,patch)
   const next=clearer[card[0]]
   if(next){
     if(next[4]||next[5])rememberTitle?.(card[0],card[3]+card[4]+card[5])
     if(card[0]==='PBR7H88UY'||card[0]==='PBRSJMTLL')card[9]+=' '+card[5]
     Object.assign(card,next)
   }
   if(card[0]==='PARW3VZF2')card[9]+=' 巽坎艮坤'
   card[9]=card[9].split(/\s+/).filter(t=>t.length<8).join(' ')
   if(card[1].includes('神明之心'))card[1]='心的两层含义'
   themes.set(card[0],card[3])
 }
 // Organise by the relation under discussion, without reproducing a
 // caption, contents page, original illustration or table.
 for(const f of packet.figures){
   if(f[0]==='A表368'){
     f[1]='同题对看 · 从元气到原子'
     f[3]='两种本原观'
     f[6]='按作者的思想史框架比较，不能用这组对照说明今天的物理学。'
   }else{
     f[1]=f[2]+' · '+f[3]
     // Use the teaching relation, independent of the local diagram number.
     if(f[2]==='方位'&&f[3]==='先天八卦'){
       f[1]+='的四个正位'
       f[4]='先定'
       f[5]='南北轴，上南为乾，下北为坤'
       f[6]='接着看东西轴，东配离，西配坎。余下四卦各占一角。'
     }else if(f[2]==='方位'&&f[3]==='上下左右'){
       f[4]='分两组读，'
       f[5]='太阳、太阴分别在上、下，少阳、少阴分别在左、右'
       f[6]='先核对每个位置的两画，再换成时段看同一组符号。'
     }else if(f[2]==='时间'&&f[3]==='晨午夕夜'){
       f[4]='可分成两段来读，'
       f[5]='从清晨的少阳到正午的太阳，再从傍晚的少阴到夜间的太阴'
       f[6]='晨与夕的明暗相近。要分开两者，还得问天色在转亮还是转暗。'
     }else if(f[2]==='生成'&&f[3]==='由下到上'){
       f[4]='逐层加画，'
       f[5]='从太极起，先分两仪。再添一画成四象，添到三画时得八卦'
       f[6]='任选一支向上追踪，看哪一画沿用，哪一画是这次加的。'
     }
   }
 }
 for(const p of packet.paths||[])if(p[0]==='T54')p[2]='每换一张卡，先辨别线索来自观察、反推还是比拟。再比较这些线索各能解释藏象的哪一面。'
 for(const c of packet.chapters){
   const head=themes.get(c[3][0]),tail=themes.get(c[3].at(-1))
   const title=head&&tail&&head!==tail?head+'与'+tail:head||'另读一组材料'
   c[1]=(c[1].includes(' / ')?'专题 / ':'总览 · ')+title
 }
 packet.trials.R09.steps[1].why='以枝条舒展来理解条达。取象还可从外形、征候或意中的关联入手，说明相似之处。'
 if(packet.trials.R28)packet.trials.R28.tags[3]='常位与实况'
 packet.trials.R31.quiz.correct='从脏腑与天干的分组里找'
 return packet
}
