import {primarySite} from '../src/analyticsSites.js'
export const officialId='G-ZGDM9XL78C'
export const officialSites=[
 primarySite,
 'https://guanluo-340ytzin.edgeone.dev/',
 'https://guanluo.vercel.app/',
 'https://guanluo.dpdns.org/',
 'https://www.guanluo.dpdns.org/'
]

export function measurementId(raw=''){
 const id=raw.trim()
 if(id&&!/^G-[A-Z0-9]{6,20}$/.test(id))throw Error('GUANLUO_GA4_ID 应为 G- 开头的 GA4 衡量 ID')
 return id
}

export function siteConfig(raw,addresses=''){
 const id=measurementId(raw)
 if(!id)return null
 const official=id===officialId
 const bases=addresses.trim()?addresses.split(',').map(item=>{
   const value=item.trim()
   if(!/^https:\/\/[a-zA-Z0-9.-]+(?::\d+)?(?:\/[\w-]+)*\/?$/.test(value))throw Error('统计站点必须为明确的 HTTPS 地址，不含通配符、查询或凭据')
   const url=new URL(value)
   if(url.hostname.endsWith('.')||url.hostname.includes('..'))throw Error('无效域名')
   return url.href.replace(/\/?$/,'/')
 }):official?officialSites:[]
 if(!bases.length)throw Error('使用自有 ID 时请通过 GUANLUO_GA4_SITES 指定站点')
 if(bases.some(base=>official!==officialSites.includes(base)))throw Error('官方衡量 ID 和站点必须匹配，第三方请使用自己的 ID')
 return {id,bases:[...new Set(bases)],deployment:official?'official':'self_hosted'}
}
