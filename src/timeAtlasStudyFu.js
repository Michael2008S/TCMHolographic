import {hours} from './timeAtlasCycles.js'
import {names,partner,body,row,group,linked,figure,line,text,circle,path,compare} from './timeAtlasStudyKit.js'
const regions=[
 ['上焦如雾','宣散','膈以上，举心肺并及头面。借雾露的布散讲精微津液向外充养。',body(1,3)],
 ['中焦如沤','腐熟','膈下脐上，举脾胃与肝胆。借浸泡、泡沫浮动讲水谷腐熟、生化与转输。',{lights:[...body(2).lights,partner(2)]}],
 ['下焦如渎','排泄','脐以下，举二肠、肾与膀胱。“渎”取沟渠之意，从排出糟粕与水液来读。',{lights:[...body(4).lights,partner(4)]}]
]
export const special=[
 ['脑','髓海','从精生髓、髓聚于脑来读髓海，作者还借督脉与脑的联系另作解释。',{lights:[['brain','#d3b4f4','脑']]}],
 ['髓','藏于骨','书中从肾精、生髓、充骨到髓海来串读。骨髓、脊髓与脑髓在这里属传统分类，三者不能视作同一现代组织。',null],
 ['骨','内藏髓','在五脏联属中，骨可与肾相连。换到奇恒一类，则从中空藏髓的角度读。',{lights:[['legs','#e4cf97','下肢骨举例']]}],
 ['脉','中行血','脉作为血所行的通道，可从容纳血的角度列在此处。经脉的循行图是另一个问题。',null],
 ['胆','贮精汁','看形与表里，胆与肝相配，列入六腑。换看贮藏精汁的特点，又可归入奇恒之腑。',{lights:[...body(0).lights,partner(0)]}],
 ['女子胞','藏与育','书中由肾精、天癸及冲任讲月事与孕育。属于传统生命阶段的叙述，不能据此预测生育能力。',null]
]
export const officers=[
 ['心','君主','神明'],['肺','相傅','治节'],['肝','将军','谋虑'],['胆','中正','决断'],['膻中','臣使','喜乐'],
 ['脾','仓廪','五味'],['胃','仓廪','五味'],['小肠','受盛','化物'],['大肠','传道','变化'],['肾','作强','伎巧'],['三焦','决渎','水道'],['膀胱','州都','津液']
]
export const fu=['胆','小肠','胃','大肠','膀胱','三焦']
const triad=['经名','六腑','气化','部位','辨证']
const checks=[
 ['哪种读法能对应一条已绘体表经线？',['手少阳三焦经','六腑中的三焦','三焦辨证'],0,'同名的气化、脏腑与辨证概念没有独立的经线模型。'],
 ['哪一项在六腑和奇恒之腑两栏同时出现？',['脉','胆','脑'],1,'形与配对、所藏的内容，是不同的分类依据。'],
 ['图中谁和脾共用仓廪之喻？',['胃','小肠'],0,'脾胃在原文合说。图中分列以便数清十二官。']
]
function triple({lens,region}){
 const labels=['手少阳三焦经','六腑之一','气化通路',regions[region][0],'肝的两种归类']
 const subjects=['三焦经','三焦','气化',labels[3].slice(0,2),'肝']
 const scenes=[{lights:[],routes:[hours.findIndex(h=>h.id==='TE')],legend:'金线 · 只画手少阳经体表参照'},null,null,regions[region][3],body(0)]
 const readings=[
  '三焦出现在经名中。手少阳三焦经和手厥阴心包经相表里。点“六腑”后观察为什么经线消失。',
  '与胆、胃、大小肠和膀胱并列，三焦用决渎之官讲通利水道。历代对有形、无形及具体形态有不同解释。',
  '作者借三焦讲元气布达、诸气升降与水液输布。这种通路是功能叙述，不能在模型上圈成一根管子。',
  regions[region][2],
  '书中按部位把肝胆列在中焦。换到温病学的三焦辨证，因肝肾关系，肝系病证又归入下焦讨论。改变的是分类角度，肝脏没有移动。'
 ]
 const c=['#93ded2','#ffcf87','#a4caff']
 const options=lens<3?'':row('同一名称，换一个语境','lens',triad,lens,5)
 const plot=lens===3?figure('雾、沤、渎比拟不同分工',264,
  regions.map((r,i)=>{
   const col=c[i],y=45+i*87
   const image=i===0?[0,1,2].map(k=>path(`M24 ${y-13+k*13}q18 -10 35 0t35 0`,col)).join(''):
    i===1?[[42,6,9],[64,-7,12],[82,10,6],[34,-13,4]].map(([x,b,r])=>circle(x,y+b,r,col)).join(''):
    [-1,0,1].map(n=>path(`M${60+20*n} ${y-22}q-12 11 0 21t0 22l-5 -7m5 7l5 -7`,col)).join('')
   return image+text(271,y,r[1],col,16)+(i<2?line(16,y+43,304,y+43,'#2d5757'):'')
  }).join(''),regions.map(([name],i)=>[163,45+i*87,'region',i,name,region===i,113,c[i]])):
  lens===4?compare('按部位','肝胆 · 中焦','温病辨证','肝系病证 · 下焦'):
  figure('三焦的几种读法',208,triad.map((t,i)=>line(160,105,[55,160,265,93,227][i],i<3?39:172,i===lens?'#efc582':'#507b75')).join('')+circle(160,105,35,'#8bc5c8')+text(160,105,'三焦','#b8ede2',17),
    triad.map((t,i)=>[[55,160,265,93,227][i],i<3?39:172,'lens',i,t,lens===i,88]))
 return {controls:options,title:labels[lens],subject:subjects[lens],scene:scenes[lens],plot,caption:lens===3?'点三种比喻。位置只列代表性脏腑。':'经名、脏腑、通路与分区分别阅读。',
  bodyText:readings[lens],contrast:'“上、中、下”按位置分说，气化又可合说。读“肝属哪一焦”前，先问采用哪一种分法。',
  related:group('回看水液',linked(0,'三焦在图 338 的位置')),links:[{version:15,selection:{route:0,at:5}}],refs:'BKBZRM24、BK4ZUC2Q、BK4KLZGQ、BK33BEFK、BKHED6WC、BK433RSU、BKXUF9V5、BKEXA92H、BKKQLQUA、BKCHHANX、BKM8PQVP、BKGE7NYJ · 图 313、347，参读《灵枢·经脉》'}
}
function classes({item,addendum}){
 const [name,why,desc,scene]=special[item]
 const controls=row('六项与另论分开读','addendum',['奇恒六项','精室另论'],addendum,2)
 if(addendum)return {controls,title:'精室 · 作者另论',plot:compare('传统六项',special.map(x=>x[0]).join('、'),'作者申说','由女子胞引出精室'),
  bodyText:'作者将精室与女子胞相参，从肾藏精和肝疏泄讨论藏泄。文中还列举了不同的形体解释。',
  contrast:'在传统六项之外单列讨论。不将精室列为原有分类中的第七项。',caption:'两种口径各自留存。',refs:'BKGE7NYJ、BKL98Z48、BKGKKW9D、BKKD845X、BKNG38JV、BKJS94RX'}
 const caption='按形与功能换读。胆在两组中同时出现。'
 const plot=compare('五脏 · 藏精气',names.join('、'),'六腑 · 传化',fu.join('、'))+
  figure('奇恒六项，胆另见六腑',246,special.map((r,i)=>{
    const x=58+102*(i%3),y=i<3?41:201
    return line(x,y,160,121,item===i?'#edc483':'#356b65')
  }).join('')+`<rect x="85" y="98" width="150" height="48" rx="12" fill="#113130" stroke="#80dbbe"/>`+
  text(160,122,name+' · '+why,'#f2ce8c',16),special.map(([n],i)=>[58+102*(i%3),i<3?41:201,'item',i,n,i===item,88]))
 return {controls,title:name+' · '+why,subject:name,scene,plot,caption,bodyText:desc,contrast:'书中从形态与贮藏两个角度讲“奇恒”。形似腑，功能又有近于脏的一面。',refs:'BKBZRM24、BKQ3LYEF、BK2MXSPG、BKXAKD7B、BKM824RT、BKYNN3NF、BKNMM7ER、BKN8K89W、BKU6JALW、BK5J7FLU、BKC55LFF、BKMP68U2、BKC3BRHG、BKSFY7HB、BKQDNU4P、BKSNSVNV、BKHQ8EFF、BKYH3RT6、BK8DNX4B、BKGE7NYJ、BKERKCSG、BK3G6FQ5、BKMESNT7、BK3VJWDV、BKL98Z48'}
}
function offices({officer}){
 const [key,official,task]=officers[officer]
 return {title:key+' · '+official+'之官',controls:row('选择一位，读其职分','officer',officers.map(x=>x[0]),officer,4),
   plot:figure('借政官取象',194,circle(160,89,75,'#bd945a')+circle(160,89,66,'#795d39')+
    text(160,65,official,'#f3d597',28)+text(160,102,'之官','#c7e5db',14)+text(160,133,task,'#96dbd0',17)),
   caption:'脾、胃同列仓廪，保留原词膻中。',bodyText:'把'+key+'放在'+official+'的角色上读，联系的关键词是“'+task+'”。借官职与分工类比脏腑如何配合。',
   contrast:'同一名称还可能见于穴名或形体。这里按官象理解，尤其留心膻中与三焦。',refs:'BKL8WCJR、BK4ZUC2Q · 图 347，参读《素问·灵兰秘典论》'}
}
function render(s){
 const view=[triple,classes,offices][s.tab](s)
 return {...view,controls:row('选一组分类','tab',['三焦','奇恒之腑','十二官'],s.tab,3)+view.controls,quiz:checks[s.tab]}
}
const words={'三焦':{},'三焦经与三焦':{lens:0},'六腑三焦':{lens:1},'三焦气化':{lens:2},'部位三焦':{lens:3},'三焦辨证':{lens:4},'肝属哪一焦':{lens:4},
 '奇恒之腑':{tab:1},'胆为什么是奇恒之腑':{tab:1},'精室':{tab:1,addendum:1},'女子胞':{tab:1,item:5},'十二官':{tab:2},'决渎之官':{tab:2,officer:10}}
regions.forEach(([key],region)=>words[key]={lens:3,region})
export const fuLesson={version:17,name:'三焦与奇恒之腑',initial:{tab:0,lens:3,region:0,item:4,addendum:0,officer:10},words,render}
