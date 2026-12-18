// Browser-only fixture. No hardware capture or external recognizer.
export function simulatedMic(){
  const s=window.sessionTest={turn:0}
  window.WebSocket=class{
    constructor(){s.socket=this;this.readyState=1;queueMicrotask(()=>this.onopen())}
    addEventListener(){}
    send(value){if(value==='begin')s.turn++}
    close(){this.onclose()}
  }
  window.AudioContext=class{
    constructor(){this.audioWorklet={addModule:async()=>{}}}
    async resume(){}
    async close(){}
    createMediaStreamSource(){return {connect(){}}}
  }
  window.AudioWorkletNode=class{
    constructor(){s.node=this;this.port={}}
    connect(){}
    disconnect(){}
  }
  Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async()=>({
    getTracks:()=>[{stop(){s.stopped=true}}],getAudioTracks:()=>[{}]
  })}})
  window.fetch=async(path,options)=>{
    s.teach=(s.teach||0)+1
    if(path!=='/teach')throw Error(path)
    if(s.delay)await new Promise(resolve=>{s.release=resolve;s.signal=options.signal})
    return {ok:false}
  }
  s.feed=()=>{
    for(let i=0;i<140;i++)s.node.port.onmessage({data:new Float32Array(128).fill(i<32?.13:0)})
  }
  s.speak=(text,stale=false)=>{
    s.feed()
    if(stale)s.socket.onmessage({data:JSON.stringify({turn:s.turn-1,final:'桔梗'})})
    s.socket.onmessage({data:JSON.stringify({turn:s.turn,final:text})})
  }
}
