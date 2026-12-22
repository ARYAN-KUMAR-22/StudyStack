// Supabase enforces row ownership. This server only uses the publishable key.
const endpoint='https://mxgnnhjuobskmgayzvbr.supabase.co',apiKey='sb_publishable_p-umEAbnZRqZN90fxXWQpw_rfCjNzq1'

class Problem extends Error {
  constructor(status, message) { super(message); this.status = status }
}
function required(value, limit = 120) {
  if (typeof value !== 'string' || !value.trim() || value.length > limit)
    throw new Problem(400, 'A required field is missing or too long.')
  return value.trim()
}
export async function handle(request, transport = fetch) {
  const url = new URL(request.url)
  const route = request.method + ' ' + url.pathname.slice(5)
  const cookies = Object.fromEntries((request.headers.get('cookie') || '').split('; ').map(s => {
    const i=s.indexOf('='); return [s.slice(0,i),s.slice(i+1)]
  }))
  const headers = new Headers({'cache-control':'private, no-store'})
  const send=(data,status=200)=>Response.json(data,{status,headers})
  let access = cookies.ss_access
  function cookie(name, value, seconds) {
    headers.append('Set-Cookie', name+'='+value+'; HttpOnly; Path=/api; SameSite=Strict; Max-Age='+seconds+(url.protocol==='https:'?'; Secure':''))
  }
  function session(data) {
    access = data.access_token
    cookie('ss_access',access,Math.max(1,data.expires_in-60))
    cookie('ss_refresh',data.refresh_token,604800)
  }
  async function call(path, method='GET', body, bearer=access) {
    const h={apikey:apiKey,'Content-Type':'application/json'}
    if (bearer) h.Authorization='Bearer '+bearer
    if (path.startsWith('/rest/') && method!=='GET') h.Prefer='return=representation'
    const res = await transport(endpoint+path,{method,headers:h,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(15000)})
    const data = await res.json().catch(()=>null)
    if (!res.ok) {
      const message=data?.msg || data?.error_description || data?.message
      throw new Problem(res.status,data?.code==='23505'?'This entry already exists.':message||'Request failed. Please retry.')
    }
    return data
  }
  const db=(path,...args)=>call('/rest/v1/'+path,...args)
  try {
    if (request.method!=='GET' && (request.headers.get('origin')!==url.origin || request.headers.get('x-study')!=='1'))
      throw new Problem(403,'Invalid request origin.')
    const body=request.method==='GET'?{}:await request.json().catch(()=>null)
    if (!body || typeof body!=='object') throw new Problem(400,'Invalid JSON.')
    if (route==='POST logout') {
      cookie('ss_access','',0);cookie('ss_refresh','',0)
      if(access) await call('/auth/v1/logout?scope=local','POST',{}).catch(()=>{})
      return send({ok:true})
    }
    if (route==='POST login'||route==='POST register') {
      const reg=route==='POST register'
      const email=required(body.email,254)
      if(typeof body.password!=='string'||body.password.length<8||body.password.length>256)
        throw new Problem(400,'Use a password between 8 and 256 characters.')
      const data=await call(reg?'/auth/v1/signup':'/auth/v1/token?grant_type=password','POST',{
        email,password:body.password,...(reg?{data:{name:required(body.name,48)}}:{})
      },null)
      if (!data.access_token) return send({confirm:true})
      session(data)
      return send({ok:true})
    }
    if (!access && cookies.ss_refresh) {
      const fresh=await call('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:cookies.ss_refresh},null)
      session(fresh)
    }
    if (!access) throw new Problem(401,'Please sign in.')
    if (route==='GET workspace') {
      const [u,work,subjects,personal,catalog]=await Promise.all([
        call('/auth/v1/user'),db('workspaces?select=display_name,items,revision'),
        db('study_subjects?select=id,name&order=created_at'),
        db('study_lessons?select=*&order=created_at'),db('lessons?select=*&order=position,title')
      ])
      const profile=work[0]
      const names=new Map(subjects.map(s=>[s.id,s.name]))
      return send({user:{id:u.id,email:u.email,name:profile?.display_name||String(u.user_metadata?.name||u.email.split('@')[0]).trim().slice(0,48)||'Student'},
        items:profile?.items||[],revision:profile?.revision||0,subjects,
        lessons:[...catalog,...personal.map(l=>({...l,subject:names.get(l.subject_id),personal:true}))]})
    }
    if (route==='PUT workspace') {
      if (!Number.isSafeInteger(body.revision)||body.revision<0||!Array.isArray(body.items)||
          !body.items.every(x=>x&&typeof x.note==='boolean'&&['title','body','tag'].every(k=>typeof x[k]==='string')))
        throw new Problem(400,'Invalid workspace format.')
      const revision=await db('rpc/save_study_workspace','POST',{
        expected_revision:body.revision,student_name:required(body.name,48),records:body.items
      })
      return send({revision})
    }
    if (route==='POST subjects') {
      const [subject]=await db('study_subjects?select=id,name','POST',{name:required(body.name)})
      return send(subject,201)
    }
    if (route==='POST lessons'||route==='PUT lessons') {
      const draft={subject_id:required(body.subject_id,36),theory:required(body.theory,500000),
        concepts:String(body.concepts||'').slice(0,1200).split(',').map(s=>s.trim()).filter(Boolean)}
      for(const k of ['unit','chapter','topic','title'])draft[k]=required(body[k])
      const editing=route.startsWith('PUT')
      const path=editing?'study_lessons?id=eq.'+encodeURIComponent(required(body.id,36)):'study_lessons'
      const [lesson]=await db(path,editing?'PATCH':'POST',draft)
      if(!lesson)throw new Problem(404,'Lesson not found.')
      return send(lesson,editing?200:201)
    }
    throw new Problem(404,'Unknown route.')
  } catch(error) {
    return send({error:error.status?error.message:'Cannot reach Supabase. Check your connection and try again.'},error.status||503)
  }
}
