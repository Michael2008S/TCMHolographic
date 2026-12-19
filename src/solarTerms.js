// The 24 names are calendar markers. The choice of which part to explore
// is an editorial analogy, not a physiological assignment or a prescription.
export const seasons=['春','夏','秋','冬']
const entries=[
 // name, observation, anatomy, visual prompt, model layers, motif
 ['立春','新芽初展','手骨','把手转向掌面。沿一根手指从掌部看到指尖，看看几段骨怎样相接。','hands','bud'],
 ['雨水','细雨入溪','大动脉','从较粗的主干往两旁找分支。换到背面，看看哪些分支仍能看到。','arteries','rain'],
 ['惊蛰','一声春雷','下颌骨','切换到侧面，在下颌骨后端寻找向上伸出的部分。','jaw','bird'],
 ['春分','昼夜相望','双眼','从正面观察左右眼，再缓慢转到侧面，比较前后遮挡。','eyes iris','sun'],
 ['清明','远山渐明','眼眶','在颅面骨上寻找两侧眼眶，留意眼球和骨缘的相对位置。','skull eyes iris','mist'],
 ['谷雨','谷苗舒叶','手内肌','转动手掌，比较拇指根部与小指一侧的肌肉轮廓。','hands palm','rain'],
 ['立夏','枝叶成荫','肩臂肌','从肩部向上臂观察，再转到背面比较两处肌群的走向。','upper arms','leaf'],
 ['小满','麦粒渐丰','胸廓','沿一根肋骨从后向前看，留意胸廓中央与两侧的形状。','ribs spine','grain'],
 ['芒种','风吹麦浪','足骨','从足跟沿足底看向脚趾，找出足部呈扇形展开的部分。','feet','grain'],
 ['夏至','长日当空','心脏与动脉','沿心脏附近的红色血管向外看，暂停节律，对比光点与管壁。','heart arteries armFlow legFlow','sun'],
 ['小暑','荷风初起','气道与膈肌','沿气道观察分支，再看肺下方的膈肌起伏。肺外形是估算示意。','airway lungs diaphragm','leaf'],
 ['大暑','骤雨过山','主要静脉','从躯干向上观察蓝色的静脉示意，转动视角看分支如何汇合。','veins','rain'],
 ['立秋','一叶知秋','颈胸椎','从背面开始，观察一节节椎骨的排列，再转到侧面看弧度。','spine','leaf'],
 ['处暑','暑气渐远','前臂肌','观察前臂肌肉与两根前臂长骨的位置。换一个角度看重叠处。','forearm arms','grain'],
 ['白露','露凝草尖','气道分支','从气管向下寻找第一次分叉，沿左右两条分支各看一遍。','airway','dew'],
 ['秋分','两侧相照','双肾','从背面比较两个肾脏的外形与位置。这里展示的是同一参考模型。','kidneys','sun'],
 ['寒露','清露映月','足内肌','用足底视角观察肌肉与足骨的层次，再转向足背看遮挡变化。','feet sole','dew'],
 ['霜降','林梢染白','颅面骨','寻找眼眶与鼻部的开口，转到侧面看颧部的轮廓。','skull','frost'],
 ['立冬','万物敛藏','心肺与胸廓','从胸前寻找心脏，转到侧面看它与胸廓的相对位置。肺轮廓为估算。','heart lungs airway diaphragm ribs','mist'],
 ['小雪','疏雪初落','脑与脑神经','从下方观察脑底与部分脑神经。当前图层只展示收录的结构。','brain nerves','snow'],
 ['大雪','群峰覆雪','骨盆与下肢','沿下肢长骨向上找到髋部，观察两侧的骨性连接。','pelvis legs','snow'],
 ['冬至','长夜微光','心脏','用正面和侧面两个视角观察心脏外形。暂停再播放，看看搏动示意。','heart','sun'],
 ['小寒','风过山脊','小腿肌','转到背面看小腿后侧的肌肉，比较它与下肢骨的走向。','calf legs','frost'],
 ['大寒','静待春回','膈肌','将视角从胸前转到下方，沿膈肌的左右边缘观察弧面。','diaphragm','snow']
]
export const terms=entries.map(([name,poem,title,prompt,parts,motif],index)=>({
 index,name,poem,title,prompt,ids:parts.split(' '),motif,
 season:Math.floor(index/6),longitude:(315+index*15)%360
}))

// USNO, Computing Approximate Solar Coordinates, dates close to J2000.
// Use UTC instants here. Locale and daylight saving only affect the date label.
const day=86400000,epoch=Date.UTC(2000,0,1,12)
const circle=angle=>(angle%360+360)%360
export function solarLongitude(ms){
 const d=(ms-epoch)/day
 const g=circle(357.529+.98560028*d)*Math.PI/180
 return circle(280.459+.98564736*d+1.915*Math.sin(g)+.020*Math.sin(2*g))
}
// A cycle starts at Lichun and ends the following January. One day either
// side of the initial guess can cross a civil date, so solve for the angle.
export function termStart(year,index){
 const term=terms[index]
 let ms=Date.UTC(year,1,4)+index*365.2422/24*day
 for(let i=0;i<5;i++){
   const delta=circle(term.longitude-solarLongitude(ms)+180)-180
   ms+=delta*365.2422/360*day
 }
 return Math.round(ms)
}
export function currentTerm(ms=Date.now()){
 const y=new Date(ms).getUTCFullYear()
 const year=ms<termStart(y,0)?y-1:y
 for(let i=terms.length-1;i>=0;i--)if(ms>=termStart(year,i))return {year,index:i}
 throw new RangeError('日期不在可用范围')
}
export function termDate(year,index,full=false){
 const date=new Date(termStart(year,index))
 return (full?date.getFullYear()+' 年 ':'')+(date.getMonth()+1)+' 月 '+date.getDate()+' 日'
}
export const calendarSource='https://www.hko.gov.hk/tc/gts/time/24solarterms.htm'
export const positionSource='https://aa.usno.navy.mil/faq/sun_approx'
