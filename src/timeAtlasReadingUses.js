// Reviewed per question. Only the explicitly named edge can be followed.
// A card mentioned in this view is never added to the current evidence.
export const uses=['本题使用','另处可核','只供比较','尚待核对']
export const readingUses=[
 [99,"W03","全程的通路","请在水液图中核对通路是否真的连到这一段。",1,{"id":"R36","index":1,"record":"BRLQRANP"}],
 [101,"X04","肺参与推动","这条说明可以解释协作，血的生成还要另外查。",1,{"id":"blood","index":3,"record":"BR2NN8BU"}],
 [123,"PAR3FQMD8","借方向作比方","在肝肺的相向关系中辨别借用的方向。",1,{"version":157,"selection":{"pair":1,"motion":0,"mask":1,"swap":0,"lens":0,"emblem":0},"record":"AR3UY2UZ"}],
 [44,"PBR4NA2HS","取一个共同点","比一比究竟选了哪一项相似之处。",1,{"id":"methods","index":1,"record":"BRWPVHEU"}],
 [97,"PBR59HGDQ","变化的程度","回到疏泄的强弱，再分辨原来问的是方向还是程度。",1,{"id":"F01","index":3,"record":"BR59HGDQ"}],
 [101,"PBR4C3UG2","肝的藏血","先核藏的对象，疏泄的条件要另找说明。",1,{"id":"Z1","index":1,"record":"BR4C3UG2"}],
 [112,"PBR82GCTD","从字形联想","借写法来想两种讲法，不能把字形放到人体里作定位。",2,null],
 [114,"PBRW9VNL2","肺的情志配属","分开看通常的配属和解释配属时举的情形。",1,{"id":"mind","index":8,"record":"BRW9VNL2"}],
 [102,"PBRRXWLM7","后天的来路","追到摄取与利用之间的一步，不替代分组问题。",1,{"id":"F15","index":3,"record":"BRRXWLM7"}],
 [108,"PBRU55K5T","相资关系","核对讲先天和后天如何相关的那一行。",1,{"id":"jing","index":4,"record":"BRU55K5T"}],
 [64,"PBR697DFQ","动与静的例子","比较动静的说法，不能用例子填补药性。",2,null],
 [100,"PBR8T252S","再分的去处","只查再次分开以后的去处，不代替全图。",1,{"id":"F16","index":3,"record":"BR8T252S"}],
 [100,"PBRC2W9M9","贮藏和排出","核的是开合，路径的方向并不揭示当下状态。",1,{"id":"water","index":23,"record":"BRC2W9M9"}],
 [106,"PBRKWLJ47","两种趋向","可以比较向下与向内。各自的理由仍要另查。",2,null],
 [51,"PBR9Z9SWP","跨段呼应","三处的比方各有重点，还要另看三处如何配合。",1,{"id":"jiao","index":9,"record":"BR9Z9SWP"}],
 [107,"PBRPKPMRM","汇聚的比拟","取容纳的意思就够了，别在图上添一个新器官。",2,null],
 [121,"PBRB9EZRK","所研究的对象","把研究的说明和实际记录分开，不能据此前后延长路线。",1,{"version":53,"selection":{"tab":1,"source":0,"side":0,"inSpan":-1,"record":2,"kind":0,"material":1},"record":"BR3EDHEZ"}],
 [116,"PBRRJAU74","观察的跨度","还缺跨时观察，单次记录不能补作平时特点。",3,null],
 [116,"PBRRG9398","可能与发生","分别查看事前倾向和当次记录。",1,{"version":56,"selection":{"tab":1,"meaning":0,"story":0,"person":0,"prior":1,"event":1,"later":0,"susceptible":0,"tendency":0},"record":"BR4TPPTV"}],
 [113,"PBRGQCQUL","不同的提问","一处问分属，另一处问统领，先留着两个问法。",2,null],
 [114,"PBR86DZZ5","两种解释","把约束和舒展分别记下，单个动作辨不出是哪一种。",2,null],
 [105,"PBRUMLGB2","轻重的比方","只比较方向，不补数字、部位和本来没有的先后。",2,null],
 [106,"PBRULYDN9","相邻的名称","仅列名称的项目还缺解释，不能照搬旁边一例的分工。",3,null],
 [50,"PBR7XJ8H7","仍有其他解释","同一表现有几种讲法，还缺能区分它们的材料。",3,null]
].map(([version,id,edge,note,kind,target])=>({version,id,edge,note,kind,target}))
export function relatedUses(view){
 return readingUses.filter(r=>r.version===view.version&&view.cards?.includes(r.id))
}
export function activeUse(view,bid){
 if(!view.bids.includes(bid))return 3
 if(view.locator)return view.locator.record===bid?0:2
 return view.basis?.includes(bid)?0:2
}
