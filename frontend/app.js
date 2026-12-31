const $=s=>document.querySelector(s),nav=$('aside'),v=$('section'),q=$('#q'),f=$('#file'),dlg=$('dialog')
const paths=['M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1zM12 6v15','M4 4v16M9 4v16M14 4v16M18 4l4 16','M5 3h14v13l-5 5H5zM14 21v-5h5M9 8h6M9 12h4','M6 3h12v18l-6-4-6 4z','M3 7h18l-4-4M21 17H3l4 4','M2 5h8l2 3h10v12H2z','M5 3h10l4 4v14H5zM14 3v6h5M9 13h6m-6 4h4','M9 17c0-3-4-4-4-9a7 7 0 1 1 14 0c0 5-4 6-4 9zM10 21h4','M3 6l9-4 9 4-9 4zM3 11l9 4 9-4M3 16l9 5 9-5','M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0','M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12','M4 12h16m-6-6 6 6-6 6','M4 19v-5m7 5V5m7 14V9','M3 12a9 9 0 1 1 3 7M3 5v7h7m2-5v6l3 2','M5 3h14v18H5zM9 9l2 2 4-4m-6 9h6']
const icon=i=>'<svg viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>',btn=(t,a,c='link')=>'<button class="'+c+'" onclick="'+a+'">'+t+'</button>',head=(t,b='')=>'<div class="between heading wrap"><h2>'+t+'</h2>'+b+'</div>',esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const names=['Knowledge Hub','My library','My notes','Bookmarks','Import & export','Subjects','Lessons','Concepts','Course editor','Revision','Practice','Progress','Dashboard','Profile']
paths.push('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M3 21v-5h6v-6h6V4h6','M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21v-2a8 6 0 0 1 16 0v2z','M10 3H4v18h6m-1-9h13m-5-5 5 5-5 5')

const logo='<div class=logo>'+icon(8)+'StudyStack</div>',gate=$('#gate'),main=$('main')
let user=null,items=[],key='',current=12
let activeGroup=null
function leaveReader(){
 if(window.location?.hash.startsWith('#lesson/'))history.pushState(null,'',location.pathname+location.search)
 document.title='StudyStack · Computer Science'
}
function openLesson(id){
 const lesson=lessons.find(l=>l.id===id)
 if(!lesson){go(6);info('Lesson unavailable','Choose an available lesson from this account.');return}
 let i=items.findIndex(x=>!x.note&&x.lesson===id)
 if(i<0)i=items.push({lesson:id,note:false,time:Date.now()})-1
 read(i)
}
function prepareReading(d){
 const lesson=d.lesson&&lessons.find(l=>l.id===d.lesson)
 if(!lesson){leaveReader();return null}
 const hash='#lesson/'+encodeURIComponent(lesson.id)
 if(location.hash!==hash){
  const origin=location.hash.startsWith('#lesson/')?history.state?.origin:
   {page:current,group:activeGroup,query:q.value,scroll:window.scrollY}
  if(!location.hash.startsWith('#lesson/'))history.replaceState({origin},'')
  history.pushState({origin},'',hash)
 }
 if(d.title!==lesson.title||d.body!==lesson.theory||d.tag!==lesson.subject){
  Object.assign(d,{title:lesson.title,body:lesson.theory,tag:lesson.subject})
  save()
 }
 document.title=lesson.title+' · StudyStack'
 return lesson
}
function returnToList(origin=history.state?.origin){
 go(origin?.page??6)
 if(origin?.query){q.value=origin.query;q.oninput()}
 else if(Number.isInteger(origin?.group)&&[5,7].includes(current))showGroup(current,origin.group)
 window.scrollTo(0,origin?.scroll||0)
}
function restorePage(){
 if(!user)return
 if(window.location?.hash.startsWith('#lesson/')){
  current=6
  let id
  try{id=decodeURIComponent(location.hash.slice(8))}catch{}
  openLesson(id)
 }else if(window.history?.state?.origin)returnToList()
 else go(12)
}
window.addEventListener('popstate',restorePage)
function complete(i,b){items[i].done=!items[i].done;b.textContent=items[i].done?'Completed ✓':'Mark complete';save()}
function sidebar(){
nav.innerHTML=logo+[12,0,1,2,3,9,10,11,4,8,13].map(i=>({12:'<small>Learn</small>',1:'<small>Personal</small>',9:'<small>Study tools</small>',4:'<small>Workspace</small>'}[i]||'')+'<button id=n'+i+' title="'+names[i]+'" onclick="go('+i+')">'+icon(({9:13,10:14,11:12,12:15,13:17})[i]??i)+'<span>'+names[i]+'</span></button>').join('')+'<button title="Log out" onclick="logout()">'+icon(18)+'<span>Log out</span></button><div title="Profile" class="flex user" onclick="go(13)"><div class=avatar>'+esc(user.name.split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase())+'</div><div><b>'+esc(user.name)+'</b><p>'+(user.id==='demo'?'Guest':'Student')+'</p></div></div>'}



function trashList(){
 const deleted=items.filter(d=>d.note&&d.trashed)
 v.innerHTML=head('Trash',btn('Back to notes','go(2)'))+(deleted.length?deleted.map(d=>empty(2,esc(d.title||'Untitled'),'Hidden from your notebook',btn('Restore','toggleTrash('+items.indexOf(d)+')','outline'))).join(''):empty(2,'Trash is empty','Removed notes will appear here.'))
}
function toggleTrash(i){
 items[i].trashed=!items[i].trashed
 save()
 go(2)
}
function stats(){return '<article><h3>Study overview</h3>'+['Lessons completed','Personal notes','Bookmarks'].map((x,i)=>'<div class="between stat"><div class=flex>'+icon([0,2,3][i])+x+'</div><strong>'+[items.filter(x=>x.done&&!x.note).length,items.filter(x=>x.note&&!x.trashed).length,items.filter(x=>x.star&&!x.trashed).length][i]+'</strong></div>').join('')+'</article>'}
function settings(){let n=$('#person').value.trim();if(!n)return info('Name required','Enter a display name.');user.name=n;persist();sidebar();go(12)}

$('#mag').innerHTML=icon(9);$('#theme').innerHTML=icon(10);$('#theme').onclick=()=>document.body.classList.toggle('dark')
document.addEventListener('click',e=>{if(!e.target.closest('aside,.mobile'))nav.classList.remove('open')})



function info(t,p){dlg.querySelector('h2').textContent=t;dlg.querySelector('p').textContent=p;dlg.showModal()}
const badge=i=>'<span class=badge>'+icon(i)+'</span>'
function empty(i,t,p,b=''){return '<div class=blank>'+badge(i)+'<div><b>'+t+'</b><p>'+p+'</p></div>'+b+'</div>'}
function cards(list){return '<div class=grid>'+list.map(d=>'<button class=card onclick="'+(d.note?'edit':'read')+'('+items.indexOf(d)+')"><div class=between>'+badge(d.note?2:6)+icon(d.star?3:11)+'</div><h3>'+esc(d.title||'Untitled')+'</h3><p>'+esc((d.tag||d.body||'Empty').slice(0,68))+'</p></button>').join('')+'</div>'}
const preview=btn('Browse subjects '+icon(11),'go(5)','primary'),imp=btn('Import file','pick(0)','outline')
function go(i=0){
leaveReader();activeGroup=null;current=i;q.value='';document.body.classList.remove('focus');nav.classList.remove('open');nav.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.id==='n'+(i>=5&&i<=7?0:i)))
let notes=items.filter(d=>d.note&&!d.trashed).sort((a,b)=>b.time-a.time),ls=items.filter(d=>!d.trashed&&(i===1?!d.note:i===2?d.note:d.star))
let s='<h1>'+names[i]+'</h1><br>'
if(i===12)s='<div class="between wrap"><div><small>Student dashboard</small><h1 class=welcome>Welcome, '+esc(user.name.split(/\s+/)[0])+'</h1></div>'+btn('My notes '+icon(11),'go(2)','outline')+'</div><br><div class=dash><div class=hero>'+$('#illustration').innerHTML+'<small>Computer science</small><h2>Study by subject</h2><p>Browse subjects, lessons and concepts in the Knowledge Hub.</p>'+btn('Open Knowledge Hub '+icon(11),'go(0)','primary')+'</div>'+stats()+'</div>'+head('Quick access')+'<div class="grid quick">'+[1,2,3].map((j,k)=>btn(badge(j)+'<h3>'+names[j]+'</h3><p>'+['Read your own study files','Capture ideas and code','Revisit saved material'][k]+'</p>','go('+j+')','card')).join('')+'</div>'+head('Recent notes',btn('View all '+icon(11),'go(2)'))+(notes.length?cards(notes.slice(0,3)):empty(2,'Your notebook is ready','Take notes independently or alongside a lesson.',btn('＋ New note','edit()','outline')))

else if(i===13)s+='<article class=settings><small>'+(user.id==='demo'?'Guest profile':esc(user.email))+'</small><label>Display name<input id=person maxlength=48 value="'+esc(user.name)+'"></label><div class="flex wrap">'+btn('Save changes','settings()','primary')+btn('Log out','logout()','outline')+'</div><br><p>'+(user.id==='demo'?'Guest notes stay in this browser.':'Notes, bookmarks and library files sync to your Supabase account.')+'</p></article>'
else if(i===11)s+=stats()+'<br><p>Mark readings complete in the reader to track your progress.</p>'
else if(i===0)s='<div class=hero><small>Computer science</small><h1>CS Knowledge Hub</h1><p>Explore subjects, read lessons and keep your notes alongside the concepts you study.</p><div class="flex wrap">'+preview+imp+'</div>'+$('#illustration').innerHTML+'</div>'+head('Browse the hub',btn('Manage content '+icon(11),'go(8)'))+'<div class=grid>'+['Explore by field of study','Read step-by-step theory','Look up a specific idea'].map((t,j)=>'<button class=card onclick="go('+(j+5)+')"><div class=between>'+badge(j+5)+'<span class=count>'+[subjectNames().length,lessons.length,new Set(lessons.flatMap(x=>x.concepts)).size][j]+'</span></div><h3>'+names[j+5]+' ↗</h3><p>'+t+'</p></button>').join('')+'</div>'+head('Course structure')+empty(0,'Subject → Unit → Chapter → Topic → Lesson','Read theory, explore examples and make personal notes.',btn('Add content','go(8)','outline'))
else if(i<4)s+=(i===2?'<div class="between wrap notetop">'+btn('＋ New note','edit()','primary')+'<div class="flex wrap">'+btn('Trash','trashList()','outline')+btn('Import note','pick(1)','outline')+btn('Export all','download()','outline')+'</div></div>':i===1?'<div class=notetop>'+imp+'</div>':'')+(ls.length?cards(i===2?notes:ls):empty(i,['','No personal files yet','No notes yet','No bookmarks yet'][i],['','Import Markdown or plain text to try the reader.','Write a standalone note or attach one to a lesson.','Bookmark a personal file or note to find it here.'][i],i===3?btn('My library','go(1)'):''))
else if(i===4)s+=empty(4,'Import to your workspace','Import Markdown or plain text. JSON backups append to existing items.')+'<div class="flex wrap">'+imp+btn('Import note','pick(1)')+btn('Restore JSON','pick(2)')+'</div><br>'+empty(8,'Export notebook and library','Includes readings, linked notes, tags and bookmarks. Courses are stored separately.',btn('Export JSON','download()','primary'))
else if(i===8)s+=manager()
else if(i<8)s+=browse(i)+btn('← Knowledge Hub','go()')
else if(i===9)s+=notes.length?cards(notes):empty(13,'No revision notes yet','Write your first note to start a review.',btn('New note','edit()'))
else if(i===10)s+=notes.length?practice(0):empty(14,'Practice with your notes','Add a note with a question as its title and the answer in the body.',btn('Create note','edit()'))
else s+=empty([13,14,12][i-9],['Nothing to revise','No questions yet','No study history'][i-9],['Review cards and saved highlights will appear here.','Practice sets will be linked to lessons.','Completion by subject and reading history will appear here.'][i-9],preview)
v.innerHTML=s;if(i===8)bindManager();window.scrollTo(0,0)}
function practice(n){let rows=items.filter(x=>x.note&&!x.trashed),d=rows[n];return '<article><small>Recall · '+(n+1)+' / '+rows.length+'</small>'+head(esc(d.title||'Untitled'))+'<details><summary>Show answer</summary><div class=editor-preview>'+esc(d.body)+'</div></details><br>'+btn('Next card','v.innerHTML=practice('+((n+1)%rows.length)+')','primary')+'</article>'}
q.oninput=()=>{
 leaveReader()
 let s=q.value.trim().toLowerCase()
 if(!s)return go(current)
 let results=items.filter(d=>!d.trashed&&[d.title,d.body,d.tag].join(' ').toLowerCase().includes(s))
 let readings=lessons.filter(d=>[d.title,d.subject,d.topic,d.concepts,d.theory].join(' ').toLowerCase().includes(s))
 v.innerHTML=head('Search results')+(readings.length?lessonList(readings):'')+(results.length?cards(results):readings.length?'':empty(9,'No results','Try another title, tag or phrase.'))
}
document.onkeydown=e=>{if(!user)return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!document.body.classList.contains('focus'))q.focus()}if(e.key==='Escape'){nav.classList.remove('open');if(document.body.classList.contains('focus'))focusMode($('.outline'))}}
