import test from 'node:test'
import assert from 'node:assert/strict'
import {handle} from '../backend/api.mjs'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
const origin='http://127.0.0.1:4173'
function req(path,method='GET',data,headers={}) {
  return new Request(origin+'/api/'+path,{method,body:JSON.stringify(data),headers:{origin,'x-study':'1',cookie:'ss_access=sample',...headers}})
}
test('private routes require cookies and cross-origin writes are rejected',async()=>{
  assert.equal((await handle(req('workspace','GET',undefined,{cookie:''}))).status,401)
  assert.equal((await handle(req('subjects','POST',{name:'a'},{origin:'https://example.com'}))).status,403)
  assert.equal((await handle(req('workspace','PUT',{revision:-1}))).status,400)
})
test('server keeps login tokens in HttpOnly cookies',async()=>{
  const response=await handle(req('login','POST',{email:'student@example.org',password:'example123'}),async()=>Response.json({access_token:'access',refresh_token:'refresh',expires_in:3600}))
  assert.equal(response.headers.getSetCookie().length,2)
  assert(response.headers.getSetCookie().every(s=>s.includes('HttpOnly')))
  assert.deepEqual(await response.json(),{ok:true})
})
test('workspace API joins and saves data with authenticated ownership',async()=>{
 const mock=async(url,params)=>{
  assert.equal(params.headers.Authorization,'Bearer sample')
  if(url.endsWith('/user'))return Response.json({id:'test',email:'student@example.org'})
  if(url.includes('/study_subjects'))return Response.json([{name:'test subject',id:'s'}])
  if(url.includes('/study_lessons'))return Response.json([{subject_id:'s'}])
  if(url.includes('/rpc/')){assert.equal(JSON.parse(params.body).expected_revision,2);return Response.json(3)}
  return Response.json([])
 }
 const data=await (await handle(req('workspace'),mock)).json()
 assert.equal(data.lessons[0].subject,'test subject')
 const saved=await handle(req('workspace','PUT',{revision:2,name:'Test',items:[]}),mock)
 assert.deepEqual(await saved.json(),{revision:3})
})
test('caller cannot assign an owner or publish a private lesson',async()=>{
 const payload={subject_id:'s',chapter:'c',topic:'topic',unit:'1',title:'t',theory:'body',published:true,owner_id:'other'}
 const result=await handle(req('lessons','POST',payload),async(url,opts)=>Response.json([JSON.parse(opts.body)]))
 const row=await result.json()
 assert.equal(result.status,201)
 assert(!('owner_id' in row)&&!('published' in row))
})
test('real frontend scripts load together, keep guest data and render untrusted Markdown as text',async()=>{
 const els={},storage=new Map()
 function element(key){return els[key]??={innerHTML:'',value:'',classList:{remove(){},toggle(){}},querySelectorAll:()=>[],querySelector:element,showModal(){}}}
 const ctx=vm.createContext({document:{body:element('body'),querySelector:element,addEventListener(){},querySelectorAll:()=>[]},window:{addEventListener(){},scrollTo(){}},MutationObserver:class{observe(){}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},fetch:async()=>Response.json({error:'signed out'},{status:401}),AbortSignal})
 for(const name of ['model','courses','app','notebook','account']){
 const source=await readFile(new URL('../frontend/'+name+'.js',import.meta.url),'utf8')
 vm.runInContext(source,ctx,{filename:name})
 }
 await new Promise(resolve=>setImmediate(resolve))
 assert.match(els['#gate'].innerHTML,/Log in/)
 vm.runInContext('demo();for(let j=0;j<14;j++)go(j);go(12)',ctx)
 assert.match(els.section.innerHTML,/Study by subject/)
 assert.equal(vm.runInContext('lessons.length',ctx),0)
 assert(!ctx.markdown('<img src=x>').includes('<img'))
 assert.match(ctx.markdown('## Hello'),/<h3>Hello<\/h3>/)
 vm.runInContext('items.push({note:true,title:"Sample",body:"Stored",tag:""});save();go(10)',ctx)
 assert.match(els.section.innerHTML,/Stored/)
 assert(storage.has('ss3-data-demo'))
})
