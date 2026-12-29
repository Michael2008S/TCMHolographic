import {body,row,figure,names,text,line,circle} from './timeAtlasStudyKit.js'
import {factFor} from './timeAtlasBookConditions.js'
import {gold,blue,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {arrow,tag} from './timeAtlasSeminarInquiry.js'
import {ask,practice,positions} from './timeAtlasSeminarPractice.js'

const phases='木火土金水'
// Each card asks about one feature. The last card of an organ is a single
// collective description. Never split it into four invented mechanisms.
const examples=[
 ['调畅气机，取向上伸展的一面','取刚劲而容易发动的一面','从升起与中焦运转的配合看生化','说疏泄时，单看向下收的趋势','这一次把血与魂都放到藏的角度读'],
 ['只看血在脉中通行无碍的状态','注意搏动的活力和血的颜色','关注思虑和化生，暂放下搏动','清静内守，这里侧重收敛','也讲清静，此处还把血按阴的一面来读'],
 ['只取清者向上的趋势','运转依赖温暖，借暖来读','看承载和转化食物的本职','谈统血时单取收摄这一面','把血看作液体，又取意有所藏'],
 ['宣发时只问向上这一面','宣发时只问向外散开的一面','从治节想到四季转换中的承载','肃降时着重向下收敛','从通调水道看它与津液的关系'],
 ['生长之中，只看萌发的一面','在封藏中另取内含的阳意','同谈生长，这次只看化生','谈纳气时着重向内收摄','合看精与志，重点都在封藏']
]
const received=[
 [null,'一处推动血行，本脏还要贮调这份血。','中焦的运转，有助于本脏向上舒展。','与本脏上升相配，另一端负责肃降。','用封藏之脏的滋养来解释本脏。'],
 ['另一方以藏血支持本脏。',null,'运化一方所生的血，给本脏以充养。','另一方以气为助，协助本脏行血。','借水向上交会，说明本脏得到的支持。'],
 ['另一方调畅气机，帮助本脏运化。','用上方君火的温暖说明本脏得助。',null,'由治节和行水来讲本脏得到的润泽。','从先天一方的阳气，解释本脏得暖。'],
 ['以疏泄一方的上升配合本脏下降。','另一方主血脉，从充养百脉合读。','从运化一方生养本脏的角度来讲。',null,'由先天所藏讲两脏阴液的相互资助。'],
 ['另一方藏血，和本脏所藏的精并读。','从上方君火下行温暖来讲交会。','用后天运化解释先天得到补养。','从司呼吸一方来读两脏阴液的相互资助。',null]
]
const collective=['用本脏发起生机来概括它对其余各脏的影响。','用统领全局的比喻总说本脏的作用。','从化生出的气血谈诸脏如何得到充养。','从主气与治节看本脏对诸脏的协调。','从本脏的气、阴、阳总说诸脏所依。']
const cards=[
 ['PARDTK4T3','PARDTK4T3','PARQVQ4BB','PARQVQ4BB','PARRWG97R'],
 ['PAREXNEHA','PARZ3FHW5','PAREXNEHA','PARZ3FHW5','PARTMKNGK'],
 ['PAR5MH7YJ','PARVM4A6S','PARVM4A6S','PAR5MH7YJ','PARBTQWAY'],
 ['PARJRFM2H','PARJRFM2H','PARBMETYY','PARBMETYY','PAREAF4MH'],
 ['PARGUUH4X','PARCLXX8T','PARGUUH4X','PARCLXX8T','PARV6FE3R']
]
const form=['本行','兼性','受另一脏影响','合说其余四脏']
const reasons=['这项说本脏通常所配的行。','在本脏内再取一个侧面，不增加脏间连线。','题目以本脏为着眼点，另读谁在支持它。','只看到对另外四脏的总述，不能逐对拆出细节。']
const cueIndex=(a,b)=>5+b-Number(b>a)
function problem({organ:a,clue:k,first,second},c){
 const other=names.map((_,i)=>i).filter(i=>i!==a)
 const all=k===9,incoming=k>=5&&!all,b=k<5?k:other[k-5]??other[0]
 const home=k===a,one=names[a],two=names[b]
 const type=all?3:incoming?2:home?0:1
 const clue=all?collective[a]:incoming?received[a][b]:examples[a][b]
 const [seedA,seedB]=positions(a*10+k)
 const subject=i=>[phases[i],'在这组归类中，对应「'+c.inside[a][i].split('|')[0]+'」。'+examples[a][i]+'。']
 const actor=i=>[names[i],'在这组对读里，'+received[a][i]]
 const pair=['其余四脏','这里四方合讲，没有指出某一对的具体细节。']
 const firstQ=all?ask('这次讲到谁',seedA,pair,[two,'这里只选了其中一脏。'],['仅本脏','说明里还有接受影响的诸脏。']):
   incoming?ask('哪一脏提供支持',seedA,actor(b),actor(other[(k-4)%4]),actor(other[(k-3)%4])):
   ask('这一面借哪一行读',seedA,subject(b),subject((b+2)%5),subject((b+4)%5))
 const category=i=>[form[i],reasons[i]]
 const secondQ=ask('关系怎样画',seedB,category(type),category(incoming?3:all?2:1-type),category(type<2?2:1))
 const f=home?null:factFor(c,a,b,all?2:incoming?1:0)
 const lineId=home?'mutual':k<5?f.item.id+'x'+(f.index+1):f.item.id
 const proper=home?'本行 · '+phases[a]:all?'总述':incoming?two+' → '+one:phases[a]+'中之'+phases[b]
 const rowId=home?a:f.index
 const label=firstQ.choices[first]?.[0]||'？'
 const follow=all?{organ:a,clue:a}:incoming?{organ:b,clue:cueIndex(b,a)}:home?{organ:a,clue:9}:{organ:a,clue:cueIndex(a,b)}
 return {focus:one+' · 线索 '+(k+1),subject:one,questions:[firstQ,secondQ],
   controls:row('固定一脏','organ',names,a,5)+row('每张卡只问一个角度','clue',Array.from({length:10},(_,i)=>'卡 '+(i+1)),k,5),
   instruction:'读一读「'+clue+'」。这是在分辨本脏的特性，还是在讲脏与脏的联系？',
   before:'先选两处。图上暂记你的设想，核对后显示可保留的关系。',
   diagram:done=>{
     const right=done?firstQ.choices[firstQ.correct][0]:label
     const name=done?form[type]:secondQ.choices[second]?.[0]||'先选关系'
     const mode=done?type:form.indexOf(name)
     const color=done?mint:blue
     let shape=tag(60,55,one,gold,84,18)+tag(260,55,right,color,96,15)
     if(mode===2)shape+=arrow(205,55,109,55,color)
     else if(mode===3)shape+=arrow(109,55,205,55,color)
     else if(mode>=0){
       shape+=circle(155,55,22,gold,'none')
       if(mode)shape+=circle(155,55,11,color,'none')
       shape+=text(155,90,mode?'再分一层':'主配',color,12)
     }
     else shape+=line(106,55,206,55,ink,1.6,'stroke-dasharray="4 4"')
     return '<div class="studyPair"><div><b>本题线索</b>'+clue+'</div><div><b>'+(done?'核对后':'我的选择')+'</b>'+name+'</div></div>'+
       figure('从'+one+'读'+name+'，对照'+right,101,shape+text(160,12,done?proper:'待核',color,13))
   },
   scene:incoming?body(a,b):body(a),
   after:proper+'。按这一种再分类读。'+(incoming?'箭头只标这次站在哪一边说。换到另一脏，要重新找根据。':reasons[type]),
   rows:[[lineId,rowId,'核对 · '+proper],['R40',k<5?1:2,'另读 · 分类的限度']],
   cards:home?['PARFHMKDF']:all||incoming?[cards[a][4]]:[cards[a][other.indexOf(b)]],
   links:[reading(all?'回看本脏合述':'回看同一格',33,{tab:k<5?0:1,organ:a,inner:b,lens:all?2:incoming?1:0}),
     reading(incoming?'交换立足点':all?'回到本行':home?'换看合述':'改读两脏之间',134,follow)],
   quiz:incoming?['把着眼点换到'+two+'，这段话能直接反向使用吗？',['可以原样掉转','重查相反方向'],1,'交换受者后要在另一脏的讲解里另查根据。']:
     all?['这一句能单独说明'+one+'对'+two+'的具体机制吗？',['缺个别根据','能逐项照推'],0,'总说涉及四脏，并未分别给出作用机制。']:
     ['把'+one+'的这一面归在'+phases[b]+'，它通常所配的行还是什么？',[phases[a],phases[(a+1)%5],phases[(a+3)%5]],0,'主配仍为'+phases[a]+'。再分类的角度与主配分别读取。']}
}

export const mutualPractice=practice(134,{organ:3,clue:4},problem,(s,k,n)=>{
 if(k==='nextPair'){s.clue=(s.clue+1)%10;if(!s.clue)s.organ=(s.organ+1)%5;return}
 if(!['organ','clue'].includes(k)||s[k]===n)return false
 s[k]=n
})
