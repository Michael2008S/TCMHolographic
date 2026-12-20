const {updates}=require('./updates.cjs')
const {preview,saveReport}=require('./diagnostics.cjs')
function maintenance({app,dialog,Menu,shell},meta,state){
 let updater
 let exporting=false
 async function diagnostics(){
   if(exporting)return
   exporting=true
   try{await saveReport(dialog,await preview(app,meta,state()))}
   catch{dialog.showErrorBox('观络','暂时无法预览诊断信息。')}
   finally{exporting=false}
 }
 function install(){
   updater=updates({app,dialog,shell},meta.version)
   const help=[
     ...updater.items,{type:'separator'},
     {id:'guanluo-diagnostics',label:'预览并导出诊断…',click:diagnostics}
   ]
   const template=[
     ...(process.platform==='darwin'?[{role:'appMenu'}]:[{role:'fileMenu'}]),
     {role:'editMenu'},{role:'windowMenu'},{role:'help',label:'帮助',submenu:help}
   ]
   Menu.setApplicationMenu(Menu.buildFromTemplate(template))
 }
 return {diagnostics,install,onLaunch:()=>updater?.check(true)}
}
module.exports={maintenance}
