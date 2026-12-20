import {channels} from './routes.js'
export const ringLimit=(lesson,route)=>route?lesson.route.name+'属于传统经络理论。路线用于阅读循行顺序，不能据此判断身体有堵塞或疾病，也不能用于针刺定位。':'浅色部分是通用解剖教学模型。点「看经脉」可单独浏览传统路线，两个视图都不代表个人检查结果。'
export const lessons=[
 ['额头','颅面骨','skull','GV','观察头面外形与颅面骨的轮廓，转到侧面再对照。'],
 ['肩颈','肩臂肌','upper','SI','从肩部向上臂观察肌群的位置，旋转至背面比较左右两侧。'],
 ['腰部','腰骶与肩髋骨','pelvis','BL','从背面观察腰骶部与两侧骨盆的相对位置。本组还包含肩带骨。'],
 ['腹部','颈胸腹肌','torso','CV','观察躯干前方的肌群，再从侧面查看腹壁轮廓。'],
 ['膝部','下肢骨','legs','ST','从正面和侧面对照膝部上下的骨骼轮廓。']
].map(([area,name,shape,id,guide])=>({area,name,shape,route:channels[id],guide}))
