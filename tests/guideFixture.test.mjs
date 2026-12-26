import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {inflateSync} from 'node:zlib'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import jsQR from 'jsqr'
import {importGuide,prepareDelivery,publicGuide,legacyGuide} from '../src/guideDelivery.js'
import {resolveGuidePublicOptions} from './guide-public.mjs'

const fixtureDir=new URL('./fixtures/guide-v1/',import.meta.url)
const fixturePath=name=>fileURLToPath(new URL(name,fixtureDir))

const PNG_SIG=Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a])

function paeth(a,b,c){
 const p=a+b-c
 const pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c)
 return pa<=pb&&pa<=pc?a:pb<=pc?b:c
}

function decodePngRgba(buf){
 if(buf.length<8||!buf.subarray(0,8).equals(PNG_SIG))throw Error('PNG 文件头无效')
 let width=0,height=0,bitDepth=0,colorType=0,compression=0,filter=0,interlace=0
 let sawIhdr=false
 const idats=[]
 for(let offset=8;offset+12<=buf.length;){
   const len=buf.readUInt32BE(offset)
   const type=buf.toString('ascii',offset+4,offset+8)
   const dataStart=offset+8,dataEnd=dataStart+len
   if(dataEnd+4>buf.length)throw Error('PNG 块越界: '+type)
   const data=buf.subarray(dataStart,dataEnd)
   if(type==='IHDR'){
     width=data.readUInt32BE(0)
     height=data.readUInt32BE(4)
     bitDepth=data[8]
     colorType=data[9]
     compression=data[10]
     filter=data[11]
     interlace=data[12]
     sawIhdr=true
   }else if(type==='IDAT'){
     idats.push(data)
   }else if(type==='IEND'){
     break
   }
   offset=dataEnd+4
 }
 if(!sawIhdr||!width||!height)throw Error('PNG 缺少 IHDR')
 if(bitDepth!==8||compression!==0||filter!==0||interlace!==0){
   throw Error(`不支持的 PNG 格式: bitDepth=${bitDepth}, interlace=${interlace}`)
 }
 const channels={0:1,2:3,4:2,6:4}[colorType]
 if(!channels)throw Error('不支持的 PNG 色彩类型: '+colorType)
 const raw=inflateSync(Buffer.concat(idats))
 const stride=width*channels
 if(raw.length!==height*(1+stride))throw Error('PNG 解压长度不匹配')
 const pixels=new Uint8Array(height*stride)
 for(let y=0;y<height;y++){
   const filterType=raw[y*(1+stride)]
   const rowIn=y*(1+stride)+1
   const rowOut=y*stride
   const prevOut=(y-1)*stride
   for(let x=0;x<stride;x++){
     const val=raw[rowIn+x]
     const a=x>=channels?pixels[rowOut+x-channels]:0
     const b=y>0?pixels[prevOut+x]:0
     const c=x>=channels&&y>0?pixels[prevOut+x-channels]:0
     let out
     if(filterType===0)out=val
     else if(filterType===1)out=(val+a)&0xff
     else if(filterType===2)out=(val+b)&0xff
     else if(filterType===3)out=(val+((a+b)>>1))&0xff
     else if(filterType===4)out=(val+paeth(a,b,c))&0xff
     else throw Error('未知 PNG 滤波类型: '+filterType)
     pixels[rowOut+x]=out
   }
 }
 if(channels===4)return {width,height,data:new Uint8ClampedArray(pixels)}
 const rgba=new Uint8ClampedArray(width*height*4)
 for(let i=0,j=0;i<width*height;i++,j+=4){
   const s=i*channels
   if(channels===3){rgba[j]=pixels[s];rgba[j+1]=pixels[s+1];rgba[j+2]=pixels[s+2];rgba[j+3]=255}
   else if(channels===2){rgba[j]=rgba[j+1]=rgba[j+2]=pixels[s];rgba[j+3]=pixels[s+1]}
   else {rgba[j]=rgba[j+1]=rgba[j+2]=pixels[s];rgba[j+3]=255}
 }
 return {width,height,data:rgba}
}

test('公开冻结 v1 二维码 PNG 离线扫码结果严格等于 flash-guide.url',async()=>{
 const frozenUrl=(await readFile(fixturePath('flash-guide.url'),'utf8')).trim()
 const png=await readFile(fixturePath('GuanLuo-QR.png'))
 const {width,height,data}=decodePngRgba(png)
 const decoded=jsQR(data,width,height)
 assert.ok(decoded,'未能从 GuanLuo-QR.png 解出二维码')
 assert.equal(decoded.data,frozenUrl)
})

test('公开冻结 v1 链接解码后的全部可见事实与 expected.json 逐项一致且无漂移往返',async()=>{
 const frozenUrl=(await readFile(fixturePath('flash-guide.url'),'utf8')).trim()
 const expected=JSON.parse(await readFile(fixturePath('expected.json'),'utf8'))
 assert.equal(frozenUrl,expected.url)

 const imported=importGuide(frozenUrl)
 assert.deepEqual(imported.task,expected.task)
 assert.equal(imported.script,expected.script)
 assert.equal(imported.rows.length,4)
 assert.equal(imported.rows.length,expected.rows.length)
 assert.deepEqual(imported.rows.map(r=>r.seconds),[5,6,5,14])

 for(const [i,exp] of expected.rows.entries()){
   const row=imported.rows[i]
   assert.equal(row.key,exp.key,'row '+i+' key')
   assert.equal(row.seconds,exp.seconds,'row '+i+' seconds')
   assert.equal(row.title,exp.title,'row '+i+' title')
   assert.equal(row.citation,exp.citation,'row '+i+' citation')
   assert.equal(row.citationData?.quote,exp.quote,'row '+i+' quote')
   assert.equal(row.basis,exp.basis,'row '+i+' basis')
   assert.deepEqual(row.cues.map(([t,text])=>({t,text})),exp.cues,'row '+i+' cues')
 }

 assert.ok(imported.quiz)
 assert.equal(imported.quiz.prompt,expected.quiz.prompt)
 assert.deepEqual(imported.quiz.choices,expected.quiz.choices)
 assert.equal(imported.quiz.answer,1)
 assert.equal(imported.quiz.answer,expected.quiz.answer)
 assert.equal(imported.rows.findIndex(r=>r.uid===imported.quiz.target)+1,4)
 assert.equal(imported.rows.findIndex(r=>r.uid===imported.quiz.target)+1,expected.quiz.reviewShot)

 const delivery=prepareDelivery(imported)
 assert.equal(publicGuide,'https://michael2008s.github.io/TCMHolographic/guide-v2-plus/')
 const code=new URL(frozenUrl).hash
 assert.equal(delivery.url,publicGuide+code)
 for(const page of ['guide-v1.html','guide-v2/','guide-v3/','guide-v2-plus/','guide-v2/index.html','guide-v3/index.html','guide-v2-plus/index.html']){
   const url=new URL(page,publicGuide+'../').href
   assert.equal(prepareDelivery(importGuide(url+code)).url,delivery.url)
   assert.throws(()=>importGuide(url+'?redirect=1'+code))
   assert.throws(()=>importGuide(url.replace('github.io','github.io.invalid')+code))
 }
 assert.throws(()=>importGuide(publicGuide+'other/'+code))
})

test('冻结 v1 发布收据锁定历史构建号与 14 个唯一模型块',async()=>{
 const receipt=JSON.parse(await readFile(fixturePath('receipt.json'),'utf8'))
 assert.equal(receipt.build,'3777a081bb')
 assert.equal(receipt.url,legacyGuide)
 assert.ok(Array.isArray(receipt.meshes))
 assert.equal(receipt.meshes.length,14)
 assert.equal(new Set(receipt.meshes).size,14)
 for(const name of receipt.meshes){
   assert.match(name,/^mesh-[a-z]+-[0-9a-f]{16}\.bin$/)
 }
})

test('importGuide 安全拒绝篡改或非法导览输入',async()=>{
 const frozenUrl=(await readFile(fixturePath('flash-guide.url'),'utf8')).trim()
 const frozenHash=new URL(frozenUrl).hash
 const badInputs=[
   ['错误目录版本 #guide/2/99/',frozenHash.replace('#guide/2/1/','#guide/2/99/')],
   ['错误目录版本 URL #guide/2/99/',frozenUrl.replace('#guide/2/1/','#guide/2/99/')],
   ['错误协议版本 #guide/1/1/',frozenHash.replace('#guide/2/1/','#guide/1/1/')],
   ['错误协议版本 URL #guide/1/1/',frozenUrl.replace('#guide/2/1/','#guide/1/1/')],
   ['错误镜头键 point:LU1:L',frozenUrl.replace('point%3ALU10%3AL','point%3ALU1%3AL')],
   ['非法讲稿编码 s1-999999999999',frozenUrl.replace('s1-210210210011','s1-999999999999')],
   ['截断讲稿编码 s1-2102',frozenUrl.replace('s1-210210210011','s1-2102')],
   ['非法讲稿数字',frozenUrl.replace('s1-210210210011','s1-210210210019')],
   ['超出词汇组合的讲稿编码',frozenUrl.replace('s1-210210210011','s1-212210210011')],
   ['超长链接 (>780 chars full URL)',frozenUrl+'/'+'x'.repeat(781)],
   ['超长编号 (>780 chars hash)',frozenHash+'/'+'a'.repeat(781-frozenHash.length)],
   ['伪造外部源站 URL',frozenUrl.replace(legacyGuide,'https://evil.example.com/guide-v1.html')]
 ]
 for(const [label,input] of badInputs){
   assert.throws(()=>importGuide(input),label)
 }
})

test('guide-public CLI 模式解析清晰解耦离线本地、历史公网与显式 --live',()=>{
 const local=resolveGuidePublicOptions([],{})
 assert.equal(local.mode,'local')
 assert.equal(local.isPublic,false)
 assert.equal(local.urlPath,fixturePath('flash-guide.url'))
 assert.equal(local.expectedPath,fixturePath('expected.json'))
 assert.equal(local.receiptPath,fileURLToPath(new URL('../release/guide/receipt.json',import.meta.url)))

 const pub=resolveGuidePublicOptions(['--public'],{})
 assert.equal(pub.mode,'public')
 assert.equal(pub.isPublic,true)
 assert.equal(pub.urlPath,fixturePath('flash-guide.url'))
 assert.equal(pub.expectedPath,fixturePath('expected.json'))
 assert.equal(pub.receiptPath,fixturePath('receipt.json'))

 assert.throws(()=>resolveGuidePublicOptions(['--public'],{GUANLUO_MOCK_ONLY:'1'}),/公开验收需要联网/)
 assert.throws(()=>resolveGuidePublicOptions(['--public','--live'],{}),/不能同时指定/)
 assert.throws(()=>resolveGuidePublicOptions(['--unknown'],{}),/未知参数/)

 const live=resolveGuidePublicOptions(['--live'],{})
 assert.equal(live.mode,'live')
 assert.equal(live.isPublic,false)
 assert.equal(live.urlPath,fileURLToPath(new URL('../.work/next/flash-guide.url',import.meta.url)))
 assert.equal(live.receiptPath,fileURLToPath(new URL('../release/guide/receipt.json',import.meta.url)))
 assert.equal(live.expectedPath,null)

 const custom=resolveGuidePublicOptions(['--url-file','custom.url','--receipt','custom-receipt.json'],{})
 assert.equal(custom.mode,'live')
 assert.equal(custom.urlPath,resolve('custom.url'))
 assert.equal(custom.receiptPath,resolve('custom-receipt.json'))
 assert.equal(custom.expectedPath,null)
})
