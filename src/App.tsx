import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Search, Compass, Library, UploadCloud, Settings, Download, Flame, SlidersHorizontal, Menu, X, Utensils, Sparkles, Github, ArrowUpRight, CheckCircle2, UserRound, PackageOpen, ShieldCheck, LogOut, Loader2, LockKeyhole, RefreshCw, AlertCircle, ExternalLink } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { createBackend, formatError, readBackendConfig, saveBackendConfig, type BackendConfig } from './lib/backend';

type Version={id:string;version:string;game_version:string;changelog:string;package_path:string;checksum_sha256:string;package_size:number;download_count:number;created_at:string};
type Mod={id:string;owner_id:string;title:string;summary:string;description:string;category:string;icon_emoji:string;status:string;created_at:string;moderation_note?:string|null;mod_versions?:Version[]};
const categories=['All Mods','Gameplay','Libraries','Cosmetics','UI','Utilities'];
const emptyUpload={title:'',summary:'',description:'',category:'Gameplay',version:'1.0.0',gameVersion:'Any',changelog:'Initial release'};
const slug=(s:string)=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,55)||'mod';
const sizeLabel=(n:number)=>n<1048576?Math.ceil(n/1024)+' KB':(n/1048576).toFixed(1)+' MB';
const queryFields='id,owner_id,title,summary,description,category,icon_emoji,status,created_at,moderation_note,mod_versions(id,version,game_version,changelog,package_path,checksum_sha256,package_size,download_count,created_at)';

export default function App(){
 const [config,setConfig]=useState<BackendConfig>(()=>readBackendConfig());
 const backend=useMemo(()=>createBackend(config),[config]);
 const [page,setPage]=useState('Discover'),[query,setQuery]=useState(''),[category,setCategory]=useState('All Mods'),[sort,setSort]=useState('Popular');
 const [mods,setMods]=useState<Mod[]>([]),[mine,setMine]=useState<Mod[]>([]),[user,setUser]=useState<User|null>(null);
 const [notice,setNotice]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false),[loading,setLoading]=useState(false),[mobile,setMobile]=useState(false);
 const [authMode,setAuthMode]=useState<'signin'|'signup'>('signin'),[auth,setAuth]=useState({email:'',password:'',displayName:''});
 const [upload,setUpload]=useState(emptyUpload),[file,setFile]=useState<File|null>(null),[selected,setSelected]=useState<Mod|null>(null);
 const [configDraft,setConfigDraft]=useState<BackendConfig>(()=>readBackendConfig());
 const toast=(s:string)=>{setNotice(s);window.setTimeout(()=>setNotice(''),4500);};
 const shown=useMemo(()=>mods.filter(m=>(category==='All Mods'||m.category===category)&&(m.title+' '+m.summary+' '+m.description).toLowerCase().includes(query.toLowerCase())).sort((a,b)=>sort==='A–Z'?a.title.localeCompare(b.title):(b.mod_versions?.[0]?.download_count||0)-(a.mod_versions?.[0]?.download_count||0)),[mods,query,category,sort]);
 const openExternal=(url:string)=>{if(window.plateupDesktop?.openExternal)void window.plateupDesktop.openExternal(url);else window.open(url,'_blank','noopener,noreferrer');};

 useEffect(()=>{if(!backend){setUser(null);setMods([]);setMine([]);return;}let live=true;backend.auth.getSession().then(({data})=>{if(live)setUser(data.session?.user??null);});const {data:{subscription}}=backend.auth.onAuthStateChange((_event,session)=>setUser(session?.user??null));return()=>{live=false;subscription.unsubscribe();};},[backend]);
 async function refresh(){
  if(!backend){setMods([]);setMine([]);return;}setLoading(true);setError('');
  try{
   const {data,error:e}=await backend.from('mods').select(queryFields).eq('status','approved').order('created_at',{ascending:false});if(e)throw e;setMods((data||[]) as unknown as Mod[]);
   if(user){const own=await backend.from('mods').select(queryFields).eq('owner_id',user.id).order('created_at',{ascending:false});if(own.error)throw own.error;setMine((own.data||[]) as unknown as Mod[]);}else setMine([]);
  }catch(e){setError('Katalog konnte nicht geladen werden: '+formatError(e));}finally{setLoading(false);}
 }
 useEffect(()=>{void refresh();},[backend,user?.id]);

 async function authSubmit(e:FormEvent){
  e.preventDefault();if(!backend)return;setBusy(true);setError('');
  try{
   if(authMode==='signup'){const {data,error:e}=await backend.auth.signUp({email:auth.email.trim(),password:auth.password,options:{data:{display_name:auth.displayName.trim()||auth.email.split('@')[0]}}});if(e)throw e;toast(data.session?'Konto erstellt und angemeldet.':'Konto erstellt. Bitte E-Mail bestätigen und dann anmelden.');}
   else{const {error:e}=await backend.auth.signInWithPassword({email:auth.email.trim(),password:auth.password});if(e)throw e;toast('Du bist angemeldet.');}
  }catch(e){setError(formatError(e));}finally{setBusy(false);}
 }
 async function uploadMod(e:FormEvent){
  e.preventDefault();if(!backend||!user||!file)return;
  if(!file.name.toLowerCase().endsWith('.zip')){setError('Bitte eine ZIP-Datei auswählen.');return;}
  if(file.size===0||file.size>100*1024*1024){setError('Die ZIP-Datei muss kleiner als 100 MB sein.');return;}
  setBusy(true);setError('');let storagePath='';let modId='';
  try{
   const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());const checksum=Array.from(new Uint8Array(digest)).map(v=>v.toString(16).padStart(2,'0')).join('');
   storagePath=user.id+'/'+crypto.randomUUID()+'.zip';
   const put=await backend.storage.from('mod-packages').upload(storagePath,file,{contentType:'application/zip',upsert:false});if(put.error)throw put.error;
   const created=await backend.from('mods').insert({owner_id:user.id,slug:slug(upload.title)+'-'+crypto.randomUUID().slice(0,8),title:upload.title.trim(),summary:upload.summary.trim(),description:upload.description.trim(),category:upload.category,icon_emoji:'🍲',status:'draft'}).select('id').single();
   if(created.error)throw created.error;modId=created.data.id;
   const ver=await backend.from('mod_versions').insert({mod_id:modId,version:upload.version.trim(),game_version:upload.gameVersion.trim()||'Any',changelog:upload.changelog.trim(),package_path:storagePath,checksum_sha256:checksum,package_size:file.size});if(ver.error)throw ver.error;
   const pending=await backend.from('mods').update({status:'pending'}).eq('id',modId);if(pending.error)throw pending.error;
   toast('Upload erfolgreich. Deine Mod wartet auf Freigabe.');setUpload(emptyUpload);setFile(null);await refresh();setPage('My Library');
  }catch(e){if(modId)await backend.from('mods').delete().eq('id',modId);if(storagePath)await backend.storage.from('mod-packages').remove([storagePath]);setError('Upload fehlgeschlagen: '+formatError(e));}
  finally{setBusy(false);}
 }
 async function downloadMod(mod:Mod){
  if(!backend)return;const v=mod.mod_versions?.[0];if(!v){setError('Für diese Mod wurde keine Version gefunden.');return;}setBusy(true);setError('');
  try{const result=await backend.rpc('record_mod_download',{p_version_id:v.id});if(result.error)throw result.error;const signed=await backend.storage.from('mod-packages').createSignedUrl(result.data as string,90);if(signed.error)throw signed.error;openExternal(signed.data.signedUrl);toast('Download wurde vorbereitet.');void refresh();}
  catch(e){setError('Download fehlgeschlagen: '+formatError(e));}finally{setBusy(false);}
 }
 function saveConfig(e:FormEvent){e.preventDefault();const url=configDraft.url.trim(),key=configDraft.key.trim();try{new URL(url);}catch{setError('Die Projekt-URL ist ungültig.');return;}if(!key){setError('Bitte den Publishable-/Anon-Key eintragen.');return;}saveBackendConfig({url,key});setConfig({url,key});setError('');toast('Backend-Verbindung gespeichert.');}
 async function signOut(){if(backend){await backend.auth.signOut();toast('Abgemeldet.');}}
 const nav=[['Discover',Compass],['My Library',Library],['Upload a Mod',UploadCloud],['Settings',Settings]] as const;

 return <div className="shell">
  <aside className={mobile?'sidebar open':'sidebar'}><div className="brand"><div className="brand-icon"><Utensils/></div><div><b>PlateUp<span>Mods</span></b><small>THE MOD KITCHEN</small></div><button className="mobile-close" onClick={()=>setMobile(false)}><X/></button></div><div className="side-label">WORKSPACE</div>
   {nav.map(([n,I])=><button key={n} className={page===n?'nav active':'nav'} onClick={()=>{setPage(n);setMobile(false);setError('');}}><I size={18}/>{n}</button>)}
   <div className="side-label explore">EXPLORE</div><button className="nav" onClick={()=>{setCategory('Gameplay');setPage('Discover');}}><Flame/>Trending Mods</button>
   <div className="side-bottom"><div className="community"><Sparkles/><b>Made by the community</b><p>Creator uploads are reviewed before they reach the public catalog.</p><a href="https://github.com/CedricTSRB/PlateUpMods" target="_blank" rel="noreferrer">View project ↗</a></div><div className="profile"><div className="avatar">{user?.email?.[0]?.toUpperCase()||'G'}</div><div><b>{user?.email||'Guest Chef'}</b><small>{user?'Signed in':'Not signed in'}</small></div></div></div>
  </aside>{mobile&&<div className="scrim" onClick={()=>setMobile(false)}/>}
  <main><header><button className="hamburger" onClick={()=>setMobile(true)}><Menu/></button><div className="crumb">PlateUpMods　/　<b>{page}</b></div><div className="top-right"><span className="online">{backend?'Community hub connected':'Backend not configured'}</span>{user?<button className="signin" onClick={()=>void signOut()}><LogOut size={15}/> Sign out</button>:<button className="signin" onClick={()=>{setPage('Upload a Mod');setAuthMode('signin')}}><UserRound size={15}/> Sign in</button>}</div></header>
   <div className="content">
    {page==='Discover'&&<><section className="hero"><div className="hero-copy"><div className="eyebrow">● YOUR RESTAURANT. YOUR RULES.</div><h1>Make your kitchen<br/><em>one of a kind.</em></h1><p>Discover community-made mods, give your restaurant a fresh twist, and cook up something amazing.</p><div className="actions"><button className="primary" onClick={()=>document.getElementById('browse')?.scrollIntoView({behavior:'smooth'})}>Explore mods <ArrowUpRight/></button><button className="secondary" onClick={()=>setPage('Upload a Mod')}>Share your creation <UploadCloud/></button></div></div><div className="hero-art"><div className="plate">🍳</div><span className="float one">✦ Community picks</span><span className="float two">Live community catalog</span></div></section>
     <div className="stats"><div><b>Live catalog</b><span>Approved community mods</span></div><div><b>Creator uploads</b><span>Secure package storage</span></div><div><b>Epic Games</b><span>Game folder detection</span></div></div>
     <section id="browse" className="browse"><div className="section-head"><div><div className="eyebrow muted">THE COMMUNITY CATALOG</div><h2>Find your next <em>favourite.</em></h2><p>Fresh ingredients for your PlateUp! experience.</p></div><button className="secondary filter" onClick={()=>setSort(sort==='Popular'?'A–Z':'Popular')}><SlidersHorizontal/>{sort}</button></div>
      <div className="search"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search mods, creators, or keywords..."/></div><div className="categories">{categories.map(c=><button className={category===c?'chosen':''} key={c} onClick={()=>setCategory(c)}>{c}</button>)}</div>
      <div className="results"><b>{category==='All Mods'?'All community mods':category}</b><span>{loading?'Loading…':shown.length+' results'}</span></div>
      {!backend&&<div className="empty"><LockKeyhole/><b>Community backend not connected</b><span>Open Settings and add the Supabase project URL and publishable key.</span><button className="secondary" onClick={()=>setPage('Settings')}>Configure backend</button></div>}
      {loading&&<div className="empty"><Loader2 className="spinning"/><span>Loading community catalog…</span></div>}
      <div className="grid">{shown.map(m=><article className="mod-card" key={m.id} onClick={()=>setSelected(m)}><div className="mod-art" style={{background:'#394231'}}><span>{m.icon_emoji||'🍲'}</span></div><div className="mod-body"><div className="meta"><span>{m.category}</span><span>v{m.mod_versions?.[0]?.version||'—'}</span></div><h3>{m.title}</h3><small>by community creator</small><p>{m.summary}</p><div className="mod-footer"><span><Download/>{(m.mod_versions?.[0]?.download_count||0).toLocaleString()}</span><span>Community mod</span></div></div></article>)}</div>
      {backend&&!loading&&!shown.length&&<div className="empty"><PackageOpen/><b>No approved mods yet</b><span>Approved creator uploads will appear here.</span></div>}
     </section></>}
    {page==='My Library'&&<section className="placeholder"><div className="eyebrow muted">YOUR CREATOR DASHBOARD</div><h2>Your kitchen shelf.</h2><p>See your submissions and their review status.</p>{!user?<AuthPanel backend={backend} auth={auth} setAuth={setAuth} mode={authMode} setMode={setAuthMode} busy={busy} onSubmit={authSubmit}/>:<div className="creator-list">{mine.map(m=><div className="creator-row" key={m.id}><div><b>{m.title}</b><small>{m.summary}</small></div><span className={'status '+m.status}>{m.status==='pending'?'Awaiting review':m.status==='approved'?'Published':m.status==='rejected'?'Changes requested':'Draft'}</span>{m.moderation_note&&<small>{m.moderation_note}</small>}</div>)}{!mine.length&&<div className="empty"><PackageOpen/><b>No submissions yet</b><button className="primary" onClick={()=>setPage('Upload a Mod')}>Upload your first mod</button></div>}</div>}</section>}
    {page==='Upload a Mod'&&<section className="placeholder upload"><div className="upload-icon"><UploadCloud/></div><div className="eyebrow muted">SHARE WITH THE COMMUNITY</div><h2>Bring your mod to the table.</h2><p>Upload a ZIP package. New submissions are reviewed before they appear in the public catalog.</p>
     {!backend?<div className="empty"><LockKeyhole/><b>Backend setup required</b><span>Configure Supabase once in Settings before creating accounts or uploading.</span><button className="secondary" onClick={()=>setPage('Settings')}>Open Settings</button></div>:!user?<AuthPanel backend={backend} auth={auth} setAuth={setAuth} mode={authMode} setMode={setAuthMode} busy={busy} onSubmit={authSubmit}/>:<form className="upload-form" onSubmit={uploadMod}>
      <label>Mod name<input required minLength={3} maxLength={70} value={upload.title} onChange={e=>setUpload({...upload,title:e.target.value})} placeholder="e.g. Better Kitchen Tools"/></label>
      <label>Short description<input required minLength={10} maxLength={180} value={upload.summary} onChange={e=>setUpload({...upload,summary:e.target.value})} placeholder="What does your mod do?"/></label>
      <label>Full description<textarea required minLength={20} maxLength={5000} rows={4} value={upload.description} onChange={e=>setUpload({...upload,description:e.target.value})} placeholder="Features, installation notes and known issues."/></label>
      <div className="form-grid"><label>Category<select value={upload.category} onChange={e=>setUpload({...upload,category:e.target.value})}>{categories.slice(1).map(c=><option key={c}>{c}</option>)}</select></label><label>Mod version<input required value={upload.version} onChange={e=>setUpload({...upload,version:e.target.value})} placeholder="1.0.0"/></label><label>PlateUp! version<input value={upload.gameVersion} onChange={e=>setUpload({...upload,gameVersion:e.target.value})} placeholder="Any"/></label><label>Changelog<input value={upload.changelog} onChange={e=>setUpload({...upload,changelog:e.target.value})}/></label></div>
      <label className="file-pick">Mod package (ZIP, max. 100 MB)<input type="file" accept=".zip,application/zip" required onChange={e=>setFile(e.target.files?.[0]||null)}/>{file&&<small>{file.name} · {sizeLabel(file.size)}</small>}</label>
      <div className="upload-safety"><ShieldCheck/> The package is private until a moderator approves it.</div><button className="primary" type="submit" disabled={busy||!file}>{busy?<><Loader2 className="spinning"/> Uploading…</>:'Submit mod for review'} <UploadCloud/></button>
     </form>}</section>}
    {page==='Settings'&&<section className="placeholder"><div className="eyebrow muted">CONNECTION & ACCOUNT</div><h2>Kitchen settings.</h2><p>Connect the shared community backend. This is configured once per computer.</p><form className="upload-form" onSubmit={saveConfig}><label>Supabase project URL<input type="url" required value={configDraft.url} onChange={e=>setConfigDraft({...configDraft,url:e.target.value})} placeholder="https://your-project.supabase.co"/></label><label>Publishable key / legacy anon key<input required type="password" autoComplete="off" value={configDraft.key} onChange={e=>setConfigDraft({...configDraft,key:e.target.value})} placeholder="sb_publishable_… or eyJ…"/></label><div className="upload-safety"><ShieldCheck/> Never enter a service-role or secret key.</div><button className="primary" type="submit">Save backend connection <CheckCircle2/></button></form><div className="creator-row"><span>Backend status</span><span className={'status '+(backend?'approved':'draft')}>{backend?'Configured':'Not configured'}</span></div><button className="secondary" onClick={()=>void refresh()}><RefreshCw/> Refresh catalog</button><div className="settings-help">First-time setup: <a href="https://github.com/CedricTSRB/PlateUpMods/blob/main/docs/BACKEND.md" target="_blank" rel="noreferrer">Backend setup guide <ExternalLink size={13}/></a></div></section>}
    {error&&<div className="inline-error"><AlertCircle/>{error}</div>}
    <footer><span>© 2026 PlateUpMods Community Project</span><span>Not affiliated with PlateUp! creators · <a href="https://github.com/CedricTSRB/PlateUpMods" target="_blank" rel="noreferrer"><Github/> GitHub</a></span></footer>
   </div></main>
  {selected&&<div className="backdrop" onClick={()=>setSelected(null)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setSelected(null)}><X/></button><div className="modal-art" style={{background:'#394231'}}>{selected.icon_emoji||'🍲'}</div><div className="meta"><span>{selected.category}</span><span>Version {selected.mod_versions?.[0]?.version||'—'}</span></div><h2>{selected.title}</h2><p>{selected.description}</p><div className="modal-stats"><span><Download/> {selected.mod_versions?.[0]?.download_count||0} downloads</span><span><ShieldCheck/> Approved</span></div><button className="primary full" disabled={busy} onClick={()=>void downloadMod(selected)}><Download/> Download ZIP</button><small className="note"><ShieldCheck/> Only approved community packages are listed.</small></div></div>}
  {notice&&<div className="toast"><CheckCircle2/>{notice}</div>}
 </div>;
}
function AuthPanel({backend,auth,setAuth,mode,setMode,busy,onSubmit}:{backend:ReturnType<typeof createBackend>;auth:{email:string;password:string;displayName:string};setAuth:(v:{email:string;password:string;displayName:string})=>void;mode:'signin'|'signup';setMode:(v:'signin'|'signup')=>void;busy:boolean;onSubmit:(e:FormEvent)=>void}){
 if(!backend)return null;
 return <form className="upload-form auth-form" onSubmit={onSubmit}><div className="auth-tabs"><button type="button" className={mode==='signin'?'chosen':''} onClick={()=>setMode('signin')}>Sign in</button><button type="button" className={mode==='signup'?'chosen':''} onClick={()=>setMode('signup')}>Create account</button></div>{mode==='signup'&&<label>Creator name<input required maxLength={40} value={auth.displayName} onChange={e=>setAuth({...auth,displayName:e.target.value})} placeholder="Your creator name"/></label>}<label>Email address<input required type="email" autoComplete="email" value={auth.email} onChange={e=>setAuth({...auth,email:e.target.value})} placeholder="you@example.com"/></label><label>Password<input required type="password" minLength={8} autoComplete={mode==='signup'?'new-password':'current-password'} value={auth.password} onChange={e=>setAuth({...auth,password:e.target.value})} placeholder="At least 8 characters"/></label><button className="primary" disabled={busy} type="submit">{busy?<Loader2 className="spinning"/>:mode==='signup'?'Create creator account':'Sign in'} <UserRound/></button></form>;
}
