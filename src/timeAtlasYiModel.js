import {branches,hours,mod} from './timeAtlasCycles.js'
import {organs as relations} from './relations.js'

// 爻一律从初爻（最下）写到上爻。1 连，0 断。页面只在绘制时倒序。
export const bits={
 乾:'111',
 兑:'110',
 离:'101',
 震:'100',
 巽:'011',
 坎:'010',
 艮:'001',
 坤:'000'
}
export const natural={乾:'天',兑:'泽',离:'火',震:'雷',巽:'风',坎:'水',艮:'山',坤:'地'}
export const hex=(below,above)=>bits[below]+bits[above]
export const count=s=>[...s].filter(c=>c==='1').length
export const matches=s=>[...s].map((c,i)=>+c===(i+1)%2)
export const echoes=s=>[0,1,2].map(i=>s[i]!==s[i+3])
export const trigram=s=>Object.keys(bits).find(k=>bits[k]===s)
export const titles=['水火既济','火水未济','地天泰','天地否']
export const forms=[hex('离','坎'),hex('坎','离'),hex('乾','坤'),hex('坤','乾')]
export {branches,mod}

export const physical={乾:'首',兑:'口',离:'目',震:'足',巽:'股',坎:'耳',艮:'手',坤:'腹'}
export const locks={
 乾:[0,.746,.07],
 兑:[0,.638,.145],
 离:[.033,.686,.142],
 震:[.18,-.794,.095],
 巽:[.11,-.224,.093],
 坎:[.065,.665,.043],
 艮:[.584,.027,.053],
 坤:[0,.185,.125]
}
export const direction=['东','东南','南','西南','西','西北','北','东北']
// 后天顺行，从图左开始。两图均南上。器官是后天读法的入口，不沿同位移植给先天卦。
export const later=[...'震巽离坤兑乾坎艮'], early=[...'离兑乾巽坎艮坤震']
export const organs=['肝','肝','心','脾','肺','肺','肾','胃']
export const organIDs=['liver','liver','heart','spleen','lungs','lungs','kidneys','digestive']
export const pages=['BK6W6TR7', 'BK6W6TR7', 'BKBS2585', 'BK3EP4WF', 'BKG972S4', 'BKG972S4', 'BKKELXC6', 'BK3EP4WF']
export const element=[...'木木火土金金水土']
export const context=['后天正东取震雷初动，作者借春晨的起势讲肝之升发。先天东方见离，可参照明与火。','巽取风，和震同属木。作者以震为主、巽为参来读肝。图中保留两处，不另造一个脏。','后天离火取夏午之明，配心。先天南方为乾，作者借三阳作背景。两图提供的是两种理由。','作者以坤地取承载。脾土还可居中讲枢转，中央与西南是两种画法。选长夏或四季之末也要另说明口径。','兑泽配肺，取秋与暮的收敛。作者借先天西方的坎水作参照，未因此更改肺金的配属。','乾在后天图与兑同属金，作者用来兼读肺。若换成先天图，乾在南，不能将肺跟着移到南方。','坎水主冬藏，作者配肾。北方在先天图为坤，取阴盛作参照。坎中的一阳另有解释，见第一题。','艮山取止，也可读终与始的交界。作者以艮配胃，和西南坤脾同属土。模型以食管与胃为参照。']

export const grid=lens=>lens===1?early:later
export const switchDirection=(dir,from,to,hold)=>hold?grid(to).indexOf(grid(from)[dir]):dir

export const months='十一 十二 正 二 三 四 五 六 七 八 九 十'.split(' ')
// 六步增阳、六步增阴。循环从复开始。
export const cycle=[
 '复','临','泰','大壮','夬','乾',
 '姤','遯','否','观','剥','坤'
]
export function stamp(i){
 const m=mod(i,12),n=m%6+1
 return (m<6?'1':'0').repeat(n)+(m<6?'0':'1').repeat(6-n)
}
export const opposite=i=>mod(i+6,12)
export const equalCount=i=>cycle.findIndex((_,j)=>i!==j&&count(stamp(i))===count(stamp(j)))

// 消息从子起，经脉目录从寅起，两者只能用地支对读。
export const indexAt=time=>branches.indexOf(time.hour.label[0])
export const hourAt=index=>hours.findIndex(h=>h.label===branches[index]+'时')
export const cycleAt=time=>cycle[indexAt(time)]

export const kin=[
 ['太阴','巽','长女','LU','SP'],['少阴','离','中女','HT','KI'],['厥阴','兑','少女','PC','LR'],
 ['太阳','震','长男','SI','BL'],['阳明','坎','中男','LI','ST'],['少阳','艮','少男','TE','GB']
]
// 六子排行来自书中的类比。表里搭档始终查观络关系表。
export const rankMate=i=>(i+3)%6
export function partner(id){
 const row=relations.find(r=>r[3]===id||r[4]===id)
 return row[3]===id?row[4]:row[3]
}
export const twin=kin.map(k=>kin.findIndex(peer=>peer[3]===partner(k[3])))
export function checkedPairings(index,limb,byRank){
 const id=kin[index][3+limb]
 return [id,byRank?kin[rankMate(index)][3+limb]:partner(id)]
}
