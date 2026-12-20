// The phase schedule is illustrative. Teaching references describe the
// order of events, not the amplitude, timing or anatomy of this deformation.
export const valveSource={type:'心动周期',label:'NCBI Bookshelf · 心动周期',url:'https://www.ncbi.nlm.nih.gov/books/NBK459327/'}
export const heartSource={type:'心脏资料',label:'NHLBI · 心脏如何搏动',url:'https://www.nhlbi.nih.gov/health/heart/heart-beats'}
export const valveNote='四组瓣膜按心动周期示意开合。转轴和幅度为教学设定，未模拟密闭、压力或血流。关闭心形开关可看原网格。'
// Flow directions in atlas coordinates. AV uses ventricle minus atrium
// surface centroids. Outflow uses the smallest-variance axis oriented up.
export const valveSpecs={
 '二尖瓣':{side:'inlet',path:'左心房 → 左心室',axis:[.527,-.590,.612],ids:['FJ2420','FJ2432']},
 '三尖瓣':{side:'inlet',path:'右心房 → 右心室',axis:[.885,-.115,.451],ids:['FJ2421','FJ2433','FJ2436']},
 '主动脉瓣':{side:'outlet',path:'左心室 → 主动脉',axis:[-.321,.935,.149],ids:['FJ2426','FJ2431','FJ2435']},
 '肺动脉瓣':{side:'outlet',path:'右心室 → 肺动脉干',axis:[.251,.967,.033],ids:['FJ2417','FJ2427','FJ2434']}
}
export function valveHint(name){
 const {path,side}=valveSpecs[name]
 return path+'。'+(side==='inlet'?'心室充盈时开启，射血时关闭。':'心室射血时开启，充盈时关闭。')+'开合为教学示意。'
}
const ease=(v,a,b)=>{
 const k=Math.min(1,Math.max(0,(v-a)/(b-a)))
 return k*k*(3-2*k)
}
export function valvePhase(t){
 if(t<0)return {label:'原形',inlet:null,outlet:null}
 const p=t%1
 const inlet=ease(p,.54,.62)*(1-ease(p,.93,1))
 const outlet=ease(p,.085,.17)*(1-ease(p,.368,.45))
 return {label:inlet?'充盈':outlet?'射血':'等容',inlet,outlet}
}
export const valveFrames=[['充盈',.58,'房室瓣开，动脉瓣关'],['射血',.225,'房室瓣关，动脉瓣开'],['等容',.385,'两组瓣膜均关']]
export function valveControls(plate){
 const buttons=valveFrames.map(([label,time,tip])=>'<button data-valve-time="'+time+'" title="'+tip+'">'+label+'</button>').join('')
 const valves=plate.pieces.map((p,i)=>p.group==='瓣膜'?'<button class="tissue" aria-pressed="'+(plate.focus===i)+'" data-valve="'+i+'">'+p.label+'</button>':'').join('')
 if(plate.solo>=0&&plate.pieces[plate.focus].group!=='瓣膜')return '<div class="phaseMenu"><h4>切换到瓣膜</h4><div class="tissues lobeViews">'+valves+'</div></div>'
 return '<div class="phaseMenu"><div class="sliceBox"><b>定格</b>'+buttons+'</div>'+
   '<p class="note" id="valveExplanation"></p><div class="tissues lobeViews">'+valves+'</div>'+
   '<p class="note">'+valveNote+' <a href="'+valveSource.url+'" target="_blank" rel="noreferrer">周期资料 ↗</a></p></div>'
}
export function explainPhase(phase){
 return valveFrames.find(([label])=>label===phase)?.[2]||'已关闭开合演示。'
}
