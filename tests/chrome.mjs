import {chromium as browser} from 'playwright'
import {requireChromeHost} from './chrome-check.mjs'
export {devices,_electron} from 'playwright'

// Direct scripts, child jobs, servers and persistent profiles share this gate.
// Do not change Playwright's own Chromium instance or any other browser.
const guarded=method=>(...args)=>{
 requireChromeHost()
 return browser[method](...args)
}
export const chromium={
 launch:guarded('launch'),
 launchServer:guarded('launchServer'),
 launchPersistentContext:guarded('launchPersistentContext'),
 connect:guarded('connect')
}
