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
 if(item?.lesson==='72ad48b4-6421-4d56-99d9-16813c20b9ca')article.querySelector('h3')?.after(document.createElement('tcp-exchange'))
 if(item?.lesson==='53df1075-7fdd-43a8-a076-9a754d8eb3e2')article.querySelector('h3')?.after(document.createElement('socket-map'))
 if(item?.lesson==='e8f8013d-3372-4403-ada3-8f06b0d6131c')article.querySelector('h3')?.after(document.createElement('web-journey'))
 addNetworkLab(item,article)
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

// Branch labels are fixed course data. Explanations are read as text from the lesson.
const networkLabs = {
 "e8f8013d-3372-4403-ada3-8f06b0d6131c": [
  "Two lesson URLs",
  "Same origin?",
  "Share origin",
  "Different origin"
 ],
 "f81c0d44-a2c3-40e1-a625-4af5a9be5e10": [
  "JSON response",
  "What was sent?",
  "Content-Type",
  "Accept"
 ],
 "43dca776-ee43-4d13-9b3b-48aa75894d95": [
  "Repeat PATCH",
  "Sets fixed value?",
  "Same result",
  "Check operation"
 ],
 "369f9468-56c2-4fb8-9d55-921ac8771ced": [
  "POST completed",
  "Show result page?",
  "303 See Other",
  "Consider 307"
 ],
 "4a2b4d48-4beb-4fc7-8e91-b94492ee8d52": [
  "HTTPS works",
  "HTTP 403 received?",
  "Check permission",
  "Inspect failure"
 ],
 "8dcaee4c-53c6-4640-8c9c-24ef8ce55be2": [
  "Cookie present",
  "Session valid?",
  "Check access",
  "Sign in again"
 ],
 "31994cbd-e46f-4c6b-807f-49123507d5d9": [
  "Age 360 seconds",
  "Validator matches?",
  "Reuse with 304",
  "Fetch with 200"
 ],
 "b46fad8f-fc7f-45d6-afc5-ccb1d94833f7": [
  "Page resources",
  "URLs known now?",
  "Start together",
  "Wait for discovery"
 ],
 "10f82b65-37a7-45a6-a023-21771dfacfa9": [
  "Image missing",
  "Image returned 200?",
  "Check content",
  "Read status"
 ],
 "a7538749-62cc-411a-bccf-ea0d7eeeddcf": [
  "RTT 35 ms",
  "Connection ready?",
  "50 ms",
  "120 ms"
 ],
 "53df1075-7fdd-43a8-a076-9a754d8eb3e2": [
  "Student A",
  "Same remote pair?",
  "New local port",
  "Port may repeat"
 ],
 "4c868241-2589-456e-80c3-53b4daf90d9b": [
  "Port number",
  "At least 49152?",
  "Dynamic range",
  "Check lower range"
 ],
 "30d37d56-c7df-4fc4-9540-afa154be7b65": [
  "Web traffic",
  "TCP transport?",
  "Check HTTP version",
  "Consider QUIC"
 ],
 "291ad37d-a8d1-48f0-b2f5-a79424d2b429": [
  "Student A leaves",
  "Keep service open?",
  "Close socket A",
  "Stop accepting"
 ],
 "d8834c77-b010-4e10-8093-1075854e18f7": [
  "Pending votes",
  "Different peers?",
  "Save both tuples",
  "Use question IDs"
 ],
 "51be68fe-a235-49fa-9aa0-11000512b0f3": [
  "Port 8000",
  "Same family?",
  "Check listener",
  "Match address"
 ],
 "80bea89e-5850-482c-afcc-dc29e69255c3": [
  "Read until EOF",
  "Client half-closed?",
  "Finish reading",
  "Wait for input"
 ],
 "f94af88d-01c3-4976-8eb7-637d2d41461c": [
  "1000 bytes queued",
  "All accepted?",
  "Advance record",
  "Keep suffix"
 ],
 "3242d072-c0b9-48be-a978-3749fa21866e": [
  "No reply",
  "Connect succeeded?",
  "Inspect framing",
  "Inspect endpoint"
 ],
 "f225d69d-43b4-46cc-9e4c-31181b609c3d": [
  "Three TCP clients",
  "Include clients?",
  "Seven sockets",
  "Four sockets"
 ],
 "72ad48b4-6421-4d56-99d9-16813c20b9ca": [
  "SYN-ACK received",
  "Final ACK arrived?",
  "Both established",
  "Server waiting"
 ],
 "a356e9fe-e591-47ab-b49b-3758349e54fd": [
  "Two segments",
  "Both SYNs covered?",
  "Check ACK values",
  "Need confirmation"
 ],
 "e226026a-bbb8-4b3c-b0ba-6751dcdcbd81": [
  "Observation time",
  "ACK at server?",
  "Established",
  "SYN-RECEIVED"
 ],
 "65a35d5c-640e-4ccc-b02a-636b5357ed12": [
  "Client SEQ 4201",
  "120 data bytes?",
  "Next SEQ 4321",
  "Next SEQ 4201"
 ],
 "4cdfdd6e-7b1b-446d-9dfe-ec1af1a4fccd": [
  "Window 12000",
  "SYN flag present?",
  "Use 12000",
  "Apply scale"
 ],
 "dd262ae9-f937-4c4c-8afa-822e805e7b75": [
  "Final ACK lost",
  "Data sent soon?",
  "Data can confirm",
  "Server may retry"
 ],
 "e057986d-7e75-4407-818c-2c0e856c2d01": [
  "Elapsed time",
  "Client ready?",
  "70 ms",
  "95 ms at server"
 ],
 "b3a68247-04a1-45b5-af0a-b09f3bdf9af3": [
  "Browser error",
  "HTTP status seen?",
  "Inspect resource",
  "Check earlier steps"
 ],
 "5266dce6-1cca-4bd3-9351-4a5e6c0575ed": [
  "Client finished",
  "Server has data?",
  "Send response",
  "Send FIN too"
 ],
 "dab7e3a2-4c92-4f24-90d1-24638d88ac2f": [
  "ACK field 801",
  "Server ISN 800?",
  "Matches SYN",
  "Recheck trace"
 ],
 "ed47e091-5eb6-4c31-b2cf-b7ccf9f0130d": [
  "Whiteboard update",
  "Each change needed?",
  "Reliable stream",
  "Fresh snapshot"
 ],
 "9137b58c-8a27-4e24-9165-1b7aa6400075": [
  "Length says 6",
  "Six bytes ready?",
  "Emit record",
  "Keep buffering"
 ],
 "b09a5980-bc7a-4990-ba86-9720bff96f85": [
  "100 transport bytes",
  "UDP datagram?",
  "Subtract 8",
  "Read TCP offset"
 ],
 "2c46dd74-90d0-4812-9763-7f1bec549322": [
  "Reply to port 51001",
  "Transport is TCP?",
  "Compare endpoints",
  "Use UDP socket"
 ],
 "85a07dc0-9402-49fd-b2c8-052fb626e792": [
  "Update 2 arrives",
  "Depends on history?",
  "Restore order",
  "Keep update 3"
 ],
 "88388f02-e29f-462c-a9f9-8ca08d46646a": [
  "Five requests",
  "Reuse TCP?",
  "435 ms",
  "675 ms"
 ],
 "b3d03848-839a-43b1-90e8-215593de4224": [
  "160 audio bytes",
  "IPv4 plus UDP?",
  "188 IP bytes",
  "Check headers"
 ],
 "098b8540-a6cc-4d16-8748-1dc2f9a6baf9": [
  "Outstanding data",
  "rwnd below cwnd?",
  "Receiver limit",
  "Path limit"
 ],
 "6308b1f9-29bb-4525-933e-5dde3b5954bf": [
  "UDP underneath",
  "QUIC streams?",
  "Stream recovery",
  "Check upper layer"
 ],
 "45fb2a33-09ed-4585-b7eb-95935d7fb1fb": [
  "Note uploaded",
  "Receipt received?",
  "Inspect receipt",
  "Check save state"
 ],
 "c1d09d90-5db9-4248-b990-65050c09b4eb": [
  "New lease",
  "Default route set?",
  "Remote path",
  "Local only"
 ],
 "7526c2ae-8a4b-4ff0-aa5f-12bb94354c7f": [
  "Client request",
  "Server B named?",
  "B handles request",
  "Check server ID"
 ],
 "05c4d86e-fc2f-4978-a865-8645eedbbcd0": [
  "Option 6",
  "Length is 8?",
  "Two addresses",
  "Check length"
 ],
 "8733a9c6-2a0d-4de1-843f-a209a6e63c80": [
  "Original lease",
  "Renewed at 11:30?",
  "Still bound",
  "Rebinding"
 ],
 "66031efd-0103-441b-a91b-30ca329bba88": [
  "Address rejected",
  "Server sent it?",
  "DHCPNAK",
  "DHCPDECLINE"
 ],
 "f68073ea-ba69-44d2-af16-d670acb32b45": [
  "VLAN 30 fails",
  "VLAN 20 works?",
  "Check VLAN 30",
  "Check shared path"
 ],
 "43e216c6-c320-4ebd-adf4-2c3f413a7b5a": [
  "12 arrivals",
  "4 leases freed?",
  "Exactly enough",
  "Short by four"
 ],
 "e6f040ef-2e54-44c5-b35c-bc27a269b74d": [
  "Global address",
  "Default router known?",
  "Check onward path",
  "Inspect RAs"
 ],
 "7f78ff1f-8e5d-4346-94eb-1244237c4c33": [
  "No client offer",
  "Server saw request?",
  "Check server reply",
  "Trace delivery"
 ],
 "e5d2478c-6ec9-4338-8b15-5fcda6426473": [
  "240 active clients",
  "Lease is 8 hours?",
  "60 per hour",
  "120 per hour"
 ],
 "08ce0276-fe84-4a63-a74c-8bae461aad5b": [
  "Second URL",
  "Same host name?",
  "Reuse name data",
  "Resolve new name"
 ],
 "70766616-4abb-44d3-8639-e6ed438d00a5": [
  "Name below cs",
  "Child delegated?",
  "Ask child servers",
  "Stay in parent"
 ],
 "4787552f-c110-4495-a1c0-ebb6932d6bf5": [
  "New owner name",
  "Other data needed?",
  "Use direct records",
  "Alias possible"
 ],
 "447f4d72-a245-4cb5-ae1d-a7dde26734f7": [
  "New A query",
  "Child NS cached?",
  "Ask child directly",
  "Follow referrals"
 ],
 "c207b127-da6f-43e4-872b-fef2892c00b9": [
  "No AAAA answer",
  "Name exists?",
  "NODATA",
  "NXDOMAIN"
 ],
 "b136950a-72a9-488a-8db5-f02b03759ac3": [
  "Same DNS name",
  "Request IPv6?",
  "Type AAAA",
  "Type A"
 ],
 "db8b4a37-fffc-481c-9af9-5d2d8bd6d5a1": [
  "UDP response",
  "TC set?",
  "Retry over TCP",
  "Inspect response"
 ],
 "195dad56-b5b6-436b-8d39-9389c31e3db3": [
  "SRV targets",
  "Priority 10 usable?",
  "Choose a or b",
  "Consider c"
 ],
 "5e89cf38-06c7-4df9-8b1f-c2a4d67303ed": [
  "Alias returned",
  "Target resolved?",
  "Check application",
  "Check target"
 ],
 "286acdfb-5ed7-456f-986d-a0bbd54ed824": [
  "Old answer",
  "TTL still valid?",
  "Wait for expiry",
  "Check source"
 ],
 "74e6be38-9690-405a-a81b-ba54bf1f8eac": [
  "First octet",
  "Lowest bit set?",
  "Group address",
  "Individual"
 ],
 "1c1973a7-d63b-439a-8ca5-25b06d20a912": [
  "Switch input",
  "All FF destination?",
  "Broadcast",
  "Inspect address"
 ],
 "2e637c5d-b853-4f01-93f2-a0c0dbcdf6f5": [
  "Next-hop IP",
  "Usable cache hit?",
  "Send frame",
  "Resolve first"
 ],
 "c211d15f-557b-4c98-b298-6786d4842732": [
  "Value 0x0800",
  "Outer EtherType?",
  "IPv4 payload",
  "Check inner type"
 ],
 "8971aa36-6500-4d80-8310-a9ddca55deb6": [
  "Destination IP",
  "Directly on-link?",
  "Resolve peer",
  "Resolve gateway"
 ],
 "1ebc1aa0-6adf-4e8e-960b-7b79c27fbb3b": [
  "B changes desks",
  "Same adapter?",
  "Update port",
  "Check mapping"
 ],
 "c8ba9d73-8d02-4d9c-bf98-149140fc2744": [
  "Empty cache row",
  "Peer used recently?",
  "Check route",
  "May be normal"
 ],
 "ab83cb47-e480-4d93-ae42-0d22cfc900b7": [
  "Target .50",
  "Sender 0.0.0.0?",
  "Probe pattern",
  "Compare IPs"
 ],
 "e0af3244-a30c-4b52-9147-71a458bb4801": [
  "Next-hop address",
  "IPv6 address?",
  "Use NDP",
  "Use ARP"
 ],
 "1783ff4c-0394-4c4f-b32e-6c687c750006": [
  "Two Ethernet links",
  "Both caches ready?",
  "Two frames",
  "Add ARP traffic"
 ],
 "78c9a03a-b0da-4854-a122-4a888de7aec8": [
  "10.73.192.0/19",
  "Aligned on 64?",
  "Keep start",
  "Move earlier"
 ],
 "15e4ccfc-054a-452f-ba96-cfe73d5d6193": [
  "Subnet label 12",
  "Zero-based?",
  "Multiply 12",
  "Multiply 11"
 ],
 "bb227bf1-0edc-40db-bead-92490f9d6178": [
  "LAN demand",
  "Fits in /26?",
  "Retain plan",
  "Resize LANs"
 ],
 "9b829432-70ca-43b4-ae05-229de68f1090": [
  "Training /25",
  "Sibling free?",
  "Expand in place",
  "Plan migration"
 ],
 "f7a015c9-7bec-4eef-8054-5979c0545f1c": [
  "Two /23s",
  "Same /22 parent?",
  "Merge to /22",
  "Keep both"
 ],
 "2b3939cf-176b-4c2f-a0fb-6a0b7265690d": [
  "Start at .80",
  "End at least .95?",
  "Use /28",
  "Shrink block"
 ],
 "ea4a7f66-6be0-4373-b153-f9008eb802e4": [
  "10.36.10.151",
  "Host route present?",
  "Special host",
  "Check /25"
 ],
 "b3056746-2b3c-4fc3-8582-f4970697f986": [
  ".96 through .159",
  "One aligned /26?",
  "Use as one",
  "Split range"
 ],
 "1c06b918-3b4f-4521-931c-94ff0a25891f": [
  "Campus IDs",
  "Aligned pair?",
  "Use /47",
  "Keep two /48s"
 ],
 "c9680bbe-650f-4f42-aa5d-b8a250065f86": [
  "Proposed /26",
  "64 addresses?",
  "Check alignment",
  "Recount"
 ],
 "eab03f83-5034-4486-b406-cd42397a598c": [
  "IPv4 input",
  "Four valid octets?",
  "Read prefix",
  "Fix notation"
 ],
 "54d8d425-12fa-4e8d-9aac-4ead76ba07b0": [
  "172.x address",
  "Second octet 16–31?",
  "Private range",
  "Outside block"
 ],
 "088c2e93-dbc3-4aad-b72c-66773528f5c0": [
  "Address problem",
  "Prefix supplied?",
  "Apply CIDR",
  "Read wording"
 ],
 "7151167e-dd4a-4d84-9793-c9ca7b5131c4": [
  "Candidate IP",
  "All host bits equal?",
  "Reserved end",
  "Usable host"
 ],
 "24c3ad61-2589-4b4f-ace0-53a2c0742f7b": [
  "Six labs",
  "At most 126 each?",
  "Keep /25",
  "Replan block"
 ],
 "c9df8fb6-8049-4322-9a99-049fe597ffe1": [
  "New /28",
  "Start aligned?",
  "Check overlap",
  "Round down"
 ],
 "46877115-605d-4929-b874-df435215431d": [
  "B at .90/26",
  "A inside .64–127?",
  "Direct reply",
  "Needs route"
 ],
 "20c17813-4f42-4bd2-96f6-db9fddc65e94": [
  "Fourth group",
  "Starts with ab2?",
  "Engineering",
  "Other block"
 ],
 "2992f29a-703a-4d4b-b370-5aa956c1d4db": [
  "Laptop demand",
  "46 or fewer?",
  "Pool fits",
  "Need capacity"
 ],
 "7d9ce0ed-7ba5-4b95-9fa0-a4dfd2396862": [
  "62 computers",
  "Gateway counted?",
  "Use /26",
  "Use /25"
 ],
 "56fd7ace-d872-4257-8aba-b215ee26c017": [
  "Browser",
  "Response received?",
  "Read status",
  "Trace path"
 ],
 "f7d7eb7f-e960-4fe9-99ec-91df3fbc7236": [
  "8 MB clip",
  "Fast enough?",
  "Stream now",
  "Build buffer"
 ],
 "a69da2cc-2817-405c-8ed3-5ee5a43d1b29": [
  "Frame from A",
  "B in table?",
  "One port",
  "Flood VLAN"
 ],
 "34d1fc7f-a7a1-40a1-85d2-5355d85a3250": [
  "IP packet",
  "Specific route?",
  "Use /28",
  "Use default"
 ],
 "39b50742-01d8-4eea-a493-4eba4ab8d107": [
  "TCP bytes",
  "Gap filled?",
  "Advance ACK",
  "Hold ACK"
 ],
 "82fc7a2d-cbd6-4dff-8e29-ba39da7465b5": [
  "Page 6",
  "Save confirmed?",
  "Next page",
  "Check state"
 ],
 "0fca3a0c-abfd-4f33-86f6-7d15679ec085": [
  "UTF-8 bytes",
  "Complete unit?",
  "Show symbol",
  "Wait for bytes"
 ],
 "1c3df2a9-9bde-4e3b-8e43-ac3d0cce4c91": [
  "Saved page",
  "Same ETag?",
  "Reuse body",
  "Replace body"
 ],
 "8fdb8984-9fd1-4df3-b234-3b45a0f676fc": [
  "Lab request",
  "Fits a /27?",
  "Reserve 32",
  "Reserve 64"
 ],
 "cc67dbad-9de4-4050-ae71-c5ff6a836a18": [
  "1480 B packet",
  "Fits tunnel?",
  "Forward intact",
  "Report limit"
 ],
 "4b900574-111b-4b52-b4e0-6e5f858228d5": [
  "Audio packet",
  "Before deadline?",
  "Play sample",
  "Conceal gap"
 ],
 "46146dee-aaf7-4525-a53d-fc19f63f2a3e": [
  "Lease timer",
  "Server replies?",
  "Renew lease",
  "Rebind later"
 ],
 "de95dd56-7ab4-423e-bfef-57cfc5b9795a": [
  "TCP reply",
  "Mapping exists?",
  "Deliver inside",
  "No translation"
 ],
 "f05b6237-6b6f-4117-aab3-5752cf2febd2": [
  "Frame 4 lost",
  "Buffer later frames?",
  "Repeat 4",
  "Repeat 4–7"
 ],
 "f1df7420-449d-49ff-acac-b81b88abd90c": [
  "Download",
  "Correct bytes?",
  "Inspect viewer",
  "Check transfer"
 ],
 "d818a37e-3a12-4712-b9e1-c318550c7cd1": [
  "Captured frame",
  "Remote subnet?",
  "Gateway MAC",
  "Peer MAC"
 ],
 "9119a0a1-d4e3-4e59-8152-b80970f67115": [
  "Sensor data",
  "Every byte needed?",
  "TCP stream",
  "UDP updates"
 ],
 "e757dfd2-d944-4577-ad56-ed3721cf2e72": [
  "Link symptom",
  "Frames visible?",
  "Inspect frames",
  "Inspect signal"
 ],
 "e884027a-af20-4163-a2a9-2250471048dc": [
  "Next request",
  "Connection ready?",
  "Reuse stream path",
  "Open connection"
 ],
 "c189fcde-35e4-4133-9b9e-b03d5b9e6f46": [
  "IPv4 header",
  "Protocol is 17?",
  "Parse UDP",
  "Check protocol"
 ],
 "2a06d4c2-7bda-4692-bf06-efad0ba14f17": [
  "Quiz retry",
  "Already stored?",
  "Return receipt",
  "Commit once"
 ],
 "c1ed0843-9d9b-433e-b754-af200fcd2600": [
  "Zero groups",
  "Longest tie?",
  "First run",
  "Longest run"
 ],
 "1bff6442-ef0a-459d-a7e4-f507840836a5": [
  "FIN received",
  "More to send?",
  "Send reply",
  "Close locally"
 ],
 "dda1aa8c-2220-4005-9f2b-c18133c25963": [
  "Name query",
  "Record fresh?",
  "Use cache",
  "Ask resolver"
 ],
 "4257aaaf-f0cc-4ad7-afa1-e567bb75fa0b": [
  "Probe packet",
  "TTL exhausted?",
  "Time Exceeded",
  "Forward probe"
 ],
 "cc0a17cb-7101-48dc-b96b-caf4d9defad9": [
  "ACK stream",
  "Loss by timeout?",
  "Restart slowly",
  "Grow window"
 ],
 "0b42fa67-64c4-4bb9-83b5-d35b844961bd": [
  "Two prefixes",
  "Aligned pair?",
  "Advertise /23",
  "Keep separate"
 ]
}
function addNetworkLab(item,article){
 const labels=networkLabs[item?.lesson]
 if(!Array.isArray(labels)) return
 const header=[...article.querySelectorAll('h3')].find(h=>h.textContent.startsWith('Decision lab'))
 if(!header)return
 const nodes=[]
 for(let el=header.nextElementSibling;el && el.tagName!=='H3';el=el.nextElementSibling){
   if(el.textContent.trim())nodes.push(el.textContent.trim())
 }
 const lab=document.createElement('network-lab')
 lab.labels=labels
 lab.notes=nodes
 header.after(lab)
}
class NetworkLab extends HTMLElement{
 connectedCallback(){
  if(!this.labels)return
  const [start,question,yes,no]=this.labels
  const root=this.shadowRoot||this.attachShadow({mode:'open'})
  root.innerHTML=`<style>
  :host{display:block;background:var(--paper);border:1px solid var(--line);border-radius:18px;margin:14px 0 20px;overflow:hidden;color:var(--ink);font:15px/1.5 system-ui}
  .top,nav{display:flex;gap:6px;align-items:center;padding:12px;flex-wrap:wrap}
  .top{justify-content:space-between;font-size:12px;color:var(--green);font-weight:700;letter-spacing:1px}
  svg{display:block;width:100%;max-width:510px;margin:auto}
  .plot{background:radial-gradient(var(--line) .9px,transparent 1px) center/14px 14px;border-block:1px solid var(--line)}
  text{font-size:13px;fill:var(--ink);text-anchor:middle;font-weight:600}
  .node{fill:var(--paper);stroke:var(--line);stroke-width:1.6}
  .hot .node{fill:var(--soft);stroke:var(--green)}
  .edge{fill:none;stroke:var(--line);stroke-width:2.6;stroke-linejoin:round}
  .on{stroke:var(--green);stroke-dasharray:6 4}
  button{border:1px solid var(--line);background:var(--paper);color:var(--ink);font:600 13px system-ui;cursor:pointer;border-radius:10px;padding:9px 12px;min-height:38px}
  button[aria-pressed=true],.play{background:var(--green);color:var(--paper)}
  button:disabled{opacity:.45;cursor:default}
  button:focus-visible{outline:3px solid #c58b29}
  output{display:block;margin:0 14px 16px;font-size:14px;line-height:1.6}
  .play{margin-left:auto}
  .running .on{animation:flow 1s linear infinite}
  @keyframes flow{to{stroke-dashoffset:-20}}
  @media(prefers-reduced-motion:reduce){.running .on{animation:none}}
  </style>
  <div class="top"><span>DECISION LAB</span><span class="count"></span></div>
  <div class="plot"><svg viewBox="0 0 360 252" role="img" aria-label="Decision flowchart">
    <path class="edge" d="M180 46V74"/>
    <path class="edge" d="M78 114H56V195"/>
    <path class="edge" d="M282 114H304V195"/>
    <g><rect class="node" x="90" y="10" width="180" height="36" rx="18"/><text x="180" y="33"></text></g>
    <g><path class="node" d="M180 74 288 114 180 154 72 114Z"/><text x="180" y="119"></text></g>
    <g><rect class="node" x="5" y="195" width="169" height="45" rx="10"/><text x="89" y="222"></text></g>
    <g><rect class="node" x="186" y="195" width="169" height="45" rx="10"/><text x="270" y="222"></text></g>
    <text x="86" y="174">Yes</text><text x="276" y="174">No</text>
    <path fill="var(--green)" d="M175 65h10l-5 8zM51 186h10l-5 8zM299 186h10l-5 8z"/>
    <g class="packet"><circle r="13" fill="#f6b947" stroke="#a76010"/><path d="M-7 -5H7V5H-7ZM-7 -5L0 1 7 -5" stroke="#422c0e" stroke-width="1.6" fill="none"/></g>
  </svg></div>
  <nav aria-label="Flowchart controls"><button>Yes</button><button>No</button><button>Back</button><button>Next</button><button class="play">Play</button></nav>
  <output aria-live="polite"></output>`
  const all=s=>[...root.querySelectorAll(s)]
  const [y,n,back,next,play]=all('button')
  const packet=root.querySelector('.packet')
  all('g text').forEach((t,i)=>{t.textContent=this.labels[i];if(t.textContent.length>18){t.setAttribute('textLength',145);t.setAttribute('lengthAdjust','spacingAndGlyphs')}})
  root.querySelector('svg').setAttribute('aria-label',start+'. '+question+' Yes, '+yes+'. No, '+no)
  let branch=0,step=0
  const paint=()=>{
   root.querySelector('.count').textContent='STEP '+(step+1)+' / 3'
   y.setAttribute('aria-pressed',branch===0)
   n.setAttribute('aria-pressed',branch===1)
   back.disabled=step===0
   next.disabled=step===2
   play.textContent=this.timer?'Pause':step===2?'Replay':'Play'
   root.querySelector('.plot').classList.toggle('running',!!this.timer)
   all('.edge').forEach((el,i)=>el.classList.toggle('on',i===0||i===branch+1))
   all('svg g:not(.packet)').forEach((g,i)=>g.classList.toggle('hot',i===(step===2?2+branch:step)))
   const xy=[[180,47],[180,74],branch?[304,195]:[56,195]][step]
   const dest='translate('+xy[0]+'px,'+xy[1]+'px)'
   packet.getAnimations().forEach(a=>a.cancel())
   const old=packet.style.transform
   packet.style.transform=dest
   if(old&&old!==dest&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
     const via=branch?[304,114]:[56,114]
     const path=[old,dest]
     if(step===2)path.splice(1,0,'translate(180px,114px)','translate('+via[0]+'px,114px)')
     packet.animate(path.map(transform=>({transform})),{duration:700,easing:'ease-in-out'})
   }
   root.querySelector('output').textContent=step===1?question+' Choose Yes or No, then select Next.':this.notes[step===0?0:2+branch]||this.labels[step===0?0:2+branch]
  }
  const move=i=>{this.stop();step=i;paint()}
  y.onclick=()=>{branch=0;move(1)}
  n.onclick=()=>{branch=1;move(1)}
  back.onclick=()=>move(step-1)
  next.onclick=()=>move(step+1)
  play.onclick=()=>{
   if(this.timer)return move(step)
   if(step===2)step=0
   this.timer=setInterval(()=>{if(document.hidden)return;if(++step===2)this.stop();paint()},4200)
   paint()
  }
  paint()
 }
 stop(){clearInterval(this.timer);this.timer=null}
 disconnectedCallback(){this.stop()}
}
customElements.define('network-lab',NetworkLab)

class TCPExchange extends HTMLElement {
 connectedCallback(){
  this.stop()
  const root=this.shadowRoot||this.attachShadow({mode:'open'})
  const steps=[
   ['CLOSED','LISTEN','The client starts at 1000. The server starts at 7000. Press Play or Next to follow the exchange.'],
   ['SYN-SENT','LISTEN','The client sends SYN. Its next sequence number is 1001. The server has yet to receive the request.'],
   ['SYN-SENT','SYN-RECEIVED','The server acknowledges 1001 and sends its own SYN at sequence 7000.'],
   ['ESTABLISHED','SYN-RECEIVED','The client receives SYN-ACK and sends ACK 7001. The final confirmation is travelling to the server.'],
   ['ESTABLISHED','ESTABLISHED','The server accepts the ACK. The next data bytes start at 1001 for the client and 7001 for the server.']
  ]
  const messages=[['SYN','SEQ 1000'],['SYN-ACK','SEQ 7000 · ACK 1001'],['ACK','SEQ 1001 · ACK 7001']]
  root.innerHTML=`<style>
  :host{display:block;margin:16px 0;background:var(--paper);color:var(--ink);border:1px solid var(--line);border-radius:18px;overflow:hidden;font:14px/1.55 system-ui}
  header,nav{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;gap:6px;flex-wrap:wrap}
  header{font-size:12px;letter-spacing:1px;font-weight:700;color:var(--green)}
  svg{display:block;width:100%;max-width:520px;margin:auto;font-weight:600;fill:var(--ink);text-anchor:middle}
  .msg{opacity:.34}.past,.now{opacity:1}.now{fill:var(--green)}
  .now rect{stroke:var(--green)}.now circle{display:block}.msg:not(.now) circle{display:none}
  output{display:block;padding:12px 16px;min-height:4.7em;background:var(--soft)}
  button{background:var(--paper);color:var(--ink);border:1px solid var(--line);border-radius:10px;font:600 14px system-ui;padding:9px 13px;cursor:pointer}
  button:last-child{background:var(--green);color:var(--paper);margin-left:auto}button:disabled{opacity:.4;cursor:default}
  </style>
  <header>TCP CONNECTION <span></span></header>
  <svg viewBox="0 0 360 302" role="img" aria-label="Client sends SYN, server returns SYN-ACK, client confirms with ACK. Time runs downwards.">
  <path d="M43 54V289M317 54V289" stroke="var(--dim)" stroke-dasharray="3 5"/>
  <text x="80" y="18">Client · 51000</text><text x="280" y="18">Server · 443</text>
  <g font-size="11" fill="var(--green)"><text class="client" x="80" y="40"></text><text class="server" x="280" y="40"></text></g>
  ${messages.map(([flag,seq],i)=>`<g class="msg" transform="translate(0 ${54+80*i})">
   <rect x="80" y="0" width="200" height="44" rx="10" fill="var(--soft)"/>
   <text x="180" y="17">${flag}</text><text x="180" y="34" font-size="12">${seq}</text>
   <g transform="${i===1?'translate(360 0) scale(-1 1)':'translate(0 0)'}">
    <path d="M43 58H312" stroke="var(--green)" stroke-width="2.5"/><path d="M317 58l-12 -7v14Z" fill="var(--green)"/>
    <circle cx="180" cy="58" r="7" fill="#ffbd48" stroke="#915600"/>
   </g></g>`).join('')}
  </svg>
  <output aria-live="polite"></output>
  <nav aria-label="Connection playback"><button>Back</button><button>Next</button><button>Play</button></nav>`
  let i=0
  const [back,next,play]=root.querySelectorAll('button')
  const draw=()=>{
   const [a,b,detail]=steps[i]
   root.querySelector('span').textContent=i+' / 4'
   root.querySelector('.client').textContent=a
   root.querySelector('.server').textContent=b
   root.querySelector('output').textContent=detail
   back.disabled=i===0
   next.disabled=i===4
   play.textContent=this.timer?'Pause':i===4?'Replay':'Play'
   root.querySelectorAll('.msg').forEach((g,n)=>{
    g.classList.toggle('now',n+1===i)
    g.classList.toggle('past',n+1<i)
    const dot=g.querySelector('circle')
    dot.getAnimations().forEach(a=>a.cancel())
    if(i===n+1&&this.timer&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
     dot.animate([{transform:'translateX(-137px)'},{transform:'translateX(130px)'}],{duration:3100,fill:'forwards'})
   })
  }
  const move=n=>{this.stop();i=n;draw()}
  back.onclick=()=>move(i-1)
  next.onclick=()=>move(i+1)
  play.onclick=()=>{
   if(this.timer)return move(i)
   if(i===4||i===0)i=1
   this.timer=setInterval(()=>{if(document.hidden)return;if(++i===4)this.stop();draw()},3200)
   draw()
  }
  draw()
 }
 stop(){clearInterval(this.timer);this.timer=null}
 disconnectedCallback(){this.stop()}
}
customElements.define('tcp-exchange',TCPExchange)

class SocketMap extends HTMLElement {
 connectedCallback(){
  const root=this.shadowRoot||this.attachShadow({mode:'open'})
  root.innerHTML=`<style>
  :host{display:block;background:var(--paper);border:1px solid var(--line);border-radius:18px;color:var(--ink);font:14px/1.5 system-ui;margin:16px 0;overflow:hidden}
  nav{display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:12px}
  button{font:600 13px system-ui;background:var(--paper);color:var(--ink);padding:10px 12px;border:1px solid var(--line);border-radius:10px;cursor:pointer}
  button[aria-pressed=true],.send{background:var(--green);color:var(--paper)}.send{margin-left:auto}
  button:focus-visible{outline:3px solid #c58b29}
  svg{width:100%;max-width:540px;margin:auto;display:block;fill:var(--ink);font-weight:600;text-anchor:middle}
  .path{fill:none;stroke:var(--line);stroke-width:2}
  rect{fill:var(--paper);stroke:var(--line)}
  .chosen rect{fill:var(--soft);stroke:var(--green)}
  .chosen .path{stroke:var(--green);stroke-width:3}
  .small{font-size:11px;font-weight:500}
  output{display:block;padding:14px;background:var(--soft)}
  </style>
  <nav aria-label="Select a TCP connection"><button>Student A</button><button>Student B</button><button class="send">Send reply</button></nav>
  <svg viewBox="0 0 380 242" role="img" aria-label="Two clients using local port 51000 connect to separate accepted sockets sharing server port 443">
  <text x="79" y="24">Clients</text><text x="301" y="24">TCP server</text>
  <text class="small" x="79" y="42">Different IP addresses</text><text class="small" x="301" y="42">203.0.113.8:443</text>
  ${['A','B'].map((s,i)=>`<g class="lane" transform="translate(0 ${58+90*i})">
   <rect x="7" width="144" height="70" rx="12"/>
   <text x="79" y="27">Student ${s}</text><text x="79" y="49" class="small">192.0.2.${10+i}:51000</text>
   <path class="path" d="M151 35H229"/>
   <rect x="229" width="144" height="70" rx="12"/>
   <text x="301" y="27">Socket ${s}</text><text x="301" y="49" class="small">Peer 192.0.2.${10+i}</text>
   <circle cx="190" cy="35" r="8" stroke="#835115" fill="#ffc454"/>
   </g>`).join('')}
  </svg><output aria-live="polite"></output>`
  let active=0,reply=false
  const [a,b,send]=root.querySelectorAll('button')
  const draw=()=>{
   const name=active?'B':'A',ip='192.0.2.'+(10+active)
   a.setAttribute('aria-pressed',active===0)
   b.setAttribute('aria-pressed',active===1)
   send.textContent=reply?'Send request':'Send reply'
   root.querySelector('output').textContent=reply?
    'Reply from 203.0.113.8:443 to '+ip+':51000. Socket '+name+' already knows its peer.':
    'Request from '+ip+':51000 to 203.0.113.8:443. The client IP distinguishes this connection from the other one.'
   root.querySelectorAll('.lane').forEach((lane,i)=>{
    lane.classList.toggle('chosen',i===active)
    const dot=lane.querySelector('circle')
    dot.getAnimations().forEach(animation=>animation.cancel())
    dot.style.display=i===active?'':'none'
    const end=reply?-30:30
    dot.style.transform='translateX('+end+'px)'
    if(i===active&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
     dot.animate([{transform:'translateX('+(-end)+'px)'},{transform:dot.style.transform}],{duration:1050,easing:'ease-in-out'})
   })
  }
  a.onclick=()=>{active=0;reply=false;draw()}
  b.onclick=()=>{active=1;reply=false;draw()}
  send.onclick=()=>{reply=!reply;draw()}
  draw()
 }
}
customElements.define('socket-map',SocketMap)

class WebJourney extends HTMLElement {
 connectedCallback(){
  this.stop()
  const root=this.shadowRoot||this.attachShadow({mode:'open'})
  root.innerHTML=`<style>
  :host{display:block;background:var(--paper);border:1px solid var(--line);border-radius:18px;overflow:hidden;color:var(--ink);font:14px/1.55 system-ui;margin:16px 0}
  nav{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:12px}
  button{background:var(--paper);color:var(--ink);font:600 14px system-ui;cursor:pointer;border-radius:10px;border:1px solid var(--line);padding:9px 12px}
  button[aria-pressed=true],.play{background:var(--green);color:var(--paper)}
  button:disabled{opacity:.4;cursor:default}button:focus-visible{outline:3px solid #c58b29}
  span,.play{margin-left:auto}span{color:var(--green);font-weight:600}
  svg{width:100%;max-width:510px;margin:auto;display:block;fill:var(--ink);font-weight:600;text-anchor:middle}
  .wire{stroke:var(--dim);stroke-dasharray:4 5;stroke-width:2}
  .secure .wire{stroke:var(--green);stroke-width:5;stroke-dasharray:none}
  output{display:block;padding:14px;background:var(--soft);min-height:5em}
  small{display:block;padding:0 14px 12px;color:var(--dim)}
  </style>
  <nav aria-label="Protocol"><button>HTTP</button><button>HTTPS</button><span></span></nav>
  <svg viewBox="0 0 360 168" role="img" aria-label="Browser and server exchanging HTTP/1.1 messages">
   <g fill="var(--soft)" stroke="var(--green)" stroke-width="1.6">
    <rect x="9" y="30" width="74" height="65" rx="9"/><path d="M9 48H83M18 39h5m5 0h5m5 0h5M29 71l-7 6 7 6m33-12 7 6-7 6"/>
    <rect x="277" y="30" width="74" height="65" rx="9"/><path d="M277 52h74m-74 21h74M288 41h22m-22 22h22m-22 21h22"/>
    <circle cx="338" cy="41" r="3"/><circle cx="338" cy="63" r="3"/><circle cx="338" cy="84" r="3"/>
   </g>
   <text x="46" y="116">Browser</text><text class="port" x="314" y="116"></text>
   <path class="wire" d="M83 63H277"/>
   <text class="stage" x="180" y="28" font-size="13"></text>
   <g class="packet"><rect x="166" y="52" width="28" height="22" rx="5" fill="#ffc454" stroke="#925816"/>
    <path class="icon" stroke="#57320a" stroke-width="1.8" fill="none"/></g>
   <text class="channel" x="180" y="95" font-size="11"></text>
   <text class="url" x="180" y="151" font-size="13"></text>
  </svg>
  <output aria-live="polite"></output>
  <nav aria-label="Journey controls"><button>Back</button><button>Next</button><button class="play">Play</button></nav>
  <small>HTTP/1.1 · 40 ms round trip · 10 ms server work · DNS cached · Full TLS 1.3 setup for HTTPS. Playback is slowed for study.</small>`
  const [http,https,back,next,play]=root.querySelectorAll('button')
  const el=s=>root.querySelector(s)
  let secure=true,i=0,steps
  const draw=()=>{
   const base=secure?80:40
   steps=[
    ['Start',0,'The browser already knows the address. Compare the same lesson with each scheme.',0],
    ['TCP connected',40,'TCP has opened a connection to port '+(secure?'443. The browser must still complete TLS.':'80. The browser can now send the HTTP request.'),1],
    ...(secure?[['TLS ready',80,'The browser checks the server identity and establishes a protected channel. This example uses a full TLS 1.3 handshake.',1]]:[]),
    ['GET /lessons/11',base+20,'The request reaches the server. '+(secure?'The browser and server can read the path. TLS protects it on the link.':'The request crosses this link in cleartext.'),2],
    ['200 OK',base+50,'After 10 ms of processing and 20 ms of return travel, the first response byte arrives. '+(secure?'TLS protects the response as well.':'The response is also cleartext.'),3]
   ]
   const [title,ms,note,way]=steps[i],protectedLink=secure&&i>=2
   http.setAttribute('aria-pressed',!secure)
   https.setAttribute('aria-pressed',secure)
   back.disabled=i===0
   next.disabled=i===steps.length-1
   play.textContent=this.timer?'Pause':next.disabled?'Replay':'Play'
   el('span').textContent=ms+' ms'
   el('.port').textContent='Port '+(secure?443:80)
   el('.url').textContent=(secure?'https':'http')+'://study.example/lessons/11'
   el('.stage').textContent=title
   el('svg').classList.toggle('secure',protectedLink)
   el('.channel').textContent=protectedLink?'TLS protected':i?'No TLS yet':'No connection'
   if(!secure&&i)el('.channel').textContent='Cleartext'
   el('output').textContent=title+' · '+ms+' ms. '+note
   el('.icon').setAttribute('d',protectedLink?'M174 62h12v7h-12Z M176 62v-2a4 4 0 0 1 8 0v2':'M171 58l9 7 9-7')
   const p=el('.packet')
   p.getAnimations().forEach(a=>a.cancel())
   p.style.display=way?'':'none'
   const path=(way===1?[-81,81,-81]:way===2?[-81,81]:[81,-81]).map(x=>({transform:'translateX('+x+'px)'}))
   p.style.transform=path.at(-1).transform
   if(way&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    p.animate(path,{duration:way===1?1600:900,easing:'ease-in-out'})
  }
  const move=n=>{this.stop();i=n;draw()}
  http.onclick=()=>{secure=false;move(0)}
  https.onclick=()=>{secure=true;move(0)}
  back.onclick=()=>move(i-1)
  next.onclick=()=>move(i+1)
  play.onclick=()=>{
   if(this.timer){this.stop();play.textContent='Play';el('.packet').getAnimations().forEach(a=>a.pause());return}
   if(i===0||next.disabled){i=1;draw()}
   el('.packet').getAnimations().forEach(a=>a.play())
   this.timer=setInterval(()=>{if(document.hidden)return;if(++i===steps.length-1)this.stop();draw()},3600)
   play.textContent='Pause'
  }
  draw()
 }
 stop(){clearInterval(this.timer);this.timer=null}
 disconnectedCallback(){this.stop()}
}
customElements.define('web-journey',WebJourney)
