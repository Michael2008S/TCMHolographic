import {row,figure,text,line,circle} from './timeAtlasStudyKit.js'
import {gold,mint,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {lists,subjects} from './timeAtlasStudyLists.js'
import {ask,practice,positions} from './timeAtlasSeminarPractice.js'

const titles=['五脏','六腑','奇恒','十二官']
const counts=['每处都算','同名算一次']
const places=['两边都无','只在甲','只在乙','甲乙都有']
const pairs=lists.flatMap((_,left)=>lists.flatMap((_,right)=>left===right?[]:[{left,right}]))
const pairIndex=({left,right})=>pairs.findIndex(x=>x.left===left&&x.right===right)
const number=n=>n+' 项'
function problem(s){
 const {left:a,right:b,subjectNo:i,unique:u}=s
 const name=subjects[i],x=lists[a],y=lists[b]
 const where=Number(x.includes(name))+2*Number(y.includes(name))
 const same=x.filter(t=>y.includes(t))
 const total=x.length+y.length,n=u?total-same.length:total
 const p=pairIndex(s)
 const seed=positions(p*subjects.length+i)[0],seed2=positions(p*2+u)[1]
 const statement=t=>titles[t]+(lists[t].includes(name)?'有':'未列')+name
 const link=name==='胆'?'胆可按不同的分类理由同时列在六腑和奇恒两处。':
   name==='精室'?'精室在补充讨论中另说。':name==='膻中'?'这里按十二官中的用名查。':'只认两列中写出的名称。'
 const whereWhy=statement(a)+'，'+statement(b)+'。'+link
 const options=[1,2,3,0].filter(j=>j!==where)
 const wrong=j=>[places[j],(j&1)!==(where&1)?'再到甲列核对'+name+'。':'再到乙列核对'+name+'。']
 const one=ask('「'+name+'」在哪一列',seed,[places[where],whereWhy],wrong(options[0]),wrong(options[where===3?2:1]))
 const explanation='两列各有'+x.length+'、'+y.length+'项，'+(same.length?'同名有'+same.length+'项。':'没有同名。')+
   (u?'从总数里减去重复的'+same.length+'项。':'本次不减重复项。')
 const alt=same.length?(u?total:total-same.length):n-1
 const other=u&&same.length?n-1:n+1
 const two=ask('两列合数 · '+counts[u],seed2,[number(n),explanation],
   [number(alt),same.length?'这个数字用的是另一种计法。':'两列没有同名，不必减去一项。'],
   [number(other),other<n?'没有更多同名项可减。':'名单之外的名称不另加。'])
 const basis=[['BRPFNUEF','PBRJ9ZWFJ'],['BR6ZST2A','PBRMYX7EV'],['BRPKKHB3','PBR73HB6M'],['BR3D3FVN','PBR3D3FVN']]
 const data=[basis[a],basis[b]]
 if(a===3||b===3)data.push(['BRWCRP96','PBR5U8KUD'],['AR45LKWY','PARMC6L44'])
 if(name==='精室')data.push(['BRMMPF4D','PBRB7DD9W'])
 const rows=[['R38',1,'旁读 · 先看比较对象']]
 if(name==='胆')rows.unshift(['R22',0,'旁读 · 胆的职分'])
 if(name==='三焦')rows.unshift(['Q26',1,'旁读 · 三焦的职分'])
 const first=lists[2].indexOf(name),office=lists[3].indexOf(name),organ=lists[0].indexOf(name)
 const cover=list=>list.includes(name)?list.indexOf(name):i%list.length
 const swap=[0,2,1,3][where]
 const quiz=ask('互换甲乙两列，「'+name+'」现在在哪里？',seed+seed2,[places[swap]],
   ...[1,2,3,0].filter(j=>j!==swap).slice(0,2).map(j=>[places[j]]))
 return {focus:titles[a]+'与'+titles[b]+' · '+name,subject:name,questions:[one,two],rows,
   basis:data.map(r=>r[0]),cards:data.map(r=>r[1]),
   controls:row('甲列','left',titles,a,4)+row('乙列 · 选到甲列会对调','right',titles,b,4)+
     row('找哪个名称','subjectNo',subjects,i,6)+row('合在一起怎么数','unique',counts,u,2),
   instruction:'每一列遮住了一个名字。先想这两种分类是否会列出「'+name+'」。再按指定的计法合数两列，问号也占一格。只数名字，不数官职的种数。',
   before:'两处缺口可能是不同的名字。改计法只重答第二步，改要找的名字只重答第一步。',
   diagram:done=>{
     let art='',yPos=0
     const labels=[]
     for(const [side,j]of [a,b].entries()){
       const head='甲乙'[side]+' · '+titles[j]
       // Align common names at the start of both rows on reveal.
       const list=subjects.filter(t=>lists[j].includes(t))
       if(done)list.sort((p,q)=>Number(same.includes(q))-Number(same.includes(p)))
       const shown=list.map((v,k)=>!done&&k===cover(list)?'？':v)
       labels.push(head+' '+shown.join('、'))
       art+=text(160,yPos+17,head,blue,14)
       for(const [l,t]of shown.entries()){
         const x=27+l%6*53,y=yPos+49+Math.floor(l/6)*40
         const color=t===name||t==='？'?gold:mint
         art+=(done&&same.includes(t)?circle(x,y,19,ink):'')+text(x,y,t,color,t.length>2?12:14)
       }
       yPos+=list.length>6?115:75
     }
     const value=(q,k)=>q.choices[done?q.correct:k]?.[0]||'待选'
     const result=value(one,s.first)+' · '+counts[u]+' · '+value(two,s.second)
     return figure(labels.join('。')+'。'+result,yPos+45,art+line(14,yPos,306,yPos,ink)+text(160,yPos+24,result,mint,14))
   },
   after:'两边同名的格子向前对齐并加圈，金色标当前名称。'+(a===3||b===3?'十二官中脾、胃共用仓廪之喻，本课按两个名字数。':'表中的数量只限于课堂分类。'),
   links:[first>=0||name==='精室'?reading('看奇恒与另论',17,{tab:1,item:Math.max(first,0),addendum:Number(name==='精室')}):null,
     office>=0&&reading('看十二官的本项',17,{tab:2,officer:office}),
     organ>=0&&reading('看本脏职分',13,{organ,part:0,role:0}),
     name==='三焦'&&reading('看六腑三焦',17,{tab:0,lens:1})],
   quiz:[quiz.label,quiz.choices.map(v=>v[0]),quiz.correct,'现在甲列是'+titles[b]+'，乙列是'+titles[a]+'。'+whereWhy]}
}

export const listsPractice=practice(145,{left:1,right:2,subjectNo:subjects.indexOf('胆'),unique:1},problem,(s,k,n)=>{
 if(k==='nextPair'){
   const z=((pairIndex(s)*subjects.length+s.subjectNo)*2+s.unique+41)%(pairs.length*subjects.length*2)
   Object.assign(s,pairs[Math.floor(z/(subjects.length*2))],{subjectNo:Math.floor(z/2)%subjects.length,unique:z%2});return
 }
 if(!['left','right','subjectNo','unique'].includes(k)||s[k]===n)return false
 if(k==='left'&&s.right===n)s.right=s.left
 if(k==='right'&&s.left===n)s.left=s.right
 s[k]=n
 if(k==='subjectNo')return 'first'
 if(k==='unique')return 'second'
},'对照练习')
