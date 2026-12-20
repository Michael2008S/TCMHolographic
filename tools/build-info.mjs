// The content fingerprint is shared by the page, service and installer.
// It identifies the embedded scene independently of Git or packaging time.
export function buildInfo(page,version){
 const fromMeta=page.match(/<meta name="guanluo-version" content="([^"]+)">/)?.[1]
 const id=page.match(/<meta name="guanluo-build" content="([a-f0-9]{10})">/)?.[1]
 if(!version||fromMeta!==version||!id)throw Object.assign(Error('应用版本与页面不一致或缺少构建标识，请先执行 npm run build 并重新启动服务。'),{code:'ERR_ATLAS_MISMATCH'})
 return {version,id}
}
