// Artifact names, Electron, voice and inference binaries must agree on the CPU.
export function desktopTarget(os,arch){
 if(!['darwin','win32'].includes(os)||!['arm64','x64'].includes(arch)){
   throw Error('不支持的桌面目标 '+os+' '+arch)
 }
 const mac=os==='darwin',suffix=mac?'mac':'win'
 return {
   platform:suffix,format:mac?'dir':'nsis',
   inference:'@node-llama-cpp/'+suffix+'-'+arch+(mac&&arch==='arm64'?'-metal':''),
   voice:'sherpa-onnx-'+(mac?'darwin':'win')+'-'+arch,
   artifact:'GuanLuo-${version}-'+suffix+'-'+arch+(mac?'.pkg':'-setup.exe')
 }
}
