import {row,figure,text,line,circle} from './timeAtlasStudyKit.js'
import {blue,gold,ink,mint,reading} from './timeAtlasSeminarKit.js'
import {ask,practice,positions} from './timeAtlasSeminarPractice.js'

const layers=['正经','经别','别络','经筋','皮部']
const series=j=>j===1||j===3
const captions=['看属与络','看表里相合','找本经络穴','看筋肉结聚','找手足同名']
const tab=[0,2,3,4,5],evidence=[2,4,3,5,6]
const deck=layers.flatMap((_,layer)=>Array.from({length:series(layer)?4:1},(_,section)=>({layer,section})))

function problem(s,c){
 const {channel:i,layer:j,section:k,atlas,side}=s
 const net=c.network,name=c.short[i],mate=i^1,twin=net.surfacePair(i)
 const part=n=>c.short[n].slice(0,-1)
 const point=n=>c.markedPoint(net.collaterals[n],side,'络穴')
 const steps=j===1?net.divergences[i]:net.sinews[i]
 const entry=deck.findIndex(e=>e.layer===j&&e.section===k)
 const a=positions(i*deck.length+entry)[0],b=positions(i*10+j*2+atlas)[1]
 const which=n=>[steps[n],'它在本课第'+(n+1)+'格。']
 const selected=point(i)
 const candidate=n=>[point(n).mark.name,'这是'+c.short[n]+'的络穴。']
 const detail=j===1?'第'+'一二三四五六'[net.unions[i]]+'合 · '+name+'与'+c.short[mate]:'看结聚 · 不推断流注'
 const one=series(j)?ask('第'+(k+1)+'格缺哪一个提示',a,
   [steps[k],'在本课排第'+(k+1)+'。'+detail+'。'],which((k+1)%4),which((k+3)%4)):
   j===0?ask('属与络 · 本经所“络”的一方',a,
    [part(mate),'与'+part(i)+'相表里。本经属'+part(i)+'，络'+part(mate)+'。'],
    [part(i),'这是本经所“属”的一方。'],[part(twin),'手足的同名关系要另外查。']):
   j===2?ask('本经别络 · 选哪一个络穴',a,
    [selected.mark.name,'查作'+selected.mark.id+'。从本经别出，联系'+c.short[mate]+'。'],candidate(mate),candidate(twin)):
   ask('换到另一肢 · 同名皮部按哪经查',a,
    [c.short[twin],'的经名也含'+net.main[i].slice(1,3)+'。手足分读，另一处提示为'+net.skinHint[twin]+'。'],
    [c.short[mate],'这里用的是表里关系。'],[c.short[twin^1],'虽换了手足，但三阴三阳的名称也变了。'])
 const mark=atlas?(j===0?1:j===2?2:0):0
 const types=['只读文字','本经表线','单个络穴']
 const why=!atlas?'本题已撤去图谱，名称仍可核对。':[
   '正经的体表线可作方向参照，内部联系不画线。','经别的选段和相合关系都没有给出深度。','只标本经的络穴，别出的路径没有坐标。',
   '经筋用部位词读，不能拿正经的线去定附着位置。','皮部的方位说明不能围出精确边缘。'][j]
 const two=ask('本题最多能在人体上标到哪里',b,[types[mark],why],...[0,1,2].filter(n=>n!==mark)
   .map(n=>[types[n],['本题另有可用的图谱参照。','只有正经一栏在给出图谱时才展示这条线。','需要读别络，还要有相应的图谱点。'][n]]))
 const scene=mark===1?{lights:[],routes:[i],legend:'只看本经体表 · 内行未标'}:
   mark===2?{...selected,excerpt:'point',legend:'只标络穴 · 不补连线'}:undefined
 const quiz=ask('从'+name+'改查'+(j===4?'表里经':'手足同名经')+'，应去哪一经？',a+b,
   [c.short[j===4?mate:twin]],[c.short[j===4?twin:mate]],[c.short[twin^1]])
 const pair=[3,2,1,4,-1,0][Math.floor(i/2)]
 const rows=[['R38',1,'旁读 · 比较结构的条件']]
 if(pair>=0&&(j===0||j===1||j===2))rows.unshift(['pair',pair,'对照 · 脏腑表里'])
 const basis=j===1?['BR3LUSRN']:j===0?['BRNN7S2K']:j===2?['BR6UFUV7']:['BRAYA48H']
 return {focus:name+' · '+layers[j],subject:name,questions:[one,two],scene,rows,basis,
   cards:[j===1?'PBRM4W59G':j===0?'PBRNN7S2K':'PBR6UFUV7','PARK3GMWC'],
   controls:row('保留层次换经','channel',c.short,i,4)+row('允许的资料','atlas',['只给文字','加图谱'],atlas,2)+
     (j===2&&atlas?row('络穴参照侧','side',net.sideLabels,side,2):''),
   instruction:'从上排换层，先补所选层的一个空位。再检查当前给的材料，对这一层能不能在人体上标点或显示体表线。',
   before:series(j)?'点格号可换缺口。四格只是文字顺序，不能当空间路径。':'先看当前关系。题中只列十二正经及各自的分支与分布。',
   diagram:done=>{
     const pins=layers.map((t,n)=>[32+64*n,23,'layer',n,t,j===n,56,gold])
     const val=(q,x)=>q.choices[done?q.correct:x]?.[0]||'？'
     const word=val(one,s.first),limit=val(two,s.second)
     let art=text(160,61,net.main[i]+' · '+captions[j],mint,15)
     const notes=[]
     if(series(j)){
       for(let l=0;l<4;l++){
         const x=82+l%2*156,y=96+Math.floor(l/2)*70,v=l===k?word:steps[l]
         pins.push([x,y,'section',l,'第'+(l+1)+'格',l===k,108,gold])
         art+=text(x,y+31,v,l===k?gold:blue,14)
         notes.push('第'+(l+1)+'格'+v)
       }
     }else{
       const lhs=j===0?'属'+part(i):j===2?name:net.main[i].slice(0,3)
       const rel=j===0?'络':j===2?'络穴':'同名'
       art+=line(61,120,259,120,ink)+circle(61,120,36,ink)+circle(160,120,26,ink)+circle(259,120,36,gold)+
        text(61,120,lhs,mint,15)+text(160,120,rel,blue,14)+text(259,120,word,gold,15)
       notes.push(lhs+rel+word)
       const note=j===4?net.skinHint[i]:j===0?'问的是联系，不要求画支线':'限本经的一络 · 另三络单列'
       art+=text(160,184,note,blue,13)
       notes.push(note)
     }
     const info=(atlas?'有图谱':'无图谱')+' · '+(done?'可保留':'我选')+' · '+limit
     return figure(net.main[i]+layers[j]+'。'+notes.join('，')+'。'+info,247,art+line(26,213,294,213,ink)+text(160,230,info,mint,14),pins)
   },
   after:why+'分类从研读卡核对，具体的配对、部位和点名沿用经络全景。'+(j===2&&i===3?'大包属另列的脾之大络。':''),
   links:[reading('回到经络全景',18,{tab:tab[j],channel:i,luo:i,fine:0,segment:k,side}),
     reading('查同经这一层',36,{tab:2,layer:evidence[j],channel:i,section:k,side}),
     j>0&&reading('到换层题增减资料',121,{tab:1,layer:j-1,channel:i,side,extra:0,loc:atlas,listed:1})],
   quiz:[quiz.label,quiz.choices.map(o=>o[0]),quiz.correct,'按表里查'+c.short[mate]+'，按手足同名查'+c.short[twin]+'。这两种联系不能混用。']}
}

export const layerPractice=practice(143,{channel:0,layer:2,section:0,side:0,atlas:1},problem,(s,k,n)=>{
 if(k==='side'){s.side=n;return false}
 if(k==='nextPair'){
   const at=deck.findIndex(e=>e.layer===s.layer&&e.section===s.section)
   const ix=(2*(s.channel*deck.length+at)+s.atlas+29)%(24*deck.length)
   s.atlas=ix%2;s.channel=Math.floor(ix/(2*deck.length));Object.assign(s,deck[Math.floor(ix/2)%deck.length]);return
 }
 if(!['channel','layer','section','atlas'].includes(k)||s[k]===n)return false
 s[k]=n
 if(k==='layer')s.section=0
 if(k==='atlas')return 'second'
 if(k==='section')return 'first'
},'条件练习')
