import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { handle } from './backend/api.mjs'

const port=Number(process.env.PORT||4173)
const origin='http://127.0.0.1:'+port
const types={css:'text/css',js:'text/javascript',html:'text/html',svg:'image/svg+xml',png:'image/png'}
const server=createServer(async(req,res)=>{
  try {
    if(![origin,'http://localhost:'+port].includes('http://'+req.headers.host)){
      res.writeHead(403); return res.end()
    }
    const url=new URL(req.url,origin)
    url.host=req.headers.host
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; script-src-attr 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
    if(url.pathname.startsWith('/api/')){
      const chunks=[];let size=0
      for await (const chunk of req){
        size+=chunk.length
        if(size>12000000){res.writeHead(413);return res.end('{"error":"Workspace exceeds 12 MB. Export a backup."}')}
        chunks.push(chunk)
      }
      const out=await handle(new Request(url,{method:req.method,headers:req.headers,body:chunks.length?Buffer.concat(chunks):undefined}))
      for(const [k,v] of out.headers)if(k!=='set-cookie')res.setHeader(k,v)
      const cookies=out.headers.getSetCookie()
      if(cookies.length)res.setHeader('Set-Cookie',cookies)
      res.writeHead(out.status);return res.end(await out.text())
    }
    const file=url.pathname==='/'?'index.html':url.pathname.slice(1)
    if(!/^[a-z0-9-]+\.(css|js|html|svg|png)$/.test(file)){res.writeHead(404);return res.end()}
    const content=await readFile(new URL('./frontend/'+file,import.meta.url))
    res.writeHead(200,{'Content-Type':types[file.split('.').pop()]+'; charset=utf-8','Cache-Control':'no-cache'})
    res.end(content)
  }catch(e){res.writeHead(e.code==='ENOENT'?404:500);res.end('Request failed')}
})
server.listen(port,'127.0.0.1',async()=>{
  console.log('StudyStack running at '+origin)
  if(process.argv.includes('--open')&&process.platform==='win32'){
    const {spawn}=await import('node:child_process')
    spawn('explorer.exe',[origin],{windowsHide:true}).on('error',()=>console.log('Open '+origin))
  }
})
