import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {baseline,regressions} from './model-gate.mjs'
import {inspectWrist} from './wrist-inspection.mjs'
import {attachDraft} from './center-draft.mjs'

const report=JSON.parse(execFileSync(process.execPath,['tools/review-center.mjs','--json'],{maxBuffer:32*1024*1024}))
if(process.argv.includes('--print-baseline')){
 process.stdout.write(JSON.stringify(baseline(report),null,2)+'\n')
}else{
 const expected=JSON.parse(readFileSync('tests/model-baseline.json','utf8'))
 const errors=regressions(report,expected)
 const wrist=inspectWrist()
 errors.push(...wrist.problems)
 console.log('腕后动态支线',wrist.rows.length,'侧 · 各',wrist.rows[0].samples.length,'点 · 镜像最大偏差',wrist.mirror,'模型毫米')
 for(const row of wrist.rows)console.log(row.side,'接缝',row.joinGap,'显示体表距离',row.scans.display.min,'至',row.scans.display.max,'食指参照',row.endReference)
 const samples=report.plan.groups.flatMap(g=>g.samples)
 attachDraft({anchors:report.anchors,tasks:[]},{version:1,modelId:report.modelId,base:report.base,notes:{},samples})
 const {original,candidate}=report.scores
 console.log('体表标记',report.anchors.length,'轨迹',report.precision.tracks,'加密区段',report.plan.regions.length)
 console.log('原始与候选预警（含镜像）',original.overall.flags,'→',candidate.overall.flags)
 console.log('工程评分',original.overall.score,'→',candidate.overall.score)
 for(const error of errors)console.error(error)
 if(errors.length)process.exitCode=1
 else console.log('通过模型回归检查。已有预警仍待人工复核。')
}
