import test from 'node:test'
import assert from 'node:assert/strict'
import {validView,snapshotLayers} from '../src/viewState.js'
test('镜头保存只接收合法坐标、焦距和缩放，不共享透视值',()=>{
 const a={eye:[0,.5,3],target:[0,.5,0],zoom:1}
 assert(validView(a))
 for(const patch of [{eye:[NaN,0,0]},{eye:[0,.5,0]},{target:[0,0]},{zoom:Infinity},{target:[40,0,0]},{zoom:'1'}])assert(!validView({...a,...patch}))
 const layer={xray:{bone:.5},other:'ignore'}
 const copy=snapshotLayers(layer)
 layer.xray.bone=0
 assert.equal(copy.xray.bone,.5)
 assert(!Object.hasOwn(copy,'other'))
})
