import {hourReading} from './hours.js'
import {circadian} from './circadian.js'
import {readingLink} from './readings.js'

const ht=hourReading('HT')
const model={label:'模型资料',name:'BodyParts3D 4.0 · 解剖模型',url:'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html',text:'模型经简化、配准和配色，仅供观察位置，仍待复核。© The Database Center for Life Science · CC BY 4.0'}
export const topics=[
 {id:'noon',steps:[
   ['route/HT/-/L','从腋下看起','沿手臂内侧看这条线，对照“下出腋下”。这是传统循行图解。'],
   ['route/HT/HT9/L','沿手臂到小指','找到小指端的少冲。起止位置帮助读懂路线，不能推断困意。'],
   ['hour/720','回到午时','观察时间刻度与心经。时辰配属另有出处，和循行原文分开读。']
 ],sources:[
   {label:'古籍原文',name:'《灵枢·经脉》 · '+ht.heading,url:readingLink(ht),text:ht.line},
   {label:'传统配属',name:'北京中医药大学 · 时辰与经脉的配属',url:'https://www.bucm.edu.cn/kxyj/9e6db65cac31466f9fbe1b5a19a9597a.htm',text:'午时与心经的配属见时辰资料。'},
   {label:'现代科普',...circadian[4].source,text:circadian[4].text}
 ],quiz:{prompt:'“下出腋下”说明了什么？',choices:[['time','时间'],['path','路线'],['cause','困意的原因']],answer:'path',right:'答对了。请用自己的话讲给家人听。',hint:'这四个字描述路线。请再打开对读，找出时辰的另一份出处。'},
 name:'午间困意',question:'午时对应心经，能解释中午犯困吗？',scene:'hour/720',task:'午间清醒感',options:['很困','有点困','清醒'],text:'“下出腋下”写的是心经循行。“午时”来自另一份传统配属资料。两者都不能说明某个人犯困的原因。',detail:'睡眠科学还会考虑清醒了多久。点开对读，找一找哪条资料讲路线，哪条讲时辰。'},
 {id:'shoulders',steps:[
   ['parts/upper/-/L/-','看肩臂肌','从肩部向上臂看，拖动人体比较左右两侧。'],
   ['parts/spine/-/L/-','看颈胸椎','换到骨骼层，转向侧面，沿着椎骨的排列往下看。'],
   ['parts/upper,spine,torso/-/L/-','叠在一起看','旋转到背面，同时对照肩臂肌、颈胸椎与躯干肌群。这里展示位置关系。']
 ],sources:[model,
   {label:'工位姿势',name:'美国职业安全与健康管理局（OSHA） · 电脑工位姿势',url:'https://www.osha.gov/etools/computer-workstations/positions',text:'工位示意中，头部朝前，大致与躯干对齐，双肩放松，上臂自然垂在身体两侧。它描述姿势，不能据此确定紧绷原因。'}
 ],quiz:{prompt:'哪份资料可以用来对照坐在电脑前的姿势？',choices:[['model','三维模型的颜色'],['position','工位姿势资料'],['record','某一次感受记录']],answer:'position',right:'答对了。工位资料讲姿势，模型帮你找位置。这两项都不能给出个人诊断。',hint:'再读一次“工位姿势”。身体模型展示位置，感受记录只描述当时的情况。'},
 name:'久坐与肩颈',question:'久坐后肩颈紧，图里是哪一带？',scene:'parts/upper,spine,torso/-/L/-',task:'工作后肩颈感受',options:['紧绷','一般','放松'],text:'转到背面，对照肩臂肌、颈胸腹肌与颈胸椎。模型能帮助描述位置，不能判断紧绷的成因。',detail:'试着在身体年轮里点选肩颈，核对左右，记录当时的活动。共同出现不代表因果。'},
 {id:'digestion',steps:[
   ['parts/digestive/-/L/-','从食管看向胃','图中这两处在同一层，转动模型，看看食管如何接到胃。'],
   ['parts/small/-/L/-','再看小肠','画面切换到小肠。试着跟上一镜比较两者的位置。'],
   ['parts/digestive,small,colon/-/L/-','对照大肠','把食管与胃、小肠和大肠放在同一画面，试着指出各自的位置。']
 ],sources:[model,
   {label:'消化过程',name:'美国国立糖尿病、消化和肾脏疾病研究所（NIDDK） · 消化系统如何工作',url:'https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works',text:'消化从口腔开始。吞咽后，食物经食管进入胃。胃将混合后的内容物逐渐送入小肠，剩余物再进入大肠。模型展示部分结构，不能说明个人的消化速度。'}
 ],quiz:{prompt:'离开胃的内容物接下来进入哪里？',choices:[['colon','大肠'],['esophagus','食管'],['small','小肠']],answer:'small',right:'答对了。胃之后是小肠。试着在第三镜指出小肠和大肠。',hint:'回看“消化过程”，沿着食管、胃、小肠、大肠的顺序再找一次。'},
 name:'饮食与消化',question:'食物经过食管和胃，接下来去哪里？',scene:'parts/digestive,small,colon/-/L/-',task:'餐后感受',options:['饱胀','一般','舒适'],text:'消化从口腔开始。图中从食管与胃看起，再对照小肠和大肠。画面用于辨认结构，不能从感受推断某个器官有问题。',detail:'在身体年轮里选腹部，记录当时场景。回顾时只比较自己的记录。'}
]
