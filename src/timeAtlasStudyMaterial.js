import {row,figure,text,line,path,circle,body,color,compare,linked,group} from './timeAtlasStudyKit.js'

// Each row is a different question. A kind of qi can have more than one
// source and more than one role. No animation turns one row into the next.
export const dimensions=[
 ['从哪里来',[
  ['自然清气','肺吸入清气。将它与脾胃所化的水谷精气并读，就能看到书中宗气的两个来源。','外来','清气','参与宗气',[3]],
  ['水谷精气','来自饮食的化生。它与营卫的生成有关，也参与宗气形成，充养先天所禀的元气。','后天','水谷精气','化生与充养',[2]],
  ['先天精气','书中从禀赋、肾藏精讲元气的根本，又从饮食水谷讲后天的充养，两条线可以相接。','先天','先天精气','元气之本',[4]]
 ]],
 ['按分布和功用分',[
  ['元气','由先天之精所化，赖后天充养。作者以三焦为通路解释元气怎样布达、推动各脏腑活动。','根于肾','元气','激发与推动',[4]],
  ['宗气','清气与水谷精气相合，聚于胸中。书中从呼吸、声音与贯通心脉来读它的作用。','聚于胸','宗气','呼吸与行血',[3,1]],
  ['营气','从水谷精微来讲生成，借脉内运行来读营养与化血。与卫气相比，分布和分工都变了。','脉中','营气','营养与化血',[2,1]],
  ['卫气','出于水谷精微，作者借肺的宣发、肌表的开合来讲卫外与温养。与营气对读时强调脉外。','脉外','卫气','卫外与温养',[3]]
 ]],
 ['能做什么',[
  ['推动','借心气与血行，理解气对运行的推动。它也用于解释生长和脏腑活动。','运动','推动','心气行血',[1]],
  ['温煦','温养肌腠、维持活动，是作者用卫气举的例子。“温”描述作用，不能按画面颜色换算体温。','温养','温煦','卫气温养',[3]],
  ['防御','从体表护卫讲防御。这个词处在营卫理论里，不能直接换算成现代免疫指标。','护卫','防御','卫气卫外',[3]],
  ['固摄','以血在脉中、汗液有节为例，固摄侧重约束与维系。对照推动，一行一守。','约束','固摄','脾气统血',[2]],
  ['气化','讨论精、气、血、津液的生成和转化。气机侧重升降出入的运动方向，气化侧重变化的过程。','转化','气化','精气互化',[4]]
 ]]
]
const fluids=[
 ['精','禀受与充养','精可化气，气也参与精的生成和充养。肾藏精承接先天与后天两条线。','藏与生养','精气互化',[4,2],'BKM824RT、BKYNN3NF、BKNMM7ER、BKN8K89W、BKU6JALW、BK5J7FLU、BKC55LFF'],
 ['气','广义与狭义','第一册先用广义的气谈万物的生成，再以狭义的气和精、血、津、液并列。区分层次，才能理解为何“气”同时出现在总称和分项里。','活动与推动','气化与气机',[],'AKUNKGBR、AKABHZ9X、AKJZL2HB、AKH9PAFW、AKKK43TM、AK7S4KYQ、AK3PRUXL、AKQ8D756、AKXTJ58C、AKX4ZC6R、AKH9TU9S、AKFGZ5SN'],
 ['血','生成与运行','书中借营气、津液入脉讲血的生成，以脉为通道讲运行。再切到气血协作，看各脏怎样分别说明血。','循脉濡养','营与津液',[1,2],'BK4C2LDE、BKA9NER9、BKEETBTA、BK2ZD5N9、BKZRM4ZN、BKMPDWJG、BKXGD8HN、BKXX377T、BKH4DKP2、BKJ3V3TR、BKNJ394L'],
 ['津','较清稀','作者以行得较快、偏于滋润来说明津。津与液都是水液的一部分，按质地、运行与作用来分。','流动较快','侧重滋润',[2,3],'BKMPDWJG、BKXGD8HN、BKCLSSBD'],
 ['液','较稠厚','作者以行得较缓、偏于濡养来说明液。津、液之间可以联系，图上的间距不对应速度或黏度测量值。','流动较缓','侧重濡养',[2,3],'BKMPDWJG、BKXGD8HN、BKCLSSBD']
]
export const blood=[
 ['心主','主血脉','以心气的推动讲血在脉中运行。','谁来推动？',1,0,'BK4C2LDE、BKA9NER9、BKEETBTA、BK2ZD5N9'],
 ['肝藏','藏血','把静时贮藏与动时调节并读。','谁来贮调？',0,1,'BK85ZMGA、BKFCU2CP、BKYBERYQ、BKEV8K4A'],
 ['脾统','统血','气的固摄侧重约束血在脉中运行。','谁来约束？',2,1,'BKXGD8HN、BKXX377T、BKH4DKP2、BKJ3V3TR、BKNJ394L'],
 ['肺助','朝百脉','血脉会聚于肺，宗气贯心脉，书中借此说明气怎样助心行血。','谁来协助？',3,3,'BKBY8HYY、BKWJ5DF9、BKY5ZG5Q'],
 ['脾化','运化','从饮食化为水谷精微，再读营气与津液的来源。生血问来源，统血问约束。','从哪里生成？',2,0,'BKMFENTY、BKBPTDWZ、BKAK9AFL、BKXPTDCT、BKQSCJ6C、BKZRM4ZN、BKMPDWJG、BKXGD8HN']
]
const quiz=[
 ['清气与宗气分别属于哪一栏？',['来源与类别','作用与来源'],0,'来自何处、按何分名、发挥何种作用是三个问题。'],
 ['清稀而偏于滋润，作者用哪个字来讲？',['液','津'],1,'津与液主要从质地、运行和作用作相对区分。'],
 ['“气能摄血”可与哪一项对读？',['心主血脉','脾统血','肝藏血'],1,'统摄讲约束，推动与贮调另有分工。']
]
function qiMap(axis,index){
 const rows=dimensions.map(([label,list],a)=>{
  const y=26+94*a
  const x=320/list.length
  return [text(160,y,label,a===axis?'#f2ce8b':'#b3ceca',14)+
    (a<2?line(10,y+65,310,y+65,'#375656',1,'stroke-dasharray="3 4"'):''),
    list.map(([t],i)=>[(i+.5)*x,y+35,'qi',a*10+i,t,a===axis&&i===index,x-7])]
 })
 return figure('气的三种分类口径，分行阅读',286,rows.map(r=>r[0]).join(''),rows.flatMap(r=>r[1]))
}
export function flow(chosen,mask=31){
 const pins=[[160,32],[262,110],[223,242],[97,242],[58,110]]
 return figure('血与五种分工。点一个动词',276,
   pins.map(([x,y],n)=>mask&(1<<n)?line(x,y,160,142,n===chosen?color(blood[n][4]):'#3b6261',n===chosen?3:1.5):'').join('')+
   circle(160,142,46,'#c68477')+text(160,132,'血','#ffad98',27)+text(160,162,mask&(1<<chosen)?blood[chosen][1]:'材料未记','#eec5aa',13),
   pins.map(([x,y],i)=>[x,y,'job',i,blood[i][0],chosen===i,76,color(blood[i][4])]))
}
function render({tab,qi,fluid,job,direction}){
 let controls=row('选择问题','tab',['诸气分类','精气血津液','气血协作'],tab,3)
 const base={controls,quiz:quiz[tab]}
 if(tab===0){
  const axis=Math.floor(qi/10),item=qi%10
  const [key,read,a,b,c,lights]=dimensions[axis][1][item]
  return {...base,title:key+' · '+dimensions[axis][0],subject:key,bodyText:read,scene:body(...lights),
   plot:qiMap(axis,item)+compare('看这一面',a,b,c),caption:'每一横行各讲一个问题。点词语换读法。',
   contrast:'来源、种类、作用可以交叉。宗气有两个来源，卫气也能同时说明防御与温煦。',refs:'AKXTJ58C、AKX4ZC6R、AKH9TU9S、AKFGZ5SN · BKZRM4ZN、BKMPDWJG、BKXGD8HN、BKUMQEWG、BKBY8HYY、BKWJS5RY、BK7AKF42、BKCLSSBD、BKQ7FLQW、BK33BEFK'}
 }
 if(tab===1){
  const [name,quality,read,speed,effect,lights,ref]=fluids[fluid]
  const svg=path('M28 112Q160 184 292 112 M28 112Q160 40 292 112','#57978e',1.4)+
   text(160,36,quality,'#f0cb8d',17)+text(160,189,speed+' · '+effect,'#9ae1d3',15)
  return {...base,title:name+' · '+quality,subject:name,scene:lights.length?body(...lights):null,bodyText:read,
   plot:figure('并列五个概念，选择一项',222,svg,fluids.map(([l],i)=>[32+64*i,112,'fluid',i,l,i===fluid,53])),
   contrast:'按书中概念读，精和气可以互化，津与血可以相通。并列词之间没有固定的先后步骤。',caption:'两条曲线表示相互联系。',refs:'AKXTJ58C、AKX4ZC6R、AKH9TU9S · '+ref}
 }
 base.controls+=row('从哪一边读','direction',['按脏分工','看气与血'],direction,2)
 if(direction){
   const svg=circle(62,113,43,'#efcc89')+text(62,113,'气','#efcc89',29)+
    circle(258,113,43,'#ff9f95')+text(258,113,'血','#ff9f95',29)+
    path('M84 73Q160 10 236 73L221 72 M236 73L233 58','#efcc89')+
    path('M236 153Q160 216 84 153L99 154 M84 153L87 168','#ff9f95')+
    text(160,19,'生血 · 行血 · 摄血','#efcc89',15)+text(160,207,'血能养气','#ff9f95',15)
   return {...base,title:'气与血怎样互用？',bodyText:'从气看血，可问化生、运行、固摄。换到血的一边，第一册用血能养气来讲两者相互依存。',plot:figure('上弧由气到血，下弧由血到气',228,svg),
    caption:'来回读一遍，箭头表示关系方向。',contrast:'生血可由脾胃的运化读，也可由作者讨论的心气之助来读，两条线索说的角度不同。',refs:'AK352RVZ · BKYKGS6L、BK4C2LDE、BKA9NER9、BKEETBTA、BK2ZD5N9、BKZRM4ZN、BKMPDWJG、BKXGD8HN、BKXX377T、BKH4DKP2、BKJ3V3TR、BKNJ394L、BKWJ5DF9、BKY5ZG5Q',
    quiz:['换到血的一边，作者怎样说明互用？',['血能养气','血能摄血'],0,'气与血可以互为所用。']}
 }
 const [name,role,read,question,organ,index,ref]=blood[job]
 return {...base,title:question,subject:name,scene:body(organ),bodyText:`<b>${name[0]}${role}</b>　${read}`,
  plot:flow(job),caption:'以血为中心，点一个动词看分工。',
  contrast:'肝藏、心行、脾统、肺助。脾还参与化生，换个动词，同一个脏可以回答两个问题。',
  related:group('回到五脏藏象',linked(0,'看'+name[0]+role)),links:[{version:13,selection:{organ,role:index,part:0}}],refs:'AKX4ZC6R · Ⅱ '+ref}
}
const words={'气血协作':{tab:2},'气血关系':{tab:2,direction:1},'气血互用':{tab:2,direction:1},'气的作用':{qi:20},'诸气分类':{},'津液':{tab:1,fluid:3},'精气互化':{tab:1,fluid:0},'营卫':{qi:12}}
dimensions.forEach(([,list],a)=>list.forEach(([w],i)=>{words[a===2?'气的'+w+'作用':w]={qi:a*10+i}}))
export const material={name:'精气血津液',version:14,initial:{tab:0,qi:11,fluid:3,job:0,direction:0},words,render}
