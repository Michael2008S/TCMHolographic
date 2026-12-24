// One silent VP8 track. Segment and cue offsets refer to the encoded byte
// lengths, never to wall time or the cost of preparing the next model.
const bytes=(n,size=1)=>Uint8Array.from({length:size},(_,i)=>Math.floor(n/256**(size-1-i))%256)
const string=s=>new TextEncoder().encode(s)
function element(id,...payload){
 const n=payload.reduce((sum,v)=>sum+(v.size??v.byteLength),0)
 const width=[1,2,3,4,5].find(i=>n<128**i-1)
 if(!width)throw Error('Video too large')
 return new Blob([bytes(id,Math.ceil(id.toString(16).length/2)),bytes(128**width+n,width),...payload])
}
const uint=(id,n)=>element(id,bytes(n,n<256?1:n<65536?2:4))
export function lessonWebm(width,height,rate,seconds,frames){
 if(frames.length!==seconds*rate||!frames[0]?.key)throw Error('Incomplete video')
 const header=element(0x1a45dfa3,uint(0x4286,1),uint(0x42f7,1),uint(0x42f2,4),uint(0x42f3,8),
   element(0x4282,string('webm')),uint(0x4287,2),uint(0x4285,2))
 const duration=new DataView(new ArrayBuffer(8))
 duration.setFloat64(0,seconds*1000)
 const app=string('Guanluo')
 const info=element(0x1549a966,uint(0x2ad7b1,1000000),element(0x4489,duration.buffer),element(0x4d80,app),element(0x5741,app))
 const tracks=element(0x1654ae6b,element(0xae,uint(0xd7,1),uint(0x73c5,1),uint(0x83,1),
   element(0x86,string('V_VP8')),uint(0x23e383,Math.round(1e9/rate)),element(0xe0,uint(0xb0,width),uint(0xba,height))))
 const clusters=[],cues=[]
 let offset=info.size+tracks.size,blocks=[],start=0
 function close(){
   if(!blocks.length)return
   cues.push(element(0xbb,uint(0xb3,start),element(0xb7,uint(0xf7,1),uint(0xf1,offset))))
   const cluster=element(0x1f43b675,uint(0xe7,start),...blocks)
   offset+=cluster.size;clusters.push(cluster);blocks=[]
 }
 for(const [i,frame] of frames.entries()){
   if(frame.timestamp!==Math.round(i*1e6/rate))throw Error('Unexpected video timestamp')
   const ms=Math.round(frame.timestamp/1000)
   if(frame.key){close();start=ms}
   blocks.push(element(0xa3,bytes(0x81),bytes(ms-start,2),bytes(frame.key?128:0),frame.data))
 }
 close()
 return new Blob([header,element(0x18538067,info,tracks,...clusters,element(0x1c53bb6b,...cues))],{type:'video/webm'})
}

export async function encodeLesson(card,signal,progress,seconds){
 if(!globalThis.VideoEncoder?.isConfigSupported||!globalThis.VideoFrame)return
 const {canvas}=card,{width,height}=canvas,rate=15
 const config={codec:'vp8',width,height,framerate:rate,bitrate:3000000,latencyMode:'quality'}
 const support=await VideoEncoder.isConfigSupported(config).catch(()=>null)
 if(!support?.supported)return
 const frames=[]
 let failure
 const encoder=new VideoEncoder({
   output(chunk){
     const data=new Uint8Array(chunk.byteLength)
     chunk.copyTo(data)
     frames.push({key:chunk.type==='key',timestamp:chunk.timestamp,data})
   },
   error(e){failure=e}
 })
 const close=()=>{if(encoder.state!=='closed')encoder.close()}
 const check=()=>{signal.throwIfAborted();if(failure)throw failure}
 signal.addEventListener('abort',close,{once:true})
 try{
   encoder.configure(config)
   const total=seconds*rate
   for(let i=0;i<total;i++){
     check()
     if(i%4===0)await new Promise(resolve=>setTimeout(resolve,0))
     const t=i/total
     const change=card.transition(t)
     if(change)await card.advance()
     check()
     card.paint(i===total-1?1:t)
     const timestamp=Math.round(i*1e6/rate)
     const frame=new VideoFrame(canvas,{timestamp,duration:Math.round((i+1)*1e6/rate)-timestamp})
     try{encoder.encode(frame,{keyFrame:change||i%rate===0})}finally{frame.close()}
     if(encoder.encodeQueueSize>8)await encoder.flush()
     progress((i+1)/total)
   }
   await encoder.flush()
   check()
   return lessonWebm(width,height,rate,seconds,frames)
 }finally{
   signal.removeEventListener('abort',close)
   close()
 }
}
