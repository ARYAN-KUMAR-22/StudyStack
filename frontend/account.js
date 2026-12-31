let session=false,revision=0,timer,dirty=false,sending=null,lessons=[],subjects=[],change=0
async function request(path,method='GET',body){
 const res=await fetch('/api/'+path,{method,headers:{'X-Study':'1','Content-Type':'application/json'},body:body&&JSON.stringify(body),signal:AbortSignal.timeout(35000)})
 const result=await res.json()
 if(!res.ok)throw Object.assign(new Error(result.error||'Request failed'),{status:res.status})
 return result
}
async function enter(){
 const data=await request('workspace')
 session=true
 ;({revision,lessons,subjects,items,user}=data)
  dirty=false;change=0;gate.hidden=true;main.hidden=nav.hidden=false;sidebar();restorePage();statusText('Connected')
}
function statusText(t){let el=$('#sync');if(el){el.textContent=t;el.title=t}if($('.status'))$('.status').textContent=t}
function save(){
 if(user.id==='demo'){try{localStorage.setItem(key,JSON.stringify(items));return 'Saved on this device'}catch{return 'Storage unavailable. Export your work.'}}
 dirty=true;change++;clearTimeout(timer);timer=setTimeout(flush,480);statusText('Saving…');return 'Saving…'
}
async function flush(){
 if(sending)return sending
 if(!dirty)return true
 sending=(async()=>{try{
 while(dirty){
 const mark=change
 const saved=await request('workspace','PUT',{name:user.name,items,revision})
 revision=saved.revision
 dirty=mark!==change
 }
 statusText('Cloud saved');return true
 }catch(e){statusText('Unsaved · Retry');info('Changes not saved',e.message+' Select Retry or export a backup.');return false}})()
 try{return await sending}finally{sending=null}
}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}})
async function logout(){
 if(!await flush())return
 if(session)try{await request('logout','POST',{})}catch(e){return info('Log out failed',e.message)}
 leaveReader();history.replaceState(null,'');session=false;subjects=[];lessons=[];auth()
}
function persist(){if(user.id!=='demo'){save();return}try{localStorage.setItem('ss3-demo',JSON.stringify(user))}catch{info('Guest','Profile could not be saved.')}}
function auth(reg=false){
 if(session)return;
main.hidden=nav.hidden=true;gate.hidden=false;document.body.classList.remove('focus');nav.classList.remove('open');v.innerHTML=nav.innerHTML=q.value='';items=[];user=null;f.onchange=null
gate.innerHTML='<div class=cover>'+logo+'<div><small>Computer science · Study workspace</small><h1>One concept<br>at a time.</h1><p>Explore computer science subjects, take notes as you read, and revisit what you’ve learned.</p></div>'+$('#illustration').innerHTML+'<div class="between wrap"><small>01　Learn</small><small>02　Practice</small><small>03　Review</small></div></div><div class=auth>'+logo+'<small>Student portal</small><h1>'+(reg?'Create your profile':'Welcome back')+'</h1><p>'+(reg?'Keep your notes and bookmarks in one place.':'Sign in to your personal study space.')+'</p><div class=tabs>'+btn('Log in','auth()',reg?'':'on')+btn('Register','auth(true)',reg?'on':'')+'</div><form autocomplete=off>'+(reg?'<label>Display name<input required maxlength=48 name=person placeholder="Your name"></label>':'')+'<label>Email<input required type=email name=email placeholder="student@example.com"></label><label>Password<input required minlength=8 type=password autocomplete="'+(reg?'new-password':'current-password')+'" name=pw placeholder="At least 8 characters"></label>'+'<div role=alert class=err></div><button class=primary>'+(reg?'Create account':'Log in')+icon(11)+'</button></form>'+btn('Continue as guest','demo()','outline')+'<p class=hint>Guest work stays in this browser. Sign in to save your notes across devices.</p></div>'
$('form').onsubmit=async e=>{e.preventDefault()
let form=e.currentTarget,fields=new FormData(form),email=fields.get('email').trim(),password=fields.get('pw'),err=form.querySelector('.err'),name=fields.get('person')?.trim()
if(reg&&!name){err.textContent='Enter a display name.';return}
gate.querySelectorAll('button').forEach(b=>b.disabled=true);err.textContent='Connecting…'
try{
 const result=await request(reg?'register':'login','POST',{email,password,name})
 if(result.confirm){auth();info('Check your inbox','Use the link in your email to confirm your account, then return here to sign in.');return}
 await enter()
 form.reset()
}catch(ex){session=null;err.textContent=ex.message==='Failed to fetch'?'Unable to reach Supabase. Check your connection or use guest mode.':ex.message}
finally{gate.querySelectorAll('button').forEach(b=>b.disabled=false)}}}
function demo(){if(user)return;let p={id:'demo',name:'Guest'};try{p=JSON.parse(localStorage.getItem('ss3-demo')||'null')||p}catch{}try{const data=JSON.parse(localStorage.getItem('ss-guest-courses'));if(data){lessons=data.lessons;subjects=data.subjects}}catch{}
 start(p);statusText('Guest')}
function start(p){user=p;key='ss3-data-'+p.id;items=[];try{items=JSON.parse(localStorage.getItem(key)||'[]')}catch{}gate.hidden=true;main.hidden=nav.hidden=false;sidebar();restorePage()}
enter().catch(err=>{auth();if(err.status!==401)info('Unable to restore your session',err.message)})
