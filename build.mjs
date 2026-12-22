import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises'
const assets={}
for(const name of await readdir('frontend')){
 if(name.endsWith('.png')){assets['/'+name]=['image/png',(await readFile('frontend/'+name)).toString('base64')];continue}
 assets['/'+name]=[name.endsWith('.css')?'text/css':name.endsWith('.js')?'text/javascript':'text/html',await readFile('frontend/'+name,'utf8')]
}
const code=await readFile('backend/api.mjs','utf8')
await mkdir('dist/server',{recursive:true})
await writeFile('dist/server/index.js',code.replace('export async function handle','async function handle')+'\nconst assets='+JSON.stringify(assets)+'\n'+`
export default {
 async fetch(request){
   const path=new URL(request.url).pathname
   if(path.startsWith('/api/'))return handle(request)
   const asset=assets[path==='/'?'/index.html':path]
   return asset?new Response(asset[0]==="image/png"?Uint8Array.from(atob(asset[1]),c=>c.charCodeAt(0)):asset[1],{headers:{'Content-Type':asset[0]+'; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}}):new Response('Not found',{status:404})
 }
}
`)
