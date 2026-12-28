import {row,group,pick,figure,text,line,path,compare} from './timeAtlasStudyKit.js'
import {workshop,reading,original,gold,mint,blue,ink,rose} from './timeAtlasSeminarKit.js'
import {lineEvidence} from './timeAtlasBookEvidence.js'

// 按初至上列，和第一册第 111 页的行序相反。第 34 图未给经穴坐标。
const rank=[1,2,0],place='初二三四五上',edge=['后缘','中线','前缘']
const modes=['局部爻序','六子排行','表里配对','两册字样']
function selected(c,i){
 const yi=c.yi,r=rank[i%3],limb=Number(i<3)
 const [id,same]=yi.checkedPairings(r,limb,true),other=yi.partner(id)
 const chan=id=>c.channels[id].index,full=id=>c.network.main[chan(id)]
 return {r,limb,channel:chan(id),name:full(id),same:full(same),other:full(other),peer:chan(other),kin:yi.kin[r],mate:yi.kin[yi.rankMate(r)]}
}
function bands(c,i,active){
 const pins=[]
 let art=''
 for(let j=0;j<6;j++){
   const x=210-j%3*83,y=j<3?195:76,on=j===i,t=selected(c,j)
   pins.push([x,y,'at',j,t.name.slice(0,3)+'<strong>'+c.short[t.channel]+'</strong>',on,78,on?gold:mint])
   const pos=225-40*j
   if(active)art+=text(299,pos,place[j],on?gold:blue,on?18:14)+line(262,pos,281,pos,on?gold:ink,on?4:2)
   if(j<3)art+=text(x,22,edge[j],on||j===i%3?gold:blue)+line(x,118,x,151,active&&i%3===j?gold:ink,2)
 }
 if(!active)art+=text(287,95,'另',blue)+text(287,121,'问',blue)+line(265,35,265,214,ink)
 return figure('图 34 分带重排，上排手三阴，下排足三阴。选经与切换视角分开',252,art,pins)
}
const source=i=>'A111.'+(9-i)
function local({at:i,side,show},c){
 const {channel,name}=selected(c,i),where=(i<3?'下肢':'上肢')+'内侧'+edge[i%3]
 const selection={tab:1,channel,side,excerpt:0,inSpan:-1}
 const old=lineEvidence.render({...lineEvidence.initial,...selection},c)
 return {title:place[i]+'爻 · '+name+' · '+where,
  controls:row('换人体一侧 · 书页不翻转','side',c.network.sideLabels,side,2)+
    group('局部只作文字分带',pick('show',1-show,show?'收起另课节选':'另看有据体表段',!!show)),
  plot:bands(c,i,true)+compare('图 34 · 书内次序',place[i]+'爻 · '+where,'另换同一列',selected(c,(i+3)%6).name)+
   (show?compare('原经文课 · 另据',old.scene.legend,'节选范围',old.bodyText):''),
  scene:show?old.scene:undefined,
  caption:'上排手经，下排足经。右列只标爻位，由初向上读。金色标同一项，短横不判阴阳。',
  bodyText:'第一册从上往下列。这里从初爻向上读，依次取肾、肝、脾、心、心包、肺。当前观察'+c.network.sideLabels[side]+'。'+
   (show?'另课节选只确认同经局部，未必在图 34 的分带内。':'图 34 只说明相对分布。'),
  contrast:'书中以局部次序作类比。没有全程、深度或取穴依据。换侧保留原字和爻序。',
  bids:'A111.3 '+source(i)+' '+source((i+3)%6)+' A111.10 A112.2',refs:show?old.refs:'',
  teachers:[original('R03',1),original('R38',1)],
  links:[reading('同经 · 核原节选',36,selection),reading('同一位 · 另查三才',31,{at:i,grouping:1,rule:0}),reading('同经 · 换查经水',37,{channel,side})],
  quiz:[where+'在本例列在哪一爻？',[place[i%3]+'爻',place[i%3+3]+'爻'],Number(i>=3),'上肢读上三爻，下肢读下三爻。同一列间差三位。']}
}
function other({tab,at:i,side},c){
 const {channel,name,same,other,peer,kin,mate}=selected(c,i),ranking=tab===1,equal=same===other
 return {title:'改问'+modes[tab]+' · '+name,plot:bands(c,i,false)+
   compare(ranking?kin[1]+' · '+kin[2]:'阴经',name,ranking?mate[1]+' · '+mate[2]:'查表里关系',ranking?same:other),
  caption:'上手下足仅为选经索引。右栏爻序已撤，原局部参照收起。',
  bodyText:(ranking?'同一排行从'+kin[0]+'对读'+mate[0]+'，查六子关系。':'从所选经查观络表里搭档。属络原文仍须另查。')+
    (equal?'这条厥阴经的两种配对恰好重合。':'换个问题会换搭档。'),
  contrast:'只有手足厥阴在这里两法恰合。不能用同序证明同构，也不能拿卦位补画属络。',
  bids:'A82.3 B292.2 B292.7 A167.5 A169.1',teachers:[original('R38',1),original('R05',0,'另例 · 应与当位')],
  links:[reading('分开属与络 · '+name,36,{tab:2,channel,side,layer:1}),
    ...(!ranking?[reading('按表里查 '+other,36,{tab:1,channel:peer,side})]:[])],
  quiz:['同一经按两种关系取搭档会重合吗？',['本经重合','本经不同'],equal?0:1,'排行读出'+same+'，表里查得'+other+'。']}
}
function variants({at:i,mark},c){
 const name=selected(c,i).name
 return {title:'两册异文 · '+(mark?'差异已标':'待对字'),
  controls:group('标出字样 · 两页都保留',pick('mark',1-mark,mark?'收起标记':'标出相异处',!!mark))+
   row('返回局部时保留这一经','at',Array.from(place,(_,k)=>selected(c,k).name),i,2),
  plot:figure('左列第一册，右列第二册。两处分别照录，不判正误',150,
    text(81,25,'Ⅰ 82',gold)+text(239,25,'Ⅱ 292',blue)+line(160,12,160,135,ink)+
    ['厥阴为三阴','厥阴一阴'].map((word,j)=>{
      const x=j?239:81
      return text(x,77,word,mint,18)+(mark?line(x+(j?0:9),96,x+(j?18:27),96,rose,3):'')
    }).join(''))+compare('保留选经',name,'分开核对','计数与局部分带'),
  caption:'两处原字并列，不把任一页改写成另一页。',
  bodyText:mark?'第一册写“三”，第二册写“一”。两处都列太阴、少阴、厥阴。另问图 34 时，两条厥阴经都排在中线。':'先看厥阴后的计数字，再回到局部看中线。正文用字与分带分开记录。',
  contrast:'标出差异仅为校读，没有判错、校订或新增配对。',bids:'A82.3 B292.2 A111.5 A111.8 A112.2',
  teachers:[original('R38',1)],links:[reading('从次序再问类比',44)],
  quiz:['页间字样不同时，图 34 局部要换列吗？',['换列','保留原列'],1,'两页的计数字和图示的中线分属两题。']}
}
export const sixYin=workshop(52,{at:4,side:0,show:0,mark:0},'PA82.3 PA111.3 PA111.4 PB291.8',
 modes.map((m,i)=>[m,[local,other,other,variants][i]]))
