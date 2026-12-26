import { useEffect, useMemo, useState } from 'react';
import { Search, Compass, Library, UploadCloud, Settings, Download, Flame, SlidersHorizontal, Menu, X, Utensils, Sparkles, Github, ArrowUpRight, CheckCircle2, PackageOpen, ShieldCheck, RefreshCw, AlertCircle, ExternalLink } from 'lucide-react';

type Version={version:string;game_version?:string;package_url:string;changelog?:string};
type Mod={id:string;title:string;summary:string;description:string;category:string;icon_emoji?:string;creator:string;versions:Version[];source_url?:string;status?:'available'|'in-development'};
const REPO='https://github.com/CedricTSRB/PlateUpMods';
const CATALOG='https://raw.githubusercontent.com/CedricTSRB/PlateUpMods/main/community/catalog.json';
const categories=['All Mods','Gameplay','Libraries','Cosmetics','UI','Utilities'];
const emptyUpload={title:'',summary:'',description:'',category:'Gameplay',version:'1.0.0',gameVersion:'Any',changelog:'Initial release',packageUrl:'',creator:''};
type UpdateStatus={status:'checking'|'available'|'downloading'|'downloaded'|'current'|'error'|'dev'|'idle';version?:string;percent?:number;message?:string};
export default function App(){
 const [page,setPage]=useState('Discover'),[query,setQuery]=useState(''),[category,setCategory]=useState('All Mods'),[sort,setSort]=useState('Popular');
 const [mods,setMods]=useState<Mod[]>([]),[loading,setLoading]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[mobile,setMobile]=useState(false),[selected,setSelected]=useState<Mod|null>(null);
 const [upload,setUpload]=useState(emptyUpload);
 const [updateStatus,setUpdateStatus]=useState<UpdateStatus|null>(null),[hideUpdate,setHideUpdate]=useState(false);
 const toast=(s:string)=>{setNotice(s);window.setTimeout(()=>setNotice(''),4500);};
 const refresh=async()=>{setLoading(true);setError('');try{const res=await fetch(CATALOG+'?t='+Date.now());if(!res.ok)throw new Error('GitHub-Katalog ist gerade nicht erreichbar.');const data=await res.json();if(!Array.isArray(data.mods))throw new Error('Der Mod-Katalog hat ein ungültiges Format.');setMods(data.mods);}catch(e){setError(e instanceof Error?e.message:'Katalog konnte nicht geladen werden.');}finally{setLoading(false);}};
 useEffect(()=>{void refresh();},[]);
 useEffect(()=>{
  const desktop=window.plateupDesktop;
  if(!desktop)return;
  const unsubscribe=desktop.onUpdateStatus(status=>{setUpdateStatus(status);setHideUpdate(false);});
  return unsubscribe;
 },[]);
 const shown=useMemo(()=>mods.filter(m=>(category==='All Mods'||m.category===category)&&(m.title+' '+m.summary+' '+m.description+' '+m.creator).toLowerCase().includes(query.toLowerCase())).sort((a,b)=>sort==='A–Z'?a.title.localeCompare(b.title):a.title.localeCompare(b.title)),[mods,query,category,sort]);
 const open=(url:string)=>{if(/^https:\/\//i.test(url))window.open(url,'_blank','noopener,noreferrer');};
 const submit=()=>{if(!upload.title.trim()||!upload.summary.trim()||!upload.creator.trim()||!/^https:\/\//i.test(upload.packageUrl)){setError('Bitte Name, Kurzbeschreibung, Creator und einen gültigen HTTPS-Downloadlink eintragen.');return;}
 const body=['## Mod details','',`- **Creator:** ${upload.creator}`,`- **Category:** ${upload.category}`,`- **Version:** ${upload.version}`,`- **PlateUp! version:** ${upload.gameVersion}`,`- **Package download URL:** ${upload.packageUrl}`,`- **Changelog:** ${upload.changelog}`,'','## Summary',upload.summary,'','## Description',upload.description,'','## Review checklist','- [ ] I own this mod or have permission to publish it.','- [ ] The ZIP was tested with PlateUp!.','- [ ] The download link is public and direct.'].join('\n');
 open(REPO+'/issues/new?template=mod-submission.yml&title='+encodeURIComponent('[Mod submission] '+upload.title)+'&body='+encodeURIComponent(body));toast('GitHub öffnet deinen Einreichungsentwurf. Bitte dort noch absenden.');};
 const nav=[['Discover',Compass],['My Library',Library],['Upload a Mod',UploadCloud],['Settings',Settings]] as const;
 return <div className="shell">
  <aside className={mobile?'sidebar open':'sidebar'}><div className="brand"><div className="brand-icon"><Utensils/></div><div><b>PlateUp<span>Mods</span></b><small>THE MOD KITCHEN</small></div><button className="mobile-close" onClick={()=>setMobile(false)}><X/></button></div><div className="side-label">WORKSPACE</div>
   {nav.map(([n,I])=><button key={n} className={page===n?'nav active':'nav'} onClick={()=>{setPage(n);setMobile(false);setError('');}}><I size={18}/>{n}</button>)}
   <div className="side-label explore">EXPLORE</div><button className="nav" onClick={()=>{setCategory('Gameplay');setPage('Discover');}}><Flame/>Trending Mods</button>
   <div className="side-bottom"><div className="community"><Sparkles/><b>GitHub-powered community</b><p>Submissions are reviewed before they reach the public catalog.</p><a href={REPO} target="_blank" rel="noreferrer">View project ↗</a></div><div className="profile"><div className="avatar">G</div><div><b>Guest Chef</b><small>GitHub community</small></div></div></div>
  </aside>{mobile&&<div className="scrim" onClick={()=>setMobile(false)}/>}
  <main><header><button className="hamburger" onClick={()=>setMobile(true)}><Menu/></button><div className="crumb">PlateUpMods　/　<b>{page}</b></div><div className="top-right"><span className="online">GitHub catalog</span><button className="signin" onClick={()=>open(REPO)}><Github size={15}/> GitHub</button></div></header>
   <div className="content">
    {page==='Discover'&&<><section className="hero"><div className="hero-copy"><div className="eyebrow">● YOUR RESTAURANT. YOUR RULES.</div><h1>Make your kitchen<br/><em>one of a kind.</em></h1><p>Discover community-made mods, give your restaurant a fresh twist, and cook up something amazing.</p><div className="actions"><button className="primary" onClick={()=>document.getElementById('browse')?.scrollIntoView({behavior:'smooth'})}>Explore mods <ArrowUpRight/></button><button className="secondary" onClick={()=>setPage('Upload a Mod')}>Share your creation <UploadCloud/></button></div></div><div className="hero-art"><div className="plate">🍳</div><span className="float one">✦ Community picks</span><span className="float two">GitHub catalog</span></div></section>
     <div className="stats"><div><b>GitHub Releases</b><span>Community package hosting</span></div><div><b>Reviewed uploads</b><span>Manual approval before listing</span></div><div><b>Epic Games</b><span>Game folder support</span></div></div>
     <section id="browse" className="browse"><div className="section-head"><div><div className="eyebrow muted">THE COMMUNITY CATALOG</div><h2>Find your next <em>favourite.</em></h2><p>Fresh ingredients for your PlateUp! experience.</p></div><button className="secondary filter" onClick={()=>setSort(sort==='Popular'?'A–Z':'Popular')}><SlidersHorizontal/>{sort}</button></div>
      <div className="search"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search mods, creators, or keywords..."/></div><div className="categories">{categories.map(c=><button className={category===c?'chosen':''} key={c} onClick={()=>setCategory(c)}>{c}</button>)}</div>
      <div className="results"><b>{category==='All Mods'?'All community mods':category}</b><span>{loading?'Loading…':shown.length+' results'}</span></div>
      {loading&&<div className="empty"><RefreshCw className="spinning"/><span>Loading community catalog…</span></div>}
      <div className="grid">{shown.map(m=><article className="mod-card" key={m.id} onClick={()=>setSelected(m)}><div className="mod-art" style={{background:'#394231'}}><span>{m.icon_emoji||'🍲'}</span></div><div className="mod-body"><div className="meta"><span>{m.category}</span><span>v{m.versions?.[0]?.version||'—'}</span></div><h3>{m.title}</h3><small>by {m.creator}</small><p>{m.summary}</p><div className="mod-footer"><span><Download/>GitHub</span><span>{m.status==='in-development'?'In Entwicklung':'Reviewed mod'}</span></div></div></article>)}</div>
      {!loading&&!shown.length&&!error&&<div className="empty"><PackageOpen/><b>No approved mods yet</b><span>Approved creator submissions will appear here.</span></div>}
     </section></>}
    {page==='My Library'&&<section className="placeholder"><div className="eyebrow muted">YOUR CONTRIBUTIONS</div><h2>Your kitchen shelf.</h2><p>GitHub manages your mod submissions. Open your own submissions on GitHub to follow their review status.</p><button className="primary" onClick={()=>open(REPO+'/issues?q=is%3Aissue+author%3A%40me')}><Github/> View my submissions <ExternalLink/></button><div className="settings-help">Your GitHub account is used on GitHub's website. PlateUpMods does not store passwords or create a separate account.</div></section>}
    {page==='Upload a Mod'&&<section className="placeholder upload"><div className="upload-icon"><UploadCloud/></div><div className="eyebrow muted">SHARE WITH THE COMMUNITY</div><h2>Bring your mod to the table.</h2><p>Host your ZIP as a GitHub Release asset, then submit its public download link for review.</p>
     <form className="upload-form" onSubmit={e=>{e.preventDefault();submit();}}>
      <label>Mod name<input required minLength={3} maxLength={70} value={upload.title} onChange={e=>setUpload({...upload,title:e.target.value})} placeholder="e.g. Better Kitchen Tools"/></label>
      <label>Creator / GitHub name<input required maxLength={40} value={upload.creator} onChange={e=>setUpload({...upload,creator:e.target.value})} placeholder="Your GitHub username"/></label>
      <label>Short description<input required minLength={10} maxLength={180} value={upload.summary} onChange={e=>setUpload({...upload,summary:e.target.value})} placeholder="What does your mod do?"/></label>
      <label>Full description<textarea required minLength={20} maxLength={5000} rows={4} value={upload.description} onChange={e=>setUpload({...upload,description:e.target.value})} placeholder="Features, installation notes and known issues."/></label>
      <div className="form-grid"><label>Category<select value={upload.category} onChange={e=>setUpload({...upload,category:e.target.value})}>{categories.slice(1).map(c=><option key={c}>{c}</option>)}</select></label><label>Mod version<input required value={upload.version} onChange={e=>setUpload({...upload,version:e.target.value})} placeholder="1.0.0"/></label><label>PlateUp! version<input value={upload.gameVersion} onChange={e=>setUpload({...upload,gameVersion:e.target.value})} placeholder="Any"/></label><label>Changelog<input value={upload.changelog} onChange={e=>setUpload({...upload,changelog:e.target.value})}/></label></div>
      <label>Public ZIP download URL<input required type="url" value={upload.packageUrl} onChange={e=>setUpload({...upload,packageUrl:e.target.value})} placeholder="https://github.com/.../releases/download/.../mod.zip"/></label>
      <div className="upload-safety"><ShieldCheck/> Submissions are not listed until reviewed. Never share private tokens or passwords.</div><button className="primary" type="submit">Continue to GitHub submission <ArrowUpRight/></button>
     </form><div className="settings-help"><b>Need to upload the ZIP first?</b> <a href="https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository" target="_blank" rel="noreferrer">GitHub guide: create a release and attach files <ExternalLink size={13}/></a></div></section>}
    {page==='Settings'&&<section className="placeholder"><div className="eyebrow muted">CONNECTION & UPDATES</div><h2>Kitchen settings.</h2><p>No external backend setup is required. PlateUpMods reads the public mod catalog directly from GitHub.</p><div className="creator-row"><span>Community catalog</span><span className="status approved">GitHub connected</span></div><button className="secondary" onClick={()=>void refresh()}><RefreshCw/> Refresh catalog</button><button className="secondary" onClick={async()=>{const result=await window.plateupDesktop?.checkForUpdates();if(result)setUpdateStatus(result);}}><RefreshCw/> Nach Updates suchen</button><button className="secondary" onClick={()=>open(REPO)}><Github/> Open GitHub repository <ExternalLink/></button><div className="settings-help">No Supabase URL, database key or account configuration is needed.</div></section>}
    {error&&<div className="inline-error"><AlertCircle/>{error}</div>}
    <footer><span>© 2026 PlateUpMods Community Project</span><span>Not affiliated with PlateUp! creators · <a href={REPO} target="_blank" rel="noreferrer"><Github/> GitHub</a></span></footer>
   </div></main>
  {selected&&<div className="backdrop" onClick={()=>setSelected(null)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="close" onClick={()=>setSelected(null)}><X/></button><div className="modal-art" style={{background:'#394231'}}>{selected.icon_emoji||'🍲'}</div><div className="meta"><span>{selected.category}</span><span>Version {selected.versions?.[0]?.version||'—'}</span></div><h2>{selected.title}</h2><p>{selected.description}</p><div className="modal-stats"><span><Github/> {selected.creator}</span><span>{selected.status==='in-development'?<><AlertCircle/> In Entwicklung</>:<><ShieldCheck/> Reviewed</>}</span></div><button className="primary full" disabled={!selected.versions?.[0]?.package_url} onClick={()=>open(selected.versions[0].package_url)}><Download/> {selected.status==='in-development'?'Noch nicht verfügbar':'Download ZIP'}</button><small className="note"><ShieldCheck/> Package downloads are hosted by GitHub Releases.</small></div></div>}
  {updateStatus&&updateStatus.status!=='current'&&updateStatus.status!=='idle'&&updateStatus.status!=='dev'&&!hideUpdate&&<div className="update-notice" role="status">
   <div className="update-notice-icon">{updateStatus.status==='downloaded'?<CheckCircle2/>:<RefreshCw className={updateStatus.status==='checking'||updateStatus.status==='downloading'?'spinning':''}/>}</div>
   <div className="update-notice-copy"><b>{updateStatus.status==='checking'?'Suche nach Updates…':updateStatus.status==='available'?'Update verfügbar':updateStatus.status==='downloading'?'Update wird heruntergeladen':updateStatus.status==='downloaded'?'Update bereit zur Installation':'Update-Prüfung fehlgeschlagen'}</b>
    <span>{updateStatus.message|| (updateStatus.version?'Version '+updateStatus.version:'')}</span>
    {updateStatus.status==='downloading'&&<div className="update-progress"><span style={{width:(updateStatus.percent??0)+'%'}}/></div>}
   </div>
   {updateStatus.status==='downloaded'?<button onClick={()=>void window.plateupDesktop?.installUpdate()}>Jetzt neu starten</button>:updateStatus.status==='error'?<button onClick={()=>void window.plateupDesktop?.checkForUpdates()}>Erneut versuchen</button>:null}
   <button className="update-dismiss" aria-label="Meldung schließen" onClick={()=>setHideUpdate(true)}>×</button>
  </div>}
  {notice&&<div className="toast"><CheckCircle2/>{notice}</div>}
 </div>;
}
