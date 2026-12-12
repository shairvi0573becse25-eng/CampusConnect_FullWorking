import React, {useMemo,useState,useEffect} from 'react';import {Link,useNavigate,useParams,useSearchParams} from 'react-router-dom';import {useApp} from '../context/AppContext';import {PageHead} from '../components/Layout';import EventCard from '../components/EventCard';import {api} from '../utils/api';
const cats=['All','Coding','DJ Night','Hackathon','College Fest','Sports','Workshop','Music'];
export function Home(){
 const {events}=useApp();
 const next=[...events].sort((a,b)=>a.date.localeCompare(b.date))[0];
 const [remaining,setRemaining]=useState('');
 useEffect(()=>{
  if(!next)return;
  const tick=()=>{
   const n=new Date(next.date+'T'+next.time)-new Date();
   if(n<=0){setRemaining('Happening now!');return;}
   const d=Math.floor(n/86400000),h=Math.floor(n%86400000/3600000),m=Math.floor(n%3600000/60000),s=Math.floor(n%60000/1000);
   setRemaining(`${d} days · ${h} hrs · ${m} mins · ${s} secs`);
  };
  tick(); const id=setInterval(tick,1000); return ()=>clearInterval(id);
 },[next?.id,next?.date,next?.time]);
 return <>
  <section className="hero">
   <div className="container">
    <div className="hero-content">
     <div className="kicker">✦ Your campus. Your events. Your memories.</div>
     <h1>College Life,<br/><span>Epic Events!</span></h1>
     <p>From coding battles to DJ nights, discover events, connect with students and create unforgettable campus memories.</p>
     <div className="hero-actions"><Link className="btn primary" to="/events">Explore Events →</Link><Link className="btn" to="/create-event">Create Event ✨</Link></div>
    </div>
    <div className="countdown"><h3>Next Big Event</h3><strong>{next?.title||'New events coming soon!'}</strong><div className="timer">{remaining}</div><Link className="countdown-link" to="/events">View event details →</Link></div>
   </div>
  </section>
  <main className="container">
   <section className="section"><h2 className="section-title">🔥 Trending Events</h2><div className="grid events-grid">{events.slice(0,4).map(e=><EventCard key={e.id} event={e}/>)}</div></section>
   <section className="section alt"><h2 className="section-title">🎉 Explore by Category</h2><div className="grid category-grid">{cats.slice(1,7).map(c=><Link className="category" key={c} to={`/events?category=${encodeURIComponent(c)}`}><div className="icon">{({Coding:'💻','DJ Night':'🎧',Hackathon:'🚀','College Fest':'🎉',Sports:'🏀',Workshop:'🎨'})[c]}</div><h4>{c}</h4></Link>)}</div></section>
  </main>
 </>;
}
export function Events(){const{events}=useApp();const[q,setQ]=useState(''),[cat,setCat]=useState('All'),[sort,setSort]=useState('date'),[params]=useSearchParams();useEffect(()=>{if(params.get('category'))setCat(params.get('category'))},[params]);const filtered=useMemo(()=>events.filter(e=>(cat==='All'||e.category===cat)&&`${e.title} ${e.category} ${e.venue}`.toLowerCase().includes(q.toLowerCase())).sort((a,b)=>sort==='name'?a.title.localeCompare(b.title):sort==='popular'?b.registered-a.registered:a.date.localeCompare(b.date)),[events,q,cat,sort]);return <main className="container"><PageHead title="All Events" subtitle="Find, explore and register for exciting campus events."/><input className="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="🔎 Search by event, category or venue..."/><label className="sort-wrap">Sort events <select className="sort-select" value={sort} onChange={e=>setSort(e.target.value)}><option value="date">Soonest first</option><option value="name">Event name (A–Z)</option><option value="popular">Most seats filled</option></select></label><div className="filters">{cats.map(c=><button key={c} className={`filter ${cat===c?'active':''}`} onClick={()=>setCat(c)}>{c}</button>)}</div><section className="section"><div className="grid events-grid">{filtered.length?filtered.map(e=><EventCard key={e.id} event={e}/>):<p className="empty">No events match your search.</p>}</div></section></main>}
export function EventDetails(){const{id}=useParams(),{events,saved,registrations,user,toggleSaved,toggleRegistration}=useApp(),e=events.find(x=>String(x.id)===id),[msg,setMsg]=useState('');if(!e)return <main className="container"><PageHead title="Event not found" subtitle="This event may have been removed."/><Link className="btn" to="/events">Back to events</Link></main>;const yes=saved.includes(e.id),joined=registrations.includes(e.id);return <main className="container"><PageHead title="Event Details" subtitle="Everything you need before you join the event."/><article className="detail"><div className="detail-emoji">{e.emoji}</div><span className="tag">{e.category}</span><h2>{e.title}</h2><p>{e.description}</p><p>📅 {e.date}　 ⏰ {e.time}</p><p>📍 {e.venue}</p><p>👥 {e.registered} / {e.seats} registered</p><div className="hero-actions"><button className="btn primary" onClick={async()=>{setMsg('');try{await toggleRegistration(e.id)}catch(err){setMsg(err.message)}}}>{joined?'Cancel Registration':'Register Now'}</button><button className="btn" onClick={async()=>{setMsg('');try{await toggleSaved(e.id)}catch(err){setMsg(err.message)}}}>{yes?'♥ Saved':'♡ Save to Planner'}</button></div>{msg&&<p role="alert">{msg} {!user&&<Link to="/auth">Sign in</Link>}</p>}{!user&&<small><Link to="/auth">Sign in</Link> to register and save this event to your account.</small>}</article></main>}
export function Planner(){
 const {events,saved,registrations}=useApp();
 const today=new Date();
 const [month,setMonth]=useState(()=>new Date(today.getFullYear(),today.getMonth(),1));
 const [day,setDay]=useState(()=>`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`);
 const first=new Date(month.getFullYear(),month.getMonth(),1);
 const days=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
 const offset=first.getDay();
 const dayEvents=events.filter(e=>e.date===day);
 const savedEvents=events.filter(e=>saved.includes(e.id));
 const registeredEvents=events.filter(e=>registrations.includes(e.id));
 const dateKey=n=>`${month.getFullYear()}-${String(month.getMonth()+1).padStart(2,'0')}-${String(n).padStart(2,'0')}`;
 const changeMonth=amount=>setMonth(new Date(month.getFullYear(),month.getMonth()+amount,1));
 const tools=[['♧','Guest List','Manage attendees.'],['₹','Budget Tracker','Track event spending.'],['☑','Tasks','Organize deadlines.'],['♧','Reminders','Never miss a date.'],['⌖','Venue','Plan your location.'],['▦','Schedule','Plan your timeline.']];
 return <main className="container planner-page">
  <PageHead title="My Planner" subtitle="Save events, manage your schedule and stay ready for campus life."/>
  <section className="planner-layout">
   <div className="form-card calendar planner-calendar">
    <div className="cal-head"><button className="btn small" type="button" aria-label="Previous month" onClick={()=>changeMonth(-1)}>‹</button><b>{month.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</b><button className="btn small" type="button" aria-label="Next month" onClick={()=>changeMonth(1)}>›</button></div>
    <div className="calendar-toolbar"><button className="btn small" type="button" onClick={()=>{setMonth(new Date(today.getFullYear(),today.getMonth(),1));setDay(`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`)}}>Today</button><span className="calendar-legend"><i/> Event day</span></div>
    <div className="calendar-grid planner-calendar-grid" role="grid" aria-label="Event calendar">
     {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(x=><span className="calendar-weekday" key={x}>{x}</span>)}
     {Array.from({length:offset},(_,i)=><span className="calendar-blank" key={'blank'+i}/>)}
     {Array.from({length:days},(_,i)=>{const d=dateKey(i+1),has=events.some(e=>e.date===d),isToday=d===`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;return <button type="button" role="gridcell" aria-label={d} key={d} className={`calendar-date ${has?'has-events':''} ${day===d?'is-selected':''} ${isToday?'is-today':''}`} onClick={()=>setDay(d)}>{i+1}{has&&<i className="event-dot"/>}</button>})}
    </div>
    <section className="calendar-agenda" aria-live="polite"><h3>Events on {day}</h3>{dayEvents.length?dayEvents.map(e=><div className="agenda-event" key={e.id}><span className="agenda-emoji">{e.emoji||'🎉'}</span><span className="agenda-event-info"><b>{e.title}</b><small>{e.time||'Time to be announced'} · {e.venue}</small></span><Link className="btn small" to={`/events/${e.id}`}>View</Link></div>):<p className="calendar-empty">No events on this date. Select a marked date.</p>}</section>
    <div className="calendar-counts"><b>Saved: <span>{saved.length}</span></b><b>Registered: <span>{registrations.length}</span></b></div>
   </div>
   <div className="planner-side">
    <div className="planner-tools">{tools.map(([icon,title,desc])=><article className="tool planner-tool" key={title}><div className="tool-icon">{icon}</div><h3>{title}</h3><p>{desc}</p></article>)}</div>
    <div className="form-card saved-list"><h2>♡ My Saved Events</h2>{savedEvents.length?savedEvents.map(e=><div className="saved-item" key={e.id}><span><b>{e.title}</b><small>{e.date} · {e.venue}</small></span><Link className="btn small" to={`/events/${e.id}`}>Details</Link></div>):<p className="calendar-empty">You haven't saved any events yet. Explore events and save your favourites here.</p>}</div>
    <div className="form-card saved-list registered-list"><h2>✓ My Registrations</h2>{registeredEvents.length?registeredEvents.map(e=><div className="saved-item" key={e.id}><span><b>{e.title}</b><small>{e.date} · {e.venue}</small></span><Link className="btn small" to={`/events/${e.id}`}>Details</Link></div>):<p className="calendar-empty">Your registered events will appear here.</p>}</div>
   </div>
  </section>
 </main>
}
export function CreateEvent(){const{createEvent,user}=useApp(),nav=useNavigate(),[msg,setMsg]=useState('');async function submit(e){e.preventDefault();const f=new FormData(e.currentTarget),item=Object.fromEntries(f);item.seats=Number(item.seats);item.emoji=item.emoji||'🎉';try{await createEvent(item);nav('/events')}catch(err){setMsg(err.message)}}return <main className="container"><PageHead title="Create New Event" subtitle="Fill in the details and publish your campus event."/>{!user&&<p>Please <Link to="/auth">sign in</Link> to create an event.</p>}<form className="form-card" onSubmit={submit}><div className="form-grid"><Field label="Event Name" name="title" required/><div className="field"><label>Event Type *</label><select name="category" required>{cats.slice(1).map(c=><option key={c}>{c}</option>)}</select></div><div className="field full"><label>Description *</label><textarea name="description" required/></div><Field label="Date" name="date" type="date" required/><Field label="Time" name="time" type="time" required/><Field label="Venue" name="venue" required/><Field label="Seats" name="seats" type="number" required/><Field label="Emoji" name="emoji" defaultValue="🎉"/><div className="field"><button className="btn primary" disabled={!user}>Create Event ✨</button></div>{msg&&<p role="alert">{msg}</p>}</div></form></main>}
function Field({label,...props}){return <div className="field"><label>{label} *</label><input {...props}/></div>}
export function Auth(){const{login,signup}=useApp(),nav=useNavigate(),[isSignup,setSignup]=useState(false),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);async function submit(e){e.preventDefault();setMsg('');setBusy(true);const f=new FormData(e.currentTarget);try{if(isSignup)await signup(f.get('name'),f.get('email'),f.get('password'));else await login(f.get('email'),f.get('password'));nav('/')}catch(err){setMsg(err.message)}finally{setBusy(false)}}return <main className="container"><PageHead title={isSignup?'Create your account':'Welcome back'} subtitle="Join your campus community."/><form className="form-card auth-card" onSubmit={submit}>{isSignup&&<Field label="Full name" name="name" required/>}<Field label="Email" name="email" type="email" required/><Field label="Password" name="password" type="password" minLength="8" required/><button className="btn primary" disabled={busy}>{busy?'Please wait…':isSignup?'Sign Up':'Login'}</button>{msg&&<p role="alert">{msg}</p>}<p>{isSignup?'Already registered?':'New here?'} <button type="button" className="text-btn" onClick={()=>{setSignup(!isSignup);setMsg('')}}>{isSignup?'Login':'Create an account'}</button></p></form></main>}
export function Contact(){const[done,setDone]=useState(false),[msg,setMsg]=useState('');async function submit(e){e.preventDefault();setMsg('');const f=new FormData(e.currentTarget);try{await api('/contact',{method:'POST',body:JSON.stringify({name:f.get('name'),email:f.get('email'),subject:f.get('subject')||'',message:f.get('message')})});setDone(true);e.currentTarget.reset()}catch(err){setMsg(err.message)}}return <main className="container"><PageHead title="Get in Touch" subtitle="Have a question or an idea? We'd love to hear from you."/><form className="form-card" onSubmit={submit}><div className="form-grid"><Field label="Your name" name="name" required/><Field label="Email" name="email" type="email" required/><div className="field full"><label>Message *</label><textarea name="message" required/></div><button className="btn primary">Send Message</button>{msg&&<p role="alert">{msg}</p>}{done&&<p>Thank you! Your message has been submitted successfully.</p>}</div></form></main>}
export function Clubs(){const clubs=[['💻','Coding Club','Create. Code. Conquer.'],['🎵','Music Club','Feel the beat. Live the music.'],['📷','Photography Club','Capture moments. Create stories.'],['🎭','Drama Club','Act. Perform. Inspire.'],['🏀','Sports Club','Play hard. Win together.'],['🎨','Design Club','Imagine. Design. Create.']];return <main className="container"><PageHead title="Our Clubs" subtitle="Different clubs. One campus. Endless events."/><div className="grid clubs-grid">{clubs.map(c=><article className="club" key={c[1]}><div className="club-icon">{c[0]}</div><h3>{c[1]}</h3><p>{c[2]}</p><Link className="btn small" to="/events">View Events</Link></article>)}</div></main>}
export function Gallery(){const items=['🎤','🎧','💻','🎉','🏀','🎨','🚀','🎭'];return <main className="container"><PageHead title="Campus Gallery" subtitle="A little glimpse of the memories we make together."/><div className="grid gallery-grid">{items.map((x,i)=><div className="gallery-tile" key={i}><span>{x}</span><b>{['Open Mic','DJ Night','Code Storm','Campus Fest','Sports Day','Workshop','Hackathon','Drama Night'][i]}</b></div>)}</div></main>}
