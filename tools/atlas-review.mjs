import {channels,references} from '../src/routes.js'
import {readFileSync as read} from 'node:fs'
import {createHash} from 'node:crypto'
const b=read('data/lung-meridian.glb')
const model=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))
const atlas=JSON.parse(read('data/atlas.json'))
const log=console.log
log('# 观络 · 十二经脉和解剖配准复核底稿\n')
log('内部教学预览。所有路径与三维锚点均待审。复核人 __________　日期 __________　资料版本 __________\n')
log('先按「十二经脉」的顺序检查首末穴、表里关系和交接。切换视角观察体表线，尤其注意指端、足底、耳周和各关节。左右取人体自身。下表按点位在体表的实际一侧列出网格面号。大肠经在人中附近交叉，迎香需逐侧对照。\n')
log('在网页选择穴点后打开「复核笔记」，可标记候选位置并导出 JSON。在底稿中另记采用的条款、保留或修改意见。编辑底稿不改变发布权限。穴位仅为选录，缺号不表示不存在该穴。\n')
log('| 经脉 | 体表首末穴 | 选录 | 表里经 | 交接提示 | 下一经 | 复核意见 |')
log('| --- | --- | --- | --- | --- | --- | --- |')
for(const r of Object.values(channels)){
 log('| '+[r.name,r.points[0].name+' → '+r.points.at(-1).name,r.points.length,r.partner.name,r.junction,r.next.name,''].join(' | ')+' |')
}
for(const r of Object.values(channels)){
 log('\n## '+r.id+'　'+r.name+'\n')
 log(r.summary+'\n')
 log('| 编号 | 名称 | 左侧面号 | 左侧意见 | 右侧面号 | 右侧意见 |')
 log('| --- | --- | --- | --- | --- | --- |')
 for(const [i,p] of r.points.entries()){
   const faces=r.id==='LU'?p.nodes.map(n=>model.nodes.find(node=>node.name===n).extras.triangle):r.sides.map(side=>side.marks[i]).sort((a,b)=>b.position[0]-a.position[0]).map(m=>m.triangle)
   log('| '+[p.id,p.name,faces[0],'',faces[1],''].join(' | ')+' |')
 }
}
log('\n## 解剖图层\n')
log('- [ ] 核对胸腹腔结构的相对位置及不同人体之间的适配。肺轮廓为估算示意，单独评估。')
log('- [ ] 重点复核肩、肘、腕、髋、膝及踝周围肌骨在前、后、侧面和斜视状态下的关系。')
log('- [ ] 核对神经组所示的脑部及局部脑神经，保留未覆盖结构的范围说明。')
log('- [ ] 比较独显与叠加，检查遮挡和穿模。经脉与解剖对照不能用作等同关系。\n')
log('## 参考资料与版本\n')
for(const [name,url] of references)log('- ['+name+']('+url+')')
log('- [BodyParts3D 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html)')
for(const file of ['lung-meridian.glb','paths.json','atlas.bin','anatomy.bin']){
 log('- '+file+' 的 SHA-256　`'+createHash('sha256').update(read('data/'+file)).digest('hex')+'`')
}
