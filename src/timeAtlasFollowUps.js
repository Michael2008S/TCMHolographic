// Discussion only. The closed question has no route into the answer or the reading register.
export const prompts=[
 ['目标','若把记录方法换掉，你最初想查明的事还和刚才相同吗？'],
 ['缺项','先说仍然能核实的一处。再说缺了哪一条记录，使你还不能往下判断？'],
 ['范围','圈住这个例子。若把圈向外扩一格，新进来的对象也有相同的条件吗？'],
 ['换义','留住符号，改掉图例。它现在指哪件事，用什么单位来读？'],
 ['同源','把这些说法各自追回起点。有几条路最后落在同一份记录上？'],
 ['类比','这两处只在哪一点相似？要说明身体的作用，还缺什么独立材料？'],
 ['复习','刚才有几次只是重看，有几次重做了判断，又有几次真的换了例子？'],
 ['计数','先说清一份是什么。只往图边多写一句时，哪个数会变，哪个数保留？']
]
const positions=new Map([[240,0],[239,1],[164,1],[245,2],[241,3],[210,3],[224,4],[220,4],[209,5],[185,5],[222,6],[205,7],[236,7]])
export function afterQuestion(version){
 if(!positions.has(version))return ''
 const [title,note]=prompts[positions.get(version)]
 return '<details class="studyGroup"><summary>另问 · '+title+'</summary><p>'+note+'</p><small>仅供讨论，不计入本题。</small></details>'
}
