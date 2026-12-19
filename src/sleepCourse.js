import {normalize,parseQuery} from './knowledge.js'
import {circadian} from './circadian.js'
import {citations} from './cases.js'

const science=circadian.find(c=>c.title==='光是怎样的信号').source
const traditional={name:citations.heart[0],url:citations.heart[1]}
const shot=(title,ids,lines,questions,view='front',tcm=false)=>({
 title,ids,lines,questions,view,source:tcm?traditional:science,kind:tcm?'中医理论举例':'睡眠科学'
})
// Each cue is one short sentence. The player can resume it independently of TTS timing.
export const sleepShots={
 intro:shot('人为什么会困？',['brain'],[
  '你有没有想过，我们为什么会犯困？',
  '先看看大脑，聊聊睡眠压力和生物钟。',
  '哪儿没听明白，随时打断我就好。'
 ],['什么是睡眠压力？','先听中医怎么讲']),
 drive:shot('醒了多久？',['brain'],[
  '从你醒来那一刻起，睡眠压力就开始慢慢积累了。',
  '醒着的时间越长，往往就越想睡。',
  '睡着以后，睡眠压力会逐渐减轻。'
 ],['这和生物钟有什么区别？','为什么会涉及肾？'],'side'),
 light:shot('光线与生物钟',['brain','eyes'],[
  '现在，把目光移到眼睛这儿。',
  '眼睛接收到的光，能帮大脑分辨白天和黑夜。',
  '这也会影响你什么时候清醒，什么时候犯困。'
 ],['光线怎么影响睡眠？','先听中医怎么讲'],'side'),
 tcm:shot('中医怎样谈不寐？',['heart'],[
  '那中医怎么说呢？',
  '中医有时把睡不好叫作不寐，心肾不交是其中一种解释。',
  '图中的器官能帮我们认位置，但不能用来判断个人证型。'
 ],['等一下，为什么这里会涉及肾？','心脏在哪里？'],'front',true),
 recap:shot('回到睡眠本身',['brain','eyes'],[
  '回头想想，你醒了多久，周围是亮是暗，都值得留意。',
  '刚才聊到的中医说法，和睡眠科学用的是不同的概念。',
  '光凭睡不好，不能判断某个器官出了问题。'
 ],['再讲讲生物钟','为什么这里会涉及肾？']),
 relation:shot('为什么提到肾？',['heart','kidneys'],[
  '在中医关于不寐的一种解释里，心与肾被放在一起讨论。',
  '传统上用心火下降、肾水上济来描述相互协调。',
  '这是一种理论表述，画面只标出解剖位置。'
 ],['那是不是说明我肾不好？','中医的肾和肾脏有什么区别？'],'front',true),
 concept:shot('两个“肾”有什么区别？',['kidneys','heart'],[
  '心肾不交里的肾，是中医理论中的概念。',
  '解剖图上的肾脏指具体的器官，两者不能直接画等号。'
 ],['肾脏具体在哪里？','那我肾不好吗？'],'side',true),
 kidney:shot('从背面看双肾',['kidneys'],[
  '镜头转到了人体背面。',
  '画面里左右两侧高亮的是双肾，位置只供观察。'
 ],['转到侧面','为什么睡眠会提到肾？'],'rear'),
 concern:shot('睡不好能说明肾不好吗？',['kidneys'],[
  '不能只凭睡不好就判断肾脏有问题。',
  '这里展示的是通用人体模型，不是你的检查结果。',
  '如果担心自己的健康状况，建议咨询医生。'
 ],['肾脏具体在哪里？','中医的肾和肾脏有什么区别？'],'rear',true),
 heart:shot('心脏的位置',['heart'],[
  '现在看到的是解剖模型里的心脏。',
  '中医所讲的心肾关系，不能用这幅图来证明。'
 ],['为什么这里会涉及肾？','转到侧面'],'front',true),
 clock:shot('两种影响困意的因素',['eyes','brain'],[
  '睡眠压力与清醒时长有关。',
  '生物钟则帮助身体跟随昼夜变化，光线是重要的时间信号。'
 ],['什么是睡眠压力？','光线怎么影响睡眠？']),
 night:shot('夜间的光线',['eyes','brain'],[
  '天色暗下来时，身体会释放褪黑素，帮助我们准备入睡。',
  '夜晚接触明亮的人造光，可能打乱这一过程。'
 ],['看看大脑','再讲讲生物钟'],'side')
}
for(const id of ['kidney','heart']){
 const s=sleepShots[id]
 s.kind='解剖位置参照'
 if(id==='kidney')s.source=null
}
export const sleepCourse=['intro','drive','light','tcm','recap']
export function sleepRequest(text){
 return /^(?:请|麻烦)?(?:帮我|给我|我想听听|我想听)?(?:讲一讲|讲讲|讲解一下|讲解|说说|聊聊|介绍一下|开启|打开|开始|进入)?睡眠(?:顾问|科普|导览|讲解|专题|是怎么回事)?(?:吧|好吗)?$/.test(normalize(text))
}
export function sleepIntent(text,id){
 const q=normalize(text).replace(/^(?:请|老师|顾问|等一下|等一等|等下|停一下|稍等|好的|我明白了|明白了|我懂了|知道了|好|嗯)+(?=.)/,'')
 if(/胸痛|胸口痛|喘不上气|呼吸困难|无法呼吸|昏迷|叫不醒|急救|窒息/.test(q))return 'urgent'
 if(/药|处方|开方|艾灸|针刺|穴位|剂量|治疗|怎么治|调理|辨证|确诊|诊断|吃什么/.test(q))return 'safety'
 if(/^(?:你是说|那是说|这是不是说|这是不是说明|那是不是说明|那是不是|是不是|那|所以|难道|这就代表|这说明|是因为|就是说|说明)?(?:我的?|我有)?肾(?:脏|功能)?(?:有问题|有病|不好|虚|坏了|出了问题|有毛病)(?:吗|了吗|啊|呢|了)?$/.test(q))return 'concern'
 if(sleepRequest(q))return 'restart'
 const topic=q.replace(/指给我看|展示给我看/g,'展示').replace(/^(?:请)?(?:给我|帮我)(?=讲|说|解释|介绍|分析一下原理|举例|举个例|展示|看看)/,'')
 if(parseQuery(topic).key==='safety'||/我.{0,12}(?:睡不好|醒|困|痛|难受|失眠)|[病症]因|用量|吃几/.test(topic))return 'safety'
 if(/^(?:继续|接着|恢复|回到|返回)(?:讲|说|播放|刚才的?|原来的?|之前的?|睡眠|这个|主线|正题|内容|讲解|讲课|话题|导览|下去|吧|课){0,6}$/.test(q))return 'resume'
 if(/^(?:回到|返回|继续|退回)?(?:刚才的?)?上(?:一|个|一个)?(?:问|问题|层|段|个问题)(?:的讲解)?$/.test(q))return 'back'
 if(/^(?:先)?(?:暂停|暂停一下|等一下|等下|等一等|停|停一下|稍等|先等等|停一停|暂停讲解|别讲了)$/.test(q))return 'pause'
 if(/^(?:退出|结束|关闭)(?:睡眠|顾问|讲解|睡眠顾问)?$/.test(q))return 'exit'
 if(/^(?:再讲一遍|再说一遍|重复|重讲|重讲本段|没听清|没听懂|刚才没听懂|刚才没听清|再讲一次|重播)$/.test(q))return 'repeat'
 if(/^(下一步|下一段|下一节|下一个镜头)$/.test(q))return 'next'
 if(/^(上一步|上一节|上一个镜头)$/.test(q))return 'prev'
 if(/^(放大|缩小)(?:一点|点)?$/.test(q))return q.startsWith('放')?'plus':'minus'
 const m=q.match(/^(?:换到|转到|转向|看|看看|从|回到)?(正面|侧面|后面|背面)(?:看|看看)?$/)
 if(m)return ({正面:'front',侧面:'side',后面:'rear',背面:'rear'})[m[1]]
 if(/^(?:为什么|那为什么|为什么会|为什么这里会|那它呢|为什么呢|这是什么意思|这里呢|什么意思)$/.test(q))
   return ({tcm:'relation',relation:'concept',concept:'kidney',kidney:'concept',heart:'relation',drive:'clock',light:'night',intro:'drive',clock:'night'})[id]||'unknown'
 if(/^(?:心肾不交|讲讲心肾不交|心肾不交是什么意思|什么是心肾不交)$/.test(q))return 'relation'
 if(/指的是肾|说的是肾|肾是指|肾指的|(?:中医|理论|概念).{0,8}肾|肾.{0,12}(?:区别|一样|等同|解剖|什么意思|有什么不同)/.test(q))return 'concept'
 if(/双肾.{0,12}(?:背面|位置)|肾脏.{0,10}位置|哪一个是肾|哪个是肾|肾.{0,6}(?:在哪|位置|哪里|哪儿|什么地方)|^(?:看看|看一下|看|展示|放大|带我看)(?:双肾|肾脏|肾)$/.test(q))return 'kidney'
 if(/^(?:讲讲|看看|介绍一下)?肾脏$/.test(q))return 'kidney'
 if(/心肾|肾水|涉及肾|提到肾|肾.{0,6}睡眠|睡眠.{0,8}肾|为什么.{0,9}肾|跟肾|和肾|肾有关系|肾呢/.test(q))return 'relation'
 if(/心脏|看看心/.test(q))return 'heart'
 if(/中医|不寐/.test(q))return 'tcm'
 if(/生物钟|节律|昼夜/.test(q))return 'clock'
 if(/光线|光照|褪黑素|灯光|亮光|眼睛/.test(q))return 'night'
 if(/压力|清醒|犯困|大脑|困意/.test(q))return 'drive'
 return 'unknown'
}
