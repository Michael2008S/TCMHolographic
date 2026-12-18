// This table records the scope of each named source, not an exclusive pharmacological target.
export const herbSources={
 CH:{locator:'海南省药物警戒中心 · 柴胡，性味归经段',url:'https://amr.hainan.gov.cn/himpa/adr/kpxc/202408/t20240829_3722852.html'},
 FL:{locator:'海南省药物警戒中心 · 茯苓，性味归经段',url:'https://amr.hainan.gov.cn/himpa/adr/kpxc/202504/t20250429_3857574.html'},
 BZ:{locator:'南京中医药大学 · 白术，性味归经段',url:'https://zwy.njucm.edu.cn/2021/0203/c5052a72601/pagem.htm'},
 DG:{locator:'南京中医药大学 · 当归，性味归经段',url:'https://zwy.njucm.edu.cn/2020/1026/c4725a67623/page.htm'},
 BH:{locator:'安安网 · 薄荷，性味与归经',url:'https://www.anan.gov.cn/anan/yydg/202306/5123a5823e5a43e8afda2731ae4a4248.shtml'},
 ZS:{locator:'北京市中医药管理局 · 紫苏的药用价值，紫苏叶段',url:'https://zyj.beijing.gov.cn/sy/whkp/202609/t20260928_4883861.html'}
}
export const herbs={
 herb:{name:'桔梗',codes:['LU'],source:'JG'},
 gc:{name:'甘草',codes:['LU','HT','SP','ST'],source:'JG'},
 茯苓:{name:'茯苓',codes:['HT','LU','SP','KI'],source:'FL'},
 柴胡:{name:'柴胡',codes:['LR','GB'],source:'CH'},
 当归:{name:'当归',codes:['LR','HT','SP'],source:'DG'},
 白术:{name:'白术',codes:['SP','ST'],source:'BZ'},
 薄荷:{name:'薄荷',codes:['LU','LR'],source:'BH'},
 紫苏叶:{name:'紫苏叶',codes:['LU','SP'],source:'ZS'}
}
export function herbIn(q){
 if(/桔梗汤|逍遥散/.test(q))return
 return Object.keys(herbs).find(id=>q.includes(herbs[id].name))
}
export function herbPhase(codes,t){
 const beat=Math.min(codes.length-.00001,Math.max(0,t*codes.length))
 return {active:codes[Math.floor(beat)],pulse:Math.sin(Math.PI*(beat%1))**2}
}
