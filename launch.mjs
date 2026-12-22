import {createServer} from 'node:net'
const probe = port => new Promise((resolve,reject)=>{
  const socket=createServer()
  socket.once('error',err=>err.code==='EADDRINUSE'?resolve(false):reject(err))
  socket.listen(port,'127.0.0.1',()=>socket.close(()=>resolve(true)))
})
let port=Number(process.env.PORT||4174)
while(!await probe(port)) port++
process.env.PORT=String(port)
await import('./server.mjs')
