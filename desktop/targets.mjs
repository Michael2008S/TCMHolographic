// Artifact names, Electron, voice and inference binaries must agree on the CPU.
export function desktopTarget(os,arch){
 if(!['darwin','win32','linux'].includes(os)||!['arm64','x64'].includes(arch)||(os==='darwin'&&arch!=='arm64')){
   throw Error('不支持的桌面目标 '+os+' '+arch)
 }
 const mac=os==='darwin',win=os==='win32',suffix=mac?'mac':win?'win':'linux'
 return {
   platform:suffix,format:mac?'dir':win?'nsis':'deb',
   inference:'@node-llama-cpp/'+suffix+'-'+arch+(mac?'-metal':''),
   voice:'sherpa-onnx-'+(win?'win':os)+'-'+arch,
   artifact:'GuanLuo-${version}-'+suffix+'-'+arch+(mac?'.pkg':win?'-setup.exe':'.deb')
 }
}
