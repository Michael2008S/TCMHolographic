import {numberedTerm,row,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {stroke} from './timeAtlasBookLines.js'
import {mint,blue,gold,ink,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const tabs=['七例对放','冬夏与动静','胶与传说','赤色与中画','性状对读','另谈味名']
const states=['仅名称','留描述','留归类','两项在']
const status=['两栏都缺','只见材料','只见归类','两项都在']
const why=['名称本身不补内容。','还能读到所给的材料特点。','七例表只留下归经。','材料一栏和归类一栏分别有记录。']
const labels=['观察描述','转述说法','取象解释','本签未列']
const types=['直接描述材料或形态。','这里转述另一种说法或分类。','从一个特点引申到另一层意思。','这一张已经收起。']
function paired(s,c){
 const {left,right,a,b}=s
 const both=[left,right],names=c.sweet.map(([name],i)=>numberedTerm(name,i)),ids=['甲','乙'],statesNow=[a,b]
 const describe=(k,v)=>{
   const [name,assigned,origin,look]=c.sweet[k]
   return [name,v&1?origin+' · '+look:'描述空缺',v&2?'归经 · '+assigned:'归类空缺']
 }
 const columns=both.map((k,i)=>describe(k,statesNow[i]))
 const questions=columns.map(([name],i)=>{
   const n=statesNow[i],item=k=>[status[k],k===n?why[k]:'再看卡上描述、归类两项各自是否还在。']
   return ask(ids[i]+' · '+name+'还可以读到什么？',both[i]+n,item(n),item((n+1)%4),item((n+2)%4))
 })
 const count=new Set(both).size
 return {questions,subtitle:'七例对放',
  controls:row('甲 · 从七例选','left',names,left,2)+row('甲 · 留什么','a',states,a,4)+
    row('乙 · 从七例选','right',names,right,2)+row('乙 · 留什么','b',states,b,4),
  diagram:()=>{
    let art=''
    columns.forEach(([word],i)=>{
      const x=81+158*i,v=statesNow[i]
      art+=text(x,15,ids[i]+' · '+word,gold)
      for(const [j,head]of ['描述','归类'].entries()){
        const on=v&(1<<j),cx=x+(j?36:-36)
        if(on)art+=line(x,30,cx,54,i?blue:mint)
        art+=tag(cx,69,on?head:'空',on?i?blue:mint:ink,65)
      }
    })
    art+=text(160,107,'按材料去重 · '+count+' 组',gold)
    return figure(columns.map(t=>t.join('，')).join('。')+'。共'+count+'组。',121,art)+
      compare('甲 · '+columns[0][0],columns[0].slice(1).join('。'),'乙 · '+columns[1][0],columns[1].slice(1).join('。'))
  },
  before:'甲乙可选同一例。撤去归类时，名称和已有的形貌说明照旧。',
  after:'同一例被重讲，仍只登记一组。名称可以查表，不能代替已经收起的具体说明。',
  witnesses:['R18.0 甘平同列','R18.1 另查归经','R18.2 核对物象'],
  sources:['PBRP5XZTV',...(both.includes(3)?['PARA58SV8']:[]),...(both.includes(4)?['PBRC85R8D']:[])],
  links:both.map((material,i)=>reading('回看'+ids[i]+' · '+names[material],144,{material,slip:statesNow[i]&1?2:3,table:statesNow[i]&2?0:2}))}
}

const sets=[
 {title:'冬虫夏草',rows:[
    ['时令','有冬、夏两个时段的叙述。',1,'时令对比','PARA58SV8'],
    ['动静','一边按虫的活动看，一边按草的静态看。',2,'动静取象','PARA58SV8'],
    ['形态','材料栏记有虫体和菌的结构。',0,'形态描述',['PBRP5XZTV','BRG3Q4CL']]],
   teachers:['R18.2 物象','R32.0 观察与解释'],link:reading('另读习性',92,{tab:1})},
 {title:'阿胶',rows:[
    ['质地','看胶块的形态和胶质。',0,'胶质描述','PBRC85R8D'],
    ['颜色','单记颜色偏深。',0,'色泽描述',['PBRC85R8D','BRDBK2EN']],
    ['传说','地方说法把产地的井水也带入解释。',1,'地方传说',['PBRC85R8D','BRXA2HA8']]],
   teachers:['R32.0 先有描述','R33.2 传说的限度'],link:reading('地点与解释',93,{tab:0})},
 {title:'朱砂 · 分三层',rows:[
    ['色','材料栏记赤色。',0,'颜色描述','PBRQHK65W'],
    ['性','另有偏寒凉的传统分类。',1,'性质引说','PBRQHK65W'],
    ['画','比离的中间一画，另附一层解释。',2,'中画取义','PBRQHK65W']],
   teachers:['Q12.0 不同角度','R33.2 相似的限度'],link:reading('重看卦画取义',93,{tab:2,show:1})},
 {title:'二胶 · 借什么特点',rows:[
    ['形','另列甲壳与角的形状。',0,'形态比较','PBRP5XZTV'],
    ['境','只记栖身处各有不同。',1,'生境引说',['PBRP5XZTV','BRB7ACLH']],
    ['性','另借习性的动静对比阴阳。',2,'动静借喻',['PBRP5XZTV','BRG3Q4CL']]],
   teachers:['R32.1 取象的起点','R33.2 类比界限'],link:reading('二胶两读',64,{tab:2,retold:2})},
 {title:'淡 · 用词范围',rows:[
    ['体验','一条虚构记录只描述味道轻。',0,'味觉描述','PBRP5XZTV'],
    ['分类','另把淡放在讨论味的传统说法中。',1,'味名引说',['PBRP5XZTV','BRB7ACLH']],
    ['引申','由味轻引出轻淡的联想。',2,'课堂联想',['PBRP5XZTV','BRG3Q4CL']]],
   teachers:['Q12.4 淡味语境','Q12.0 多种药象'],link:reading('药象中的味',24,{tab:0,facet:1})}
]

function expanded({mode,tagNo:i,mask},c){
 const {title,rows,teachers,link}=sets[mode-1]
 const on=k=>!!(mask&(1<<k))
 const [name,caption,t,role,source]=rows[i]
 const answer=on(i)?t:3
 const opt=j=>[labels[j],j===answer?types[j]:'所选说法的要求是，'+types[j]]
 const first=ask('第'+'一二三'[i]+'签的内容属于哪类？',mode+answer,opt(answer),opt(answer===3?t:3),opt((t+1)%3))
 const k=(i+1)%3,other=rows[k][3]
 const second=ask('另问 · '+other+'本身还有材料吗？',k+mode,
   on(k)?['本签还在','仍有独立的一项说明，只保留原来的层次。']:['这里缺项','同一名称的其他说明不能补写这一项。'],
   on(k)?['这里缺项','这一项并未收起。']:['本签还在','本题已撤下这张签。'],
   ['可代作验证','形状、卦画和传说都不能代替实际研究。'])
 return {subtitle:title,questions:[first,second],
   controls:row('第一问先查','tagNo',rows.map(x=>x[0]),i,3),
   diagram:()=>{
     const pins=[]
     let art=tag(160,25,title,gold,214)
     for(const [j,col]of rows.entries()){
       const tone=j===i?gold:j===k?mint:blue,x=54+j*106
       if(on(j))art+=line(160,42,x,70,tone,2,'stroke-dasharray="3 3"')
       pins.push([x,92,'slip',j,(on(j)?'撤':'补')+col[0],on(j),94,tone])
       art+=text(x,128,j===i?'第一问':j===k?'第二问':'另存',tone,13)
     }
     const show=mode===3&&on(2)
     if(show)for(const [p,b]of [...c.yi.bits['离']].entries())art+=stroke(126,185-p*15,68,b,p===1?gold:mint,6)
     const clue=j=>on(j)?rows[j][1]:'本签空缺。'
     return figure(title+'。'+rows.map((r,j)=>r[0]+'。'+clue(j)).join('。')+(show?'。离卦中画为阴。':''),show?200:145,art,pins)+
       compare('先查 · '+name,on(i)?caption:'已收起。','另问 · '+other,clue(k))
   },
   before:'点图上的签逐条收起或补回。换第一问时，第二问依次换到邻签。',
   after:(on(i)?role+'只在本签的范围内讨论。':'名称不补签的内容。')+(mode===1?'形貌、时间和动静可以各自成说。':mode===4?'形状不同和习性相似都可以提出问题，不能据此认定作用。':'各签依照自己的来路核对。'),
   witnesses:teachers,sources:[source,rows[k][4]],links:[link,reading('比较七例中的两张',170,{left:3,right:4})]}
}
function problem(s,c){
 const page=s.mode?expanded(s,c):paired(s,c)
 return {...page,focus:page.subtitle,subject:'材料与解释',
  controls:row('选择练习','mode',tabs,s.mode,3)+page.controls,
  instruction:'本题练习资料分层。举例只供理解传统说法和推论范围，不指导用药或鉴定。',
  quiz:['同一条说明先后见于两张卡，能算两组独立观察吗？',['不能','可以','只看标题'],0,'还得问两张卡的来路。']}
}

const initial={mode:0,left:3,right:4,a:3,b:3,mask:7,tagNo:0}
export const materiaNotes=evidenceLesson(170,initial,problem,(s,k,n)=>{
 if(k==='mode'||k==='nextPair'){
   Object.assign(s,initial,{mode:k==='mode'?n:(s.mode+1)%tabs.length})
   return
 }
 if(k==='slip'){
   s.mask^=1<<n
   return n===s.tagNo?'first':n===(s.tagNo+1)%3?'second':false
 }
 if(!['tagNo','left','right','a','b'].includes(k))return false
 s[k]=n
 if(k==='tagNo')return
 return k==='left'||k==='a'?'first':'second'
},'药方寻义',[
 '七例沿用旧表，地方叙说和取象练习另列。',
 '名称、外观描述、分类和推论逐条核对。',
 '只有所选特征仍有说明时，才可在其范围之内讨论。',
 '一条说明撤去，其他项不变。没有说明时保留空位。'
])
