// 只为同题或有明确上下文的研习图设置入口。课程状态由原有选课函数决定。
import {studyTopic,lessons} from './timeAtlasStudy.js'
import {edition} from './teacherReadingData.js'
const terms={
 water:'水液运行图',waterRoles:'肺脾肾与水液',waterJiao:'三焦水道',
 qi:'诸气分类',blood:'气血关系',jing:'精气互化',fluids:'津液',substances:'精气血津液',
 spirit:'元神与识神',mind:'五神与五志',thinking:'意志思虑智',jiao:'三焦',lungs:'宣发肃降',
 roles:'五脏藏象',mutual:'五脏互藏',matrix:'五行归类',
 R15:'体质与证',R16:'体质与证候',R19:'金中之火',R21:'肝属哪一焦',R22:'奇恒之腑',R24:'水液运行图',
 R26:'鱼际属于什么五输穴',R29:'五神',Q08:'五输穴',Q09:'瘀血',Q11:'四诊合参',Q12:'四气五味',
 R35:'脾主运化',R36:'三焦',R37:'五神',R39:'肺主宣发肃降',R40:'五脏互藏',
 Q16:'鱼际穴名',Q23:'太极图',Q26:'六腑三焦',
 'B图63':'经络系统','B图50':'水液运行图','B表1':'五行归类','B表4':'宣发肃降','B图24':'意志思虑智',
 'A表12':'五输穴','B表6':'五输穴'
}
export function relatedStudy(item){
 const {id,title,tags}=item
 let target
 if(/^Z[1-4]$/.test(id))target={mode:7,version:13,selection:{organ:+id[1]-1,role:0}}
 else if(/^D\d+$/.test(id))target={mode:7,version:20,selection:{tab:2,axis:Number(id.slice(1))-1}}
 else if(/^M\d$/.test(id)){
   const organ=Number(id.slice(1))-1
   target={mode:7,version:20,selection:{tab:0,organ,inner:organ}}
 }else{
   const term=terms[id]||(item.target===id?tags[0]+'属于什么五输穴':
      /^(?:F\d\d|M\dx\d+|qix1[0-3])$/.test(id)?title:'')
   if(term)target=studyTopic(term)
 }
 if(target?.mode!==7)return
 const course=lessons.find(l=>l.version===target.version)
 if(course)return {...target,name:course.name}
}

// 仅取书课自己标明册号的页段。略过图表号、外部资料与未标册号的补读说明。
export function studyPages(refs){
 const pages=new Set()
 for(const m of refs.matchAll(/([ⅠⅡ])\s*(\d+(?:[–—-]\d+)?(?:、\d+(?:[–—-]\d+)?)*)/g)){
   const vol=m[1]==='Ⅰ'?'A':'B'
   for(const range of m[2].split('、')){
     const [first,last=first]=range.split(/[–—-]/).map(Number)
     if(first<1||last>edition[vol][2]||first>last)continue
     for(let i=first;i<=last;i++)pages.add(vol+i)
   }
 }
 return [...pages]
}
