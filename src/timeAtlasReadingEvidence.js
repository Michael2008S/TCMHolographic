// Local card aliases are only reading aids. A shared record never adds a vote.
export const studyMargins=[
 {"id":"PAR8F97XX","version":118,"label":"水流","use":"想一想先后变化","limit":"水流的比方不能补上题中缺失的时点。"},
 {"id":"PBR82GCTD","version":112,"label":"字形","use":"比较思字引起的联想","limit":"不能由写法推定思考次序或所在。"},
 {"id":"PBR697DFQ","version":64,"label":"动静","use":"借动物的习性讨论动与静","limit":"不能作为甘平材料表中多出的一例。"},
 {"id":"PBRKWLJ47","version":106,"label":"潜敛","use":"分辨往下和向内收的说法","limit":"仅凭这两个词不能确定方内分工或用法。"},
 {"id":"PBRPKPMRM","version":107,"label":"海喻","use":"理解借海表示容纳","limit":"未给位置、去向和时间，图中各栏仍需查证。"},
 {"id":"PBRRJAU74","version":116,"label":"平素","use":"追问观察有多长、是否反复出现","limit":"单次表现不能据以给人定类。"},
 {"id":"PAREACB7U","version":50,"label":"上下","use":"对读上下配置与各自的趋向","limit":"方位图不能当作气机的测量记录。"},
 {"id":"PBRGQCQUL","version":113,"label":"魂","use":"对看一脏所藏和整体统摄两种问法","limit":"没有提供脑内定位材料。"},
 {"id":"PBR86DZZ5","version":114,"label":"怒","use":"借情志讨论舒展和约束","limit":"不能由一种声响推知某人的情绪或脏腑情况。"},
 {"id":"PBREHNMLS","version":97,"label":"脾胃","use":"比较谈升和谈降时各自着重的职分","limit":"没有写明强弱，不能充作前后变化记录。"},
 {"id":"PBRPDGPTL","version":100,"label":"汗路","use":"追问通行还需要什么条件","limit":"不能用通路的名称接上图中缺失的一段。"},
 {"id":"PBRUMLGB2","version":105,"label":"权衡","use":"讨论借重量表示的趋向","limit":"不能用比拟给图中添一个部位。"},
 {"id":"PBRULYDN9","version":106,"label":"邻例","use":"比较相邻栏是在解释角色还是另举例","limit":"同处一栏不能为前一幅图补出原先的意思。"},
 {"id":"PBR7XJ8H7","version":50,"label":"异解","use":"把同一表现放到不同问题下比较","limit":"看见一个共同点还不足以排除其余解释。"},
 {"id":"PBRRQVZHK","version":185,"label":"所问","use":"追问所选方法能回答什么","limit":"另一张卡用了同一条材料，不能另算一份。","shared":"BRG2ZFET"},
 {"id":"PAR4ARGDB","version":185,"label":"图与数","use":"分开计数、看图和解释","limit":"两张卡在这一处相交，其余的说明不能并入本问。","shared":"ARLQR6ML"},
]

export function marginFor(id){return studyMargins.find(item=>item.id===id)}
export function marginAt(version,anchor,cards){
 return studyMargins.filter(item=>item.version===version&&
   (item.shared?item.shared===anchor:cards.includes(item.id)))
}
export function sourceKind(t,bid){
 if(t.locator){
   if(t.locator.record===bid)return t.locator.repeat?'所选关系转述此件':'所选关系直接使用'
   if(t.locator.direct.includes(bid))return '另一条关系使用'
   if(t.basis?.includes(bid))return '读图方法'
 }
 if(t.basis?.length)return t.basis.includes(bid)?'本题所据':'教师旁读'
 return '本课列出的材料'
}
