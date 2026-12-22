import assert from 'node:assert/strict'
import test from 'node:test'
import {readFile} from 'node:fs/promises'
const source=await readFile('dist/server/index.js','utf8')
const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))
const get=path=>worker.fetch(new Request('https://study.example'+path))
test('web build serves only frontend assets and protects data',async()=>{
 const html=await (await get('/')).text()
 assert.match(html,/StudyStack/)
 for(const [,path] of html.matchAll(/(?:src|href)="(\/[^"]+)"/g))assert.equal((await get(path)).status,200,path)
 assert.equal((await get('/api/workspace')).status,401)
 assert.equal((await get('/backend/api.mjs')).status,404)
 assert.equal((await get('/supabase/migrations/001_workspace.sql')).status,404)
})
