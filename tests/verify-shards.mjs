import {readFile} from 'node:fs/promises'
import {verifyShards} from './shards.mjs'
const reports=await Promise.all(process.argv.slice(2).map(async file=>JSON.parse(await readFile(file,'utf8'))))
console.log(verifyShards(reports))
