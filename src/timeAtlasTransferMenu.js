// Only an editorial problem type and the original button number travel.
// Source answers and grading stay on their own page in the back stack.
export const directions=['水路到经水','经水到水路','脏职到药象','药象到脏职','次数到证候','证候到次数']
const pairs=s=>[2,2,5,1,4][s.topic]
const starts=[
 [192,0,'水路段落','说明范围'],[198,1,'行列归类','另核对象'],
 [204,4,'两次记录','记录先后'],[205,4,'计数对象','比较范围'],
 [211,3,'保留候选','另查一项'],[220,pairs,'说明来路','材料核对'],
 [221,s=>[0,3,2][s.topic],'换题理由','新图所据'],
 [228,2,'材料份数','支持范围'],[233,0,'查路序','完整支路'],
 [236,1,'行列对象','附记另核'],[237,4,'观察范围','当次记录'],
 [240,5,'甲的依据','乙的依据'],[247,3,'新增排除','补查范围'],
 [255,pairs,'同伴所框','整段条件']
]
export const fromQuestion=key=>key>0?starts[(key-1)>>1][2+(key-1)%2]:'另起一题'
export function carriedChoices(v,s){
 if(!s.checked||![s.first,s.second].every(j=>Number.isInteger(j)&&j>=0&&j<3))return []
 const i=starts.findIndex(([version])=>version===v)
 if(i===-1)return []
 const destination=starts[i][1],way=typeof destination==='function'?destination(s):destination
 if(!directions[way])return []
 return [s.first,s.second].map((n,k)=>{
   const via=i*2+k+1
   return {version:256,label:'带第'+(k+1)+'问 · '+directions[way],
     selection:{way,via,place:n+1},why:'原题保留，只带问题类别和所选位置。'}
 })
}
