import {existsSync} from 'node:fs'
// Source checkouts build on startup. Prebuilt bundles require no compiler.
if(existsSync(new URL('../src/shell.html',import.meta.url)))await import('./build.mjs')
