import test from 'node:test'
import assert from 'node:assert/strict'
import { createAgentBus } from '../src/agentBus.js'
import { WORLD_SCHEMA_VERSION } from '../src/agentSchemas.js'

function makeBus() {
  let value = { bones: true, organs: true }
  const bus = createAgentBus({
    readWorld: () => ({
      lang: 'zh-CN',
      viewport: { webglAvailable: true, ready: true, visibleParts: ['a', 'b', 'c'], layers: { ...value } },
      guide: { active: false, outcome: null, shareable: false }
    }),
    captureSnapshot: () => ({ ...value }),
    restoreSnapshot: s => { value = { ...s } },
    tools: {
      'viewport.set_layers'(args) {
        if (typeof args.bones === 'boolean') value.bones = args.bones
        if (typeof args.organs === 'boolean') value.organs = args.organs
        return { summary: 'layers updated', data: { ...value } }
      }
    }
  })
  return { bus, getValue: () => value }
}

test('world.get_state returns guanluo.world.v1 with monotonic stateVersion and boundaries', async () => {
  const { bus } = makeBus()
  const res = await bus.executeTool('world.get_state', { includeVisibleParts: false })
  assert.equal(res.ok, true)
  assert.equal(res.data.schemaVersion, WORLD_SCHEMA_VERSION)
  assert.equal(res.data.stateVersion, 1)
  assert.equal(res.data.boundaries.clinical, false)
  assert.equal(res.data.boundaries.reviewStatus, 'pending')
  assert.equal(res.data.boundaries.neijing3dExcluded, true)
  assert.equal('visibleParts' in res.data.viewport, false)
})

test('undo stack is bounded to 30 entries and restores state deterministically', async () => {
  const { bus, getValue } = makeBus()
  for (let i = 0; i < 35; i++) {
    const r = await bus.executeTool('viewport.set_layers', { bones: i % 2 === 0 })
    assert.equal(r.ok, true)
  }
  assert.equal(bus.getUndoDepth(), 30)
  const before = getValue().bones
  const undoRes = await bus.executeTool('session.undo', { steps: 1 })
  assert.equal(undoRes.ok, true)
  assert.equal(getValue().bones, !before)
  assert.equal(bus.getUndoDepth(), 29)
  assert.equal(bus.getRedoDepth(), 1)
})

test('markExternalChange increments stateVersion and triggers subscribers', () => {
  const { bus } = makeBus()
  const seen = []
  const off = bus.subscribe(e => seen.push(e))
  const v2 = bus.markExternalChange('human_click')
  assert.equal(v2, 2)
  assert.equal(seen.length, 1)
  assert.equal(seen[0].type, 'state_changed')
  off()
  bus.markExternalChange('human_click')
  assert.equal(seen.length, 1)
})

test('in-page guide steps show actual calls, keep errors and private context out of world state',async()=>{
 const {guideStep,guideActivity}=await import('../src/guideTrace.js')
 const {runGuide}=await import('../src/guideRunner.js')
 const {parseTask}=await import('../src/guideTask.js')
 let draft
 const bus=createAgentBus({
   tools:{async 'guide.plan'(_args,ctx){
     draft=await runGuide(parseTask('小学生呼吸',{hash:'PRIVATE'}),{report:e=>ctx.report(guideStep(e,'en'))})
     return {summary:'ready'}
   }},
   readGuideActivity:lang=>guideActivity(draft,lang)
 })
 const steps=[]
 bus.subscribe(evt=>{if(evt.type==='guide_progress')steps.push(evt.step)})
 const r=await bus.executeTool('guide.plan',{prompt:'小学生呼吸',topic:'breath'})
 assert.equal(r.ok,true)
 const activity=bus.readGuideActivity('en')
 assert.deepEqual(steps,activity.events)
 assert.equal(activity.language,'zh-CN')
 assert.equal(activity.shots,6)
 assert.equal(activity.verified,true)
 assert.ok(steps.some(s=>s.tool==='create_storyboard'))
 assert.ok(!steps.some(s=>s.tool==='search_classics'))
 assert.ok(!JSON.stringify(activity).includes('PRIVATE'))
 assert.ok(!JSON.stringify(bus.getWorldState()).includes('create_storyboard'))
 assert.equal(guideStep({tool:'write_script',state:'error',detail:'PRIVATE'},'en').detail,'Step failed')
})
