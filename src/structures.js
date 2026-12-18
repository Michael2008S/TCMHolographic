// key, name, display color, linked meridian (curriculum navigation only)
export const catalog=[
 ['lungs','肺轮廓','#78deda','LU'],['airway','气道','#c1fff3','LU'],['vessels','肺部血管','#78aff4','LU'],
 ['heart','心脏','#ff8272','HT'],['liver','肝脏','#be655c','LR'],['gall','胆囊','#a0cd70','GB'],
 ['digestive','食管与胃','#ffb988','ST'],['spleen','脾脏','#cf87b3','SP'],['pancreas','胰腺','#efbc62'],
 ['small','小肠','#fab28b','SI'],['colon','大肠','#da8a70','LI'],['kidneys','双肾','#ea7468','KI'],
 ['bladder','膀胱','#dbad62','BL'],['brain','脑','#e1a699'],['nerves','部分脑神经','#ffe772'],
 ['diaphragm','膈肌','#bb7478'],['torso','颈胸腹肌','#e68f81'],['upper','肩臂肌','#ec8978'],['lower','髋腿肌','#df8175'],
 ['ribs','胸廓','#d1e3df'],['spine','颈胸椎','#c4dcd8'],['pelvis','腰骶与肩髋骨','#c3d9cf'],['arms','上肢长骨','#e3e4d7'],['legs','下肢骨','#dde5dc'],
 ['skull','颅面骨','#eadcc7'],['jaw','下颌骨','#dfc9ae'],['eyes','巩膜','#cce5e4'],['iris','虹膜','#43b1b6'],['ocular','眼外肌群','#f38374'],['orbital','眶周神经','#ffce53'],
 ['hands','手骨','#eae0d4'],['feet','足骨','#eae0d4'],['palm','手内肌','#ff856f'],['sole','足内肌','#ec8674'],['forearm','前臂肌','#ed7563'],['calf','小腿肌','#ea7264'],
 ['arteries','大动脉','#fe665c'],['veins','主要静脉','#549bfc'],['armFlow','上肢动脉','#ff8b74'],['legFlow','股动脉','#f27a62']
]
export const systems=[
 ['内脏','lungs airway heart liver gall digestive spleen pancreas small colon kidneys bladder'],
 ['神经','brain nerves orbital'],['肌肉','torso diaphragm upper lower forearm calf palm sole ocular'],['骨骼','ribs spine pelvis arms legs skull jaw hands feet'],['呼吸','lungs airway vessels diaphragm'],
 ['头面','skull jaw eyes iris ocular orbital'],['眼眶','eyes iris ocular orbital nerves'],['手部','hands palm'],['足部','feet sole'],['血管','heart arteries veins armFlow legFlow'],['腹部','liver gall spleen pancreas small colon']
]

export const rhythmViews={
 chest:{title:'心肺与胸廓',ids:['heart','lungs','airway','diaphragm','ribs']},
 air:{title:'气道与膈肌',ids:['airway','lungs','diaphragm']},
 pulse:{title:'心脏与动脉',ids:['heart','arteries','armFlow','legFlow']}
}
export const rhythmTitle=ids=>Object.values(rhythmViews).find(view=>ids.length===view.ids.length&&view.ids.every(id=>ids.includes(id)))?.title
