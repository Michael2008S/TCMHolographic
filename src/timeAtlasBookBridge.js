import {names,body,figure,text,line,circle,row,compare} from './timeAtlasStudyKit.js'
import {across,reading,original,tabs,gold,mint} from './timeAtlasSeminarKit.js'
import {organs} from './relations.js'

const phase='木火土金水'
const explanations=[
 '本经以其所属取五行。选经后，左右侧和五输角色不改变经的归类。',
 '同一角色还要看阴经、阳经两种排列。换穴位角色时，上方本经归属不变。',
 '互藏改从脏的某一种功能取象。即使两处用了同一个字，也不能由穴的配行推出这个功能。'
]
function point(s,c,controls){
 const {channel,shu,side,layer,inner}=s
 const {element,points,sequence,id}=c.shuRows[channel],q=points[shu]
 const organ=organs.slice(0,5).findIndex(o=>o[3]===id)
 const peer=organs.slice(0,5).findIndex(o=>o[4]===id)
 const label=c.short[channel],has=organ!==-1
 const example=has?names[organ]+phase[organ]+'中之'+phase[inner]:'先选脏'
 const values=[label+' · '+element,q.role+'穴 · '+q.phase,example]
 const pins=values.map((v,i)=>[195,35+i*78,'layer',i,v,layer===i,188])
 controls+=row('选经','channel',c.short,channel,4)+row('五输角色','shu',points.map(p=>p.role),shu,5)+row('保留参照侧','side',['左侧','右侧'],side,2)
 if(layer===2&&has)controls+=row('另取一个功能来比较','inner',[...phase],inner,5)
 const boundary=has?'选脏中兼性时从本脏常配开始，再独立选择一个角度。':
   peer>=0?label+'属腑。可另选表里脏作比较，不能把它当作同一脏。':'此经没有同名的五脏格。请另选比较对象。'
 const target=has?organ:peer
 return {controls,title:q.code+' '+q.name+' · '+['按本经','按五输','换到脏象'][layer],subject:label,
   plot:figure('本经与五输共用同一穴，虚线处改变问题',227,
     line(48,35,48,113,mint,2)+line(48,113,48,191,gold,2,'stroke-dasharray="5 5"')+
     ['经属','穴配','换题'].map((t,i)=>circle(48,35+i*78,25,layer===i?gold:'#43776e')+text(48,35+i*78,t)).join(''),pins)+
     compare(label+' · '+element,sequence,q.name+' · '+q.phase,q.role+'穴 / '+(side?'右侧':'左侧')),
   scene:layer===2?(has?body(organ):null):c.markedPoint(q.code,side,q.role+'穴 · '+q.phase),
   caption:layer===2&&has?c.inside[organ][inner].replace('|',' · '):'实线换配属，虚线换问题。可随时回到原穴。',
   bodyText:explanations[layer],contrast:(q.alias?q.alias+' ':'')+boundary,
   refs:'AKADT2EC · 表 395、411　BK2RSGVM、BKZ9FZAV · 表 406、347　AKWF35UE、AKXXSRRT、AKQLZ2EW、AKGQVXY2、AK5ZP7UZ、AKGH9A8M · 另读五脏互藏',
   teachers:[original(q.code,shu),original('R40')],
   ...across([reading('查'+q.name+'五输表',19,{channel,shu,side,tab:1},'同一穴 · 五输角色'),
     target>=0&&reading((has?'转读':'另看表里脏')+names[target]+'的兼性',20,{organ:target,inner:has&&layer===2?inner:target},'换题 · 由穴转向脏的功能'),
     reading('固定例 · 肺金中之水',20,{},'另看固定例 · 这里以肺的行水取象')]),
   quiz:['穴配水可以直接推出脏中之水吗？',['可以','不能'],1,'五输看阴阳经与角色，互藏取某一脏的功能。']}
}
function mutual({organ:i,inner:j},c,controls){
 const [name,detail]=c.inside[i][j].split('|'),link=c.roleFor(i,j)
 return {controls:controls+row('固定一脏','organ',names,i,5)+row('选择兼性','inner',[...phase],j,5),
  title:names[i]+' · '+phase[i]+'中之'+phase[j],subject:names[i],scene:body(i),
  plot:figure('从脏到取象再回主职',176,line(40,78,280,78)+
   [names[i]+phase[i],phase[j]+'象',name].map((label,k)=>text(51+k*107,48,['本脏','角度','所取'][k],mint)+circle(51+k*107,78,6,gold)+text(51+k*107,116,label,gold,15)).join('')),
  caption:'先选脏，再换所取的一面。三点表示读图顺序。',bodyText:detail,
  contrast:link.exact?'回查会选中与这一格相应的主职。':'这一格涉及多种说法。回查时保留取象背景，另择一项相关主职。',
  teachers:[original('M'+(i+1)),original('R40')],refs:'AKWF35UE、AKXXSRRT、AKQLZ2EW、AKGQVXY2、AK5ZP7UZ、AKGH9A8M · 五脏互藏，编者对读第二册主职',
  ...across([reading(link.label,13,link.selection,'从兼性回到主职'),reading('回到五脏互藏图',20,{organ:i,inner:j})]),
  quiz:['金中之水问的是哪一层？',['脏的一面','穴的角色'],0,'这里以肺的行水取水象。']}
}
function pair({volume},c,controls){
 const wet=volume===1
 return {controls,
   title:wet?'Ⅱ 图 338 · 水液运行':'Ⅰ 图 338 · 桂枝汤',subject:'图 338',
   plot:figure('同一图号分册查证',196,line(160,53,79,139)+line(160,53,241,139)+text(160,33,'图 338',gold,22)+
     text(79,94,'第一册',mint)+text(241,94,'第二册',mint),
     [[79,144,'volume',0,'桂枝汤',!wet,126],[241,144,'volume',1,'水液运行',wet,126]]),
   caption:wet?'另查图后所补的心阳。':'同方还见于第二册图 405。',bodyText:wet?'第二册图 338 画水液的转输、布散和排出。图上肾至脾有线无字，课程中的“温助”来自解说。':'第一册用桂枝汤示意“应”。同方见第二册论风的图 405。卷册和图号一起才能指向确定的材料。',
   contrast:wet?'心阳是图后讨论。关掉正文，仍要保留图中无字的箭头。':'此处教师课补读卦爻的“应”。换到第二册相同图号会离开方剂问题。',
   teachers:wet?[original('R24'),original('water')]:[original('R05')],refs:wet?'BKL4QEDZ、BKK8DL26 · 图 338 与正文':'AKAQQU6Q · 图 338　BKPRW8J6 · 图 405',
   ...across(wet?[reading('图 338 · 肾至脾',15,{route:6,at:1},'同一图 · 读无字连线'),reading('看图后补充',15,{route:7,at:0},'从图转到正文')]:
      [reading('换例 · 方解读法',24,{tab:4},'方解方法 · 另选课堂例子')]),
   quiz:['只说“图 338”能确定主题吗？',['能','还缺册次'],1,'第一册讲方，第二册讲水液。']}
}
export const bridge={
 version:25,initial:{tab:0,channel:11,shu:4,side:1,layer:0,organ:3,inner:4,volume:0},
 change(s,k,n,c){
  s[k]=n
  if(k==='channel'||k==='layer'&&n===2||k==='tab'&&n===0){
    const organ=organs.findIndex(o=>o[3]===c.shuRows[s.channel].id)
    s.inner=organ>=0&&organ<5?organ:0
  }
 },
 render(s,c){return [point,mutual,pair][s.tab](s,c,tabs(['穴与经','脏与职','图 338'],s.tab))}
}
