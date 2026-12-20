import {starterMarkup} from '../src/contributionTasks.js'
import {progressMarkup,publicProgress} from '../src/reviewProgress.js'

export function progressPage(summary,build){
 const data=publicProgress(summary,build.version,build.id)
 if(summary.version!==data.version||summary.build!==data.build)throw Error('复核进度与网页构建不匹配')
 const html=`<!doctype html><html lang="zh-CN"><head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
 <title>观络 · 本版复核进度</title>
 <style>
 *{box-sizing:border-box}body{font:16px/1.65 system-ui,sans-serif;background:#f5f3e9;color:#173938;margin:auto;padding:clamp(16px,5vw,48px);max-width:790px}
 h1{font:600 clamp(28px,6vw,43px)/1.25 serif;margin:24px 0 8px}nav{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}
 a{color:#125d58;text-underline-offset:4px;display:inline-block;padding:10px 0}strong{font-size:22px;color:#854426}
 .progressBuild,caption,code{font-size:14px;color:#455954}code{overflow-wrap:anywhere}
 table{border-spacing:0;width:100%;font-size:clamp(13px,3.4vw,16px);font-variant-numeric:tabular-nums}
 th,td{text-align:right;padding:10px 4px;border-bottom:1px solid #b4c9c4}th:first-child,caption{text-align:left}
 thead th{color:#165956}caption{margin:12px 0 4px}footer{border-top:1px solid #b4c9c4;padding-top:1em}
 .starterTasks ol{padding-left:1.4em}.starterTasks strong{font-size:17px}.starterTasks li{margin:20px 0}.starterTasks p{margin:6px 0}
 </style></head><body>
 <nav><a href="./atlas.html">← 进入观络</a><a download href="./review-progress.json">保存统计 · JSON</a></nav>
 <main><h1>本版复核进度</h1>
 ${progressMarkup(data)}
 <h2>第一次参与贡献</h2>
 ${starterMarkup()}
 <footer>这里只显示当前构建的统计。查看具体来源时，请在图谱中打开“查阅出处”。纠错意见由使用者主动导出，未包含在本页。</footer></main>
 </body></html>`
 return {data,html}
}
