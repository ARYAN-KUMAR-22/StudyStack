function gpu(canvas){
 const surface=document.createElement('canvas'),gl=surface.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true})
 if(!gl)return null
 const program=gl.createProgram()
 for(let [kind,src] of [[gl.VERTEX_SHADER,'attribute vec3 xyz; attribute vec3 rgb; varying vec3 color; void main(){color=rgb;gl_Position=vec4(xyz,1.);}'],[gl.FRAGMENT_SHADER,'precision mediump float; varying vec3 color; void main(){gl_FragColor=vec4(color,1.);}']]){
 let shader=gl.createShader(kind);gl.shaderSource(shader,src);gl.compileShader(shader);gl.attachShader(program,shader);gl.deleteShader(shader)}
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
 let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf)
 for(let [i,name] of ['xyz','rgb'].entries()){let k=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,3,gl.FLOAT,false,24,i*12)}
 let buffer=new Float32Array(500000)
 return (faces,ctx,w,h)=>{
 if(surface.width!==canvas.width||surface.height!==canvas.height){surface.width=canvas.width;surface.height=canvas.height}
 gl.viewport(0,0,surface.width,surface.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 let n=0
 for(let [pts,color] of faces){let rgb=color.slice(4,-1).split(',').map(x=>x/255)
 for(let j=2;j<pts.length;j++)for(let idx of [0,j-1,j]){let [x,y,z]=pts[idx];buffer[n++]=2*x/w;buffer[n++]=-2*y/h;buffer[n++]=-z/450;for(let k=0;k<3;k++)buffer[n++]=rgb[k]}}
 gl.bufferData(gl.ARRAY_BUFFER,buffer.subarray(0,n),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,n/6);ctx.drawImage(surface,-w/2,-h/2,w,h)
 }
}
// Beveled solid meshes, orthographic camera and depth-sorted faces.
function mountModel(canvas){
 const ctx=canvas.getContext('2d');if(!ctx)return
 let render=gpu(canvas);let yaw=-.48,pitch=.30,drag=null,still=matchMedia('(prefers-reduced-motion: reduce)').matches,scene=[],blink=[],last=-1
 function box(x,y,z,w,h,d,r,col,turn=0,target=scene){
 const co=Math.cos(turn),si=Math.sin(turn)
 let loop=[],a=w/2,b=h/2
 for(let k=0;k<4;k++)for(let j=0;j<5;j++){
 let t=(k+j/4)*Math.PI/2;loop.push([(k===0||k===3?1:-1)*(a-r)+r*Math.cos(t),(k<2?1:-1)*(b-r)+r*Math.sin(t)])}
 let point=([u,v],f)=>[x+u*co-f*si,y+v,z+u*si+f*co]
 const face=(pts,k)=>target.push([pts,'rgb('+[16,8,0].map(n=>Math.min(255,Math.round(((col>>n)&255)*k))).join(',')+')'])
 let front=loop.map(p=>point(p,d/2)),back=loop.map(p=>point(p,-d/2))
 face(front,1);face(back,.72);front.forEach((p,i)=>{let j=(i+1)%front.length;face([p,front[j],back[j],back[i]],.83+.21*Math.sin((i+.5)*Math.PI/10))})
 }
 const ink=0x142845,ice=0xbaf9dc,cream=0xfff6dd,green=0x5be2b1
 box(-8,-52,-14,164,23,94,9,0x64bdab)
 box(-8,-44,-14,174,20,100,9,cream)
 box(-8,26,-16,179,144,95,19,0x79c9ba)
 box(-8,28,12,180,144,63,18,cream)
 box(-8,37,45,153,105,7,16,0x85adac)
 box(-8,37,50,143,96,6,15,ink)
 box(-8,36,54,133,87,3,14,0x1b3952)
 for(let x of [-39,23]){
 box(x,44,57,12,24,2,6,ice,0,blink)
 box(x,43,57,14,4,2,2,ice)
 box(x,24,57,14,5,2,2,0xffac9f)}
 for(let j=-6;j<=6;j++)box(j*2-8,20+.18*j*j,58,4,4,2,2,green)
 box(35,-29,45,46,5,3,2,ink)
 for(let j=0;j<3;j++)box(-69+j*13,-29,45,8,8,3,4,[green,0xffbc67,0xf48678][j])
 for(let j=0;j<5;j++)box(82,8,16-j*10,3,46,5,1,0x377676)
 box(-4,-67,89,171,10,55,5,0xa3c3bc)
 box(-4,-62,89,171,8,55,4,cream)
 for(let i=0;i<3;i++)for(let j=0;j<11;j++)box(-74+14*j,-55,71+12*i,12,6,10,2,j===10?green:0xc6d8dd)
 box(-4,-55,107,72,6,9,2,0x97b4ca)
 for(let j=0;j<3;j++){
 let x=115+j*2,z=-23+j*3,y=-64+j*18,c=[0x9695f8,0xffb55e,0x46d6ad][j]
 box(x,y,z,72,17,90,4,c);box(x+2,y,z+2,66,10,90,2,cream)}
 function draw(ms){
 if(!canvas.isConnected)return
 if(!still||drag)requestAnimationFrame(draw)
 if(ms-last<32&&last>0&&!drag)return;last=ms
 let W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return
 let scale=Math.min(2,devicePixelRatio||1);if(canvas.width!==Math.round(W*scale)||canvas.height!==Math.round(H*scale)){canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale)}
 ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,W,H)
 let t=still?0:ms/1000,s=Math.min(W/386,H/269),angle=yaw+(drag?0:Math.sin(t*.64)*.115),c=Math.cos(angle),a=Math.sin(angle),p=Math.cos(pitch),q=Math.sin(pitch)
 ctx.translate(W/2,H*.52);ctx.scale(s,s)
 ctx.save();ctx.scale(1,.15);let grad=ctx.createRadialGradient(0,696,4,0,696,155);grad.addColorStop(0,'#07182888');grad.addColorStop(1,'#07182800');ctx.fillStyle=grad;ctx.fillRect(-170,500,340,400);ctx.restore()
 ctx.translate(0,Math.sin(t*1.35)*4-6)
 let project=([x,y,z])=>{x-=14;let depth=z*c-x*a;return [x*c+z*a,-y*p+depth*q,depth*p+y*q]}
 let faces=(t%4.6>4.45?scene:scene.concat(blink)).map(([pts,color])=>{let points=pts.map(project);return [points,color,points.reduce((s,v)=>s+v[2],0)/points.length]})
 if(render){render(faces,ctx,W/s,H/s);return}for(let [points,color] of faces.sort((x,y)=>x[2]-y[2])){ctx.beginPath();for(let [x,y] of points)ctx.lineTo(x,y);ctx.closePath();ctx.fillStyle=ctx.strokeStyle=color;ctx.lineWidth=.65;ctx.fill();ctx.stroke()}
 }
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,pitch];canvas.setPointerCapture(e.pointerId);if(still)draw(0)}
 canvas.onpointermove=e=>{if(drag){yaw=drag[2]+(e.clientX-drag[0])*.01;pitch=Math.max(-.4,Math.min(.9,drag[3]+(e.clientY-drag[1])*.008))}}
 canvas.onlostpointercapture=()=>{drag=null}
 canvas.ondblclick=()=>{yaw=-.48;pitch=.3;if(still)draw(0)}
 canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){yaw+=e.key==='ArrowLeft'?-.2:.2;if(still)draw(0)}}
 if(still)new ResizeObserver(()=>draw(0)).observe(canvas)
 requestAnimationFrame(draw)
}
function models(){document.querySelectorAll('canvas.art:not([data-ready])').forEach(c=>{c.dataset.ready='1';mountModel(c)})}
new MutationObserver(models).observe(document.body,{subtree:true,childList:true})
