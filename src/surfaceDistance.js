// Edges of the indexed triangle mesh carry a display wave. Separate fragments
// start at their nearest vertex, with an offset from the shared reference.
// These are model-space lengths, not air / blood transport measurements.
export function surfaceDistance(position,triangles,origin){
 const n=position.length/3
 const offsets=new Uint32Array(n+1)
 for(const id of triangles)offsets[id+1]+=2
 for(let i=1;i<=n;i++)offsets[i]+=offsets[i-1]
 const cursor=offsets.slice(),adj=new Uint32Array(offsets[n])
 for(let i=0;i<triangles.length;i+=3){
   const a=triangles[i],b=triangles[i+1],c=triangles[i+2]
   adj[cursor[a]++]=b;adj[cursor[a]++]=c
   adj[cursor[b]++]=a;adj[cursor[b]++]=c
   adj[cursor[c]++]=a;adj[cursor[c]++]=b
 }
 const result=new Float64Array(n).fill(Infinity)
 const direct=new Float64Array(n)
 const seeds=new Uint32Array(n)
 for(let i=0;i<n;i++){
   direct[i]=Math.hypot(position[3*i]-origin[0],position[3*i+1]-origin[1],position[3*i+2]-origin[2])
   seeds[i]=i
 }
 seeds.sort((a,b)=>direct[a]-direct[b])
 // Dijkstra with a binary heap. Finite distances mark an already visited
 // component when the next candidate seed is considered.
 const queue=[]
 function push(id,d){
   let i=queue.length
   while(i>0){
     const parent=(i-1)>>1
     if(queue[parent].d<=d)break
     queue[i]=queue[parent]
     i=parent
   }
   queue[i]={id,d}
 }
 function pop(){
   const first=queue[0],end=queue.pop()
   if(queue.length){
     let i=0
     while(true){
       let child=i*2+1
       if(child>=queue.length)break
       if(child+1<queue.length&&queue[child+1].d<queue[child].d)child++
       if(end.d<=queue[child].d)break
       queue[i]=queue[child];i=child
     }
     queue[i]=end
   }
   return first
 }
 for(const start of seeds){
   if(result[start]!==Infinity)continue
   push(start,result[start]=direct[start])
   while(queue.length){
     const {id,d}=pop()
     if(result[id]!==d)continue
     for(let j=offsets[id];j<offsets[id+1];j++){
       const next=adj[j]
       if(result[next]<=d)continue
       const a=3*next,b=3*id
       const x=position[a]-position[b],y=position[a+1]-position[b+1],z=position[a+2]-position[b+2]
       const through=d+Math.sqrt(x*x+y*y+z*z)
       if(through<result[next])push(next,result[next]=through)
     }
   }
 }
 return Float32Array.from(result)
}
