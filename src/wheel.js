// Dimensionless input and resistance. At nominal drive a revolution takes 4 s.
// Each wheel has twelve paddles. Record entry time rather than freezing spray
// in mid-air when the drive stops.
export function mechanism(){
 const state={drive:1,flow:1,shaft:0,river:0,stars:0,speed:1,wake:1,soil:1,
   mist:0,day:1,breath:0,pulse:0,lift:0,fire:0};
 const stations=[];
 function register(offset){
   const hits=Array.from({length:6},()=>({age:10,force:0}));
   stations.push({offset,hits});
   return hits
 }
 function sample(t){
   Object.assign(state,{shaft:t,river:t,speed:1,wake:1,flow:1,drive:1,soil:1});
   for(const {offset,hits} of stations){
     const last=Math.floor(t*3+offset);
     for(let i=0;i<6;i++){
       const n=last-i;Object.assign(hits[(n%6+6)%6],{age:t-(n-offset)/3,force:1})
     }
   }
   update(t)
 }
 function advance(t,dt){
   const old=state.shaft;
   const drag=.65+.35*state.flow;
   const limit=state.drive/drag,delta=state.speed-limit,rate=drag*1.65;
   const decay=Math.exp(-rate*dt);
   state.speed=limit+delta*decay;
   state.shaft+=limit*dt+delta*(1-decay)/rate;
   if(state.speed<.005&&!state.drive)state.speed=0;
   state.river+=dt*state.flow;
   state.wake+=(state.speed-state.wake)*(1-Math.exp(-1.7*dt));
   state.soil+=(state.flow-state.soil)*(1-Math.exp(-dt*.54));
   for(const {offset,hits} of stations){
     for(const h of hits)h.age+=dt;
     const from=old*3+offset,to=state.shaft*3+offset;
     for(let n=Math.floor(from)+1;n<=Math.floor(to);n++){
       Object.assign(hits[(n%6+6)%6],{force:state.speed,age:dt*(to-n)/(to-from)})
     }
   }
   update(t)
 }
 function update(t){
   const a=Math.PI*t/8;
   state.day=.5+.5*Math.cos(a);
   state.breath=.5+.5*Math.sin(4*a);
   state.pulse=Math.pow(.5+.5*Math.sin(16*a),4);
   state.lift=state.shaft/16;
   state.fire=Math.pow(.5+.5*Math.cos(2*Math.PI*19*(state.lift-.302)),5)*Math.min(1,state.wake);
   state.mist=a;
   state.stars=.128*Math.sin(a)
 }
 function snapshot(){
   const {drive,flow,shaft,river,speed,wake,soil}=state
   return {drive,flow,shaft,river,speed,wake,soil,
     hits:stations.map(s=>s.hits.map(({age,force})=>[Math.max(0,age),force]))}
 }
 function restore({hits,...settings}){
   Object.assign(state,settings)
   stations.forEach((s,i)=>s.hits.forEach((h,j)=>{
     const [age,force]=hits[i][j]
     Object.assign(h,{age,force})
   }))
 }
 return {state,advance,sample,register,snapshot,restore}
}
