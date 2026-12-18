import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chooseTeam} from '../desktop/mac-sign.mjs'
import {validateReceipt,requireAccepted} from '../desktop/mac-distribution.mjs'

const team='ABCD012345',other='012345ABCD'
const identity=(role,id=team,marker='A')=>'  1) '+marker.repeat(40)+' "Developer ID '+role+': Example Labs ('+id+')"'
const application=identity('Application'),installer=identity('Installer',team,'B')
test('Apple Development cannot replace either Developer ID identity',()=>{
 const local=application.replace('Developer ID Application','Apple Development')
 assert.throws(()=>chooseTeam(local,installer),/Developer ID Application/)
 assert.throws(()=>chooseTeam(application,local),/Developer ID Installer/)
 assert.throws(()=>chooseTeam(application,installer+' (CSSMERR_TP_CERT_REVOKED)'),/Developer ID Installer/)
})
test('Application and installer must have one unambiguous signing team',()=>{
 assert.throws(()=>chooseTeam(application,identity('Installer',other)),/同一个/)
 const apps=application+'\n'+identity('Application',other,'C')
 const packages=installer+'\n'+identity('Installer',other,'D')
 assert.throws(()=>chooseTeam(apps,packages),/多套/)
 const selected=chooseTeam(apps,packages,other)
 assert.equal(selected.team,other)
 assert.equal(selected.app.hash,'C'.repeat(40))
 assert.equal(selected.installer.name,'Developer ID Installer: Example Labs ('+other+')')
 assert.throws(()=>chooseTeam(application+'\n'+identity('Application',team,'E'),installer,team),/多套/)
})
const record={team,version:'2.0.0-preview.1',id:'00000000-0000-4000-a000-000000000000',sha256:'f'.repeat(64)}
test('A resumed submission must match the package and safe record fields',()=>{
 validateReceipt(record,record.sha256)
 assert.throws(()=>validateReceipt(record,'0'.repeat(64)),/改变/)
 for(const field of ['team','version','id'])assert.throws(()=>validateReceipt({...record,[field]:'../../tmp'},record.sha256))
})
test('Only Accepted for this submission permits stapling',()=>{
 requireAccepted(record,{id:record.id,status:'Accepted'})
 for(const status of ['Rejected','Invalid','In Progress',undefined])assert.throws(()=>requireAccepted(record,{id:record.id,status}))
 assert.throws(()=>requireAccepted(record,{id:'other',status:'Accepted'}))
})
test('Runtime exceptions stay limited to JIT and main app audio input',()=>{
 for(const name of ['mac-entitlements','mac-helper']){
  const text=readFileSync(new URL('../desktop/'+name+'.plist',import.meta.url),'utf8')
  const keys=Array.from(text.matchAll(/<key>([^<]+)<\/key>/g),m=>m[1])
  const expected=['com.apple.security.cs.allow-jit']
  if(name==='mac-entitlements')expected.push('com.apple.security.device.audio-input')
  assert.deepEqual(keys,expected)
 }
})
