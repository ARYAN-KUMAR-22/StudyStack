// Only the published OSI lesson gets these figures. Lesson text never becomes executable HTML.
const OSI_ID='56fd7ace-d872-4257-8aba-b215ee26c017'
const layers=[
 ['Application','HTTP · DNS','What does the application request?','The browser requests a page using HTTP. DNS can help find the server first.'],
 ['Presentation','Encoding','How are bytes interpreted?','UTF-8 encodes characters. TLS protects the HTTP data in this example.'],
 ['Session','Dialogue','How is a conversation coordinated?','Peers can establish a dialogue and agree on checkpoints for resuming work.'],
 ['Transport','Segment','Which service receives the data?','TCP uses destination port 443 and delivers an ordered byte stream to the receiving process.'],
 ['Network','Packet','Where is the final destination?','The destination IP is the server. A router uses its forwarding table to select the next hop.'],
 ['Data Link','Frame','Who receives this hop?','On the first Ethernet link the laptop addresses its frame to the router’s local interface.'],
 ['Physical','Bits','How do the bits travel?','The interface encodes bits into signals for the physical medium.']
]
const routeSteps=[
 ['Laptop builds the packet','The browser sends protected HTTP data over TCP. The IP destination is the server.','None yet','64',62],
 ['First Ethernet link','The laptop sends a frame to the gateway. Its destination MAC belongs to the router, not the server.','Router · input','64',145],
 ['Router removes the frame','The router checks the frame, removes the link header and trailer, and looks up the destination IP.','Frame removed','64',228],
 ['Router forwards','The router reduces TTL by one, updates the IPv4 header checksum and builds a new frame on the outgoing link.','Server','63',228],
 ['Second Ethernet link','The new frame uses the router’s outgoing MAC as its source. The server is directly connected in this example.','Server','63',311],
 ['Server receives the data','The server removes the frame, processes the IP packet and passes the TCP bytes to the listening application.','Frame removed','63',394]
]
function addOsiVisuals(item,article){
 if(item?.lesson!==OSI_ID)return
 const figures=[
 ['The seven layers','layers'],
 ['Worked example','journey'],
 ['Encapsulation and decapsulation','wrap']
 ]
 const intro=document.createElement('figure')
 intro.className='osi-cover'
 intro.innerHTML='<img src="/osi-cover.png" alt="A mint laptop, a router and a server joined by two Ethernet cables" width="2172" height="724"><figcaption>One web request · Two links · One router</figcaption>'
 article.querySelector('h2').after(intro)
 const headings=[...article.querySelectorAll('h3')]
 for(const [prefix,kind] of figures){
   const figure=document.createElement('osi-figure')
   figure.setAttribute('kind',kind)
   const h=headings.find(x=>x.textContent.startsWith(prefix))
   if(h)h.after(figure)
   else article.append(figure)
 }
}
class OSIFigure extends HTMLElement{
 connectedCallback(){
  this.kind=this.getAttribute('kind')
  this.pos=0
  this.className='osi'
  if(this.kind==='layers'){
   this.innerHTML='<small>01 / Explore the stack</small><p>Select a layer to see its job.</p><div class="osi-stack">'+layers.map(([name,unit],i)=>'<button type="button" style="--h:'+(252-i*16)+'" data-layer="'+i+'"><b>'+(7-i)+'</b><strong>'+name+'</strong><span>'+unit+'</span></button>').join('')+'</div><div class="osi-info" aria-live="polite"></div>'
   this.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>this.layer(i))
   this.layer(4)
   return
  }
  const journey=this.kind==='journey'
  this.max=journey?5:4
  this.innerHTML='<small>'+(journey?'02 / A packet in transit':'03 / Build an Ethernet frame')+'</small>'+
   (journey?this.network():'<div class="osi-envelope"></div>')+
   '<div class="osi-ctrl"><button data-move="-1" aria-label="Previous step">←</button><button data-play>Play</button><button data-move="1" aria-label="Next step">→</button><span></span></div><div class="osi-info" aria-live="polite"></div>'
  this.querySelector('[data-play]').onclick=()=>this.timer?this.stop():this.play()
  this.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>{this.stop();this.pos+=Number(b.dataset.move);this.paint()})
  this.paint()
 }
 layer(i){
  this.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  this.querySelector('.osi-info').innerHTML='<strong>'+layers[i][2]+'</strong><div>'+layers[i][3]+'</div>'
 }
 network(){
 return `<svg class="osi-net" viewBox="0 0 456 147" role="img" aria-label="Two Ethernet links connect a laptop through a router to a server. A yellow dot follows the packet.">
 <g stroke="#8895bd" stroke-width="4"><path d="M62 77H394"/></g>
 <g fill="#bfc7ef" font-size="13" text-anchor="middle"><text x="145" y="52">Link A</text><text x="311" y="52">Link B</text></g>
 <g fill="#86ecd0"><rect x="32" y="54" width="60" height="42" rx="5"/><path d="M32 98h60l8 6H24Z"/><rect x="38" y="60" width="48" height="30" fill="#1b3651" rx="2"/></g>
 <g fill="#b7aaff"><rect x="193" y="61" width="70" height="34" rx="9"/><path stroke="#b7aaff" stroke-width="4" d="M201 64V40M255 64V40"/><path stroke="#342566" stroke-width="4" d="M202 86h6m5 0h6m5 0h6"/></g>
 <g fill="#90c6ff"><rect x="368" y="40" width="52" height="66" rx="6"/><path stroke="#24415f" stroke-width="10" d="M376 53h36M376 73h36M376 93h36"/></g>
 <g font-size="15" font-weight="600" fill="white" text-anchor="middle"><text x="62" y="130">Laptop</text><text x="228" y="130">Router</text><text x="394" y="130">Server</text></g>
 <g class="osi-dot"><circle cy="77" r="14" fill="#ffc346" opacity=".28"/><circle cy="77" r="8" fill="#ffbf39" stroke="white" stroke-width="2"/></g></svg>
 <div class="osi-fields"></div>`
 }
 paint(){
  const step=this.pos,info=this.querySelector('.osi-info')
  this.querySelector('.osi-ctrl span').textContent=(step+1)+' / '+(this.max+1)
  this.querySelector('[data-move="-1"]').disabled=step===0
  this.querySelector('[data-move="1"]').disabled=step===this.max
  this.querySelector('[data-play]').textContent=this.timer?'Pause':step===this.max?'Replay':'Play'
  if(this.kind==='journey'){
   const [name,details,mac,ttl,x]=routeSteps[step]
   this.querySelector('.osi-dot').style.transform='translateX('+x+'px)'
   this.querySelector('.osi-fields').innerHTML=[['Destination MAC',mac],['Destination IP','198.51.100.8'],['TCP port','443'],['IPv4 TTL',ttl]].map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')
   info.innerHTML='<strong>'+name+'</strong><div>'+details+'</div>'
  }else{
   const stages=[['Data',1000,'Start with 1,000 bytes of application payload.'],['TCP segment',1020,'TCP adds a 20-byte header, including the port numbers.'],['IPv4 packet',1040,'IPv4 adds a 20-byte header with source and destination IP addresses.'],['Ethernet frame',1058,'Ethernet adds a 14-byte header and a 4-byte frame check sequence (FCS).'],['Physical transmission',1058,'These 1,058 frame bytes represent 8,464 bits before physical encoding. This count excludes the preamble and start delimiter.']]
   let [name,n,details]=stages[step]
   let payload='<div class="osi-block data">Payload · 1,000 B</div>'
   for(let j=1;j<=Math.min(step,3);j++)payload='<div class="osi-block b'+j+'">'+['','TCP header · 20 B','IPv4 header · 20 B','Ethernet header · 14 B'][j]+payload+(j===3?'FCS · 4 B':'')+'</div>'
   this.querySelector('.osi-envelope').innerHTML=payload+(step===4?'<div class="osi-bits">Frame → 8,464 bits → signals</div>':'')
   info.innerHTML='<strong>'+name+' · '+n.toLocaleString('en-US')+' B</strong><div>'+details+'</div>'
  }
 }
 play(){
   if(this.pos===this.max)this.pos=0
   this.timer=setInterval(()=>{if(document.hidden)return;if(++this.pos===this.max)this.stop();this.paint()},3400)
   this.paint()
 }
 stop(){
   clearInterval(this.timer);this.timer=null
   const b=this.querySelector('[data-play]')
   if(b)b.textContent=this.pos===this.max?'Replay':'Play'
 }
 disconnectedCallback(){this.stop()}
}
customElements.define('osi-figure',OSIFigure)
