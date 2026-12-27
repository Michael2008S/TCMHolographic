// 爻一律从初爻（最下）写到上爻。1 连，0 断。页面只在绘制时倒序。
export const bits={乾:'111',兑:'110',离:'101',震:'100',巽:'011',坎:'010',艮:'001',坤:'000'}
export const natural={乾:'天',兑:'泽',离:'火',震:'雷',巽:'风',坎:'水',艮:'山',坤:'地'}
export const hex=(below,above)=>bits[below]+bits[above]
export const count=s=>[...s].filter(c=>c==='1').length
export const matches=s=>[...s].map((c,i)=>+c===(i+1)%2)
export const echoes=s=>[0,1,2].map(i=>s[i]!==s[i+3])
export const trigram=s=>Object.keys(bits).find(k=>bits[k]===s)
export const titles=['水火既济','火水未济','地天泰','天地否']
export const forms=[hex('离','坎'),hex('坎','离'),hex('乾','坤'),hex('坤','乾')]
export const branches=[...'子丑寅卯辰巳午未申酉戌亥']
