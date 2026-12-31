function subjectNames(){
  return [...new Set([...subjects.map(s=>s.name), ...lessons.map(l=>l.subject)])]
}
function browse(kind){
  const list=kind===5?subjectNames():kind===7?[...new Set(lessons.flatMap(l=>l.concepts))]:[]
  if(kind===6)return lessonList(lessons)
  if(!list.length)return empty(kind,kind===5?'Your first subject starts here':'No concepts yet',kind===5?'Add a subject, then organize its lessons by unit, chapter and topic.':'Include concepts when you write a lesson.',btn('Open course editor','go(8)','primary'))
  return '<div class=grid>'+list.map((label,n)=>{
    const count=lessons.filter(l=>kind===5?l.subject===label:l.concepts.includes(label)).length
    return btn(badge(kind)+'<h3>'+esc(label)+'</h3><p>'+count+' lesson'+(count===1?'':'s')+'</p>','showGroup('+kind+','+n+')','card')
  }).join('')+'</div>'
}
function showGroup(kind,n){
  const label=(kind===5?subjectNames():[...new Set(lessons.flatMap(l=>l.concepts))])[n]
  activeGroup=n
  const rows=lessons.filter(l=>kind===5?l.subject===label:l.concepts.includes(label))
  v.innerHTML=btn('← '+names[kind],'go('+kind+')')+head(esc(label))+lessonList(rows)
}
function lessonList(rows){
  if(!rows.length)return empty(6,'No lessons yet','Create a lesson whenever you’re ready.',btn('Course editor','go(8)','primary'))
  const groups=Map.groupBy(rows,l=>[l.subject,l.unit,l.chapter].join(' / '))
  return [...groups].map(([group,ls])=>'<article class=group><small>'+esc(group)+'</small>'+ls.map(l=>{
    const j=lessons.indexOf(l)
    const completed=items.some(x=>x.lesson===l.id&&x.done)
    return '<div class="between stat">'+'<button type="button" class="link" data-lesson="'+esc(l.id)+'" onclick="openLesson(this.dataset.lesson)">'+(completed?'✓ ':'')+esc(l.topic)+' · '+esc(l.title)+'</button>'+(l.personal?btn('Edit','draft('+j+')','outline'):'')+'</div>'
  }).join('')+'</article>').join('')
}
function manager(){
  return '<p>Build a private collection of subjects and lessons. '+(session?'Only your account can see what you add.':'Guest courses stay in this browser.')+'</p><br>'+
    '<article><form id=subjectForm class="flex wrap"><input name=name required maxlength=120 aria-label="Subject name" placeholder="Subject name"><button class=primary>Add subject</button></form></article>'+
    head('My subjects',subjects.length?btn('＋ Write lesson','draft()','primary'):'')+
    '<div class=grid>'+subjects.map((s,i)=>btn(badge(5)+'<h3>'+esc(s.name)+'</h3><p>＋ Add lesson</p>','draft(-1,'+i+')','card')).join('')+'</div>'+
    (lessons.some(l=>l.personal)?head('My lessons')+lessonList(lessons.filter(l=>l.personal)):'')
}
function saveCourseData(nextSubjects,nextLessons){
  if(!session)localStorage.setItem('ss-guest-courses',JSON.stringify({subjects:nextSubjects,lessons:nextLessons}))
  subjects=nextSubjects;lessons=nextLessons
}
function bindManager(){
  $('#subjectForm').onsubmit=async e=>{
    e.preventDefault()
    const form=e.currentTarget, owner=user, name=form.elements.name.value.trim()
    if(!name||subjects.some(s=>s.name.toLowerCase()===name.toLowerCase()))return info('Subject name','Enter a new, unique subject name.')
    form.querySelector('button').disabled=true
    try {
      const row=session?await request('subjects','POST',{name}):{id:crypto.randomUUID(),name}
      if(owner!==user)return
      saveCourseData([...subjects,row],lessons)
      if(form.isConnected)go(8)
    }catch(err){info('Subject could not be saved',err.message)}
    finally{form.querySelector('button').disabled=false}
  }
}
function draft(index=-1,subjectIndex=0){
  const old=lessons[index]||{}, owner=user
  current=8
  const id=old.subject_id||subjects[subjectIndex]?.id
  v.innerHTML=head(index<0?'Write a lesson':'Edit lesson',btn('Cancel','go(8)'))+
    '<article><form id=lessonForm class=course><label>Subject<select name=subject_id required>'+subjects.map(s=>'<option value="'+esc(s.id)+'" '+(s.id===id?'selected':'')+'>'+esc(s.name)+'</option>').join('')+'</select></label>'+
    ['unit','chapter','topic','title','concepts'].map(k=>'<label>'+k+(k==='concepts'?' (comma separated)':'')+'<input name="'+k+'" value="'+esc(String(old[k]||''))+'" '+(k==='concepts'?'maxlength=1200':'required maxlength=120')+'></label>').join('')+
    '<label class=wide>Theory and examples<textarea name=theory maxlength=500000 required placeholder="Markdown headings, lists, bold and code blocks are supported.">'+esc(old.theory||'')+'</textarea></label>'+
    '<div class="wide between"><span class=status>Private lesson</span><button class=primary>Save lesson</button></div></form></article>'
  $('#lessonForm').onsubmit=async e=>{
    e.preventDefault()
    const form=e.currentTarget, data=Object.fromEntries(new FormData(form))
    if(['unit','chapter','topic','title','theory'].some(k=>!data[k].trim()))return info('Missing content','Fill in the required fields.')
    if(index>=0)data.id=old.id
    form.querySelector('button').disabled=true
    try {
      const row=session?await request('lessons',index<0?'POST':'PUT',data):
        {...data,id:old.id||crypto.randomUUID(),concepts:data.concepts.split(',').map(s=>s.trim()).filter(Boolean)}
      if(owner!==user)return
      row.personal=true;row.subject=subjects.find(s=>s.id===row.subject_id).name
      const next=[...lessons];next[index<0?next.length:index]=row
      saveCourseData(subjects,next)
      const copy=items.find(it=>it.lesson===row.id)
      if(copy){Object.assign(copy,{title:row.title,body:row.theory,tag:row.subject});save()}
      if(form.isConnected)go(6)
    }catch(err){info('Lesson could not be saved',err.message)}
    finally{form.querySelector('button').disabled=false}
  }
}
function markdown(raw){
  const parts=raw.split(/^(?:~~~|```)[^\n]*$/gm)
  return parts.map((s,n)=>n%2?'<pre><code>'+esc(s)+'</code></pre>':s.split('\n').map(line=>{
    let t=esc(line).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/`([^`]+)`/g,'<code>$1</code>')
    if(/^#{1,4} /.test(t))return '<h3>'+t.replace(/^#+ /,'')+'</h3>'
    if(t.startsWith('&gt; '))return '<blockquote>'+t.slice(5)+'</blockquote>'
    return '<div>'+(t.replace(/^- /,'• ')||'<br>')+'</div>'
  }).join('')).join('')
}
