import {compare} from './test-report.mjs'
const [before,after]=process.argv.slice(2)
if(!before||!after)throw Error('用法 npm run test:compare -- <旧版 evidence 目录> <本次 validation 目录>')
console.log(JSON.stringify(await compare(before,after),null,2))
