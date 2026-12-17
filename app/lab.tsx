import {useState, type MutableRefObject} from 'react'
import {Activity,ArrowLeft,HeartPulse,Pause,Play,RotateCcw,Wind} from 'lucide-react'
import {physiology, profiles, type Species, type Focus} from './physiology'
import './lab.css'

function Trace({species,time,signal}:{species:Species,time:number,signal:'inflation'|'contraction'}){
  const points=Array.from({length:161},(_,i)=>{
    const interval=signal==='inflation'?150/profiles[species][1]:270/profiles[species][0]
    const t=time-(160-i)*interval/160
    return t<0?'':`${i*1.5},${47-40*physiology(t,species)[signal]}`
  })
  return <svg viewBox="0 0 240 54" aria-hidden="true">
    <polyline fill="none" stroke="currentColor" strokeWidth="2" points={points.join(' ')}/>
    <circle cx="240" cy={47-40*physiology(time,species)[signal]} r="3" fill="currentColor"/>
  </svg>
}

export function LabPanel({species,choose,report,exit,focus,setFocus,speed,setSpeed,reset}:{
  species:Species,choose:(s:Species)=>void,
  report:MutableRefObject<(time:number)=>void>,exit:()=>void,focus:Focus,
  setFocus:(value:Focus)=>void,speed:number,setSpeed:(speed:number)=>void,reset:()=>void
}){
  const [time,setTime]=useState(0)
  report.current=setTime
  const [tempo,setTempo]=useState(1)
  const v=physiology(time,species)
  return <div className="lab-ui">
    <header><button onClick={exit}><ArrowLeft size={16}/> Explorer</button>
      <select aria-label="Species" value={species} onChange={e=>choose(e.target.value as Species)}>
        {Object.keys(profiles).map(name=><option key={name}>{name}</option>)}
      </select><span>{speed?'● Live':'Paused'} · {time.toFixed(1)} s</span>
    </header>
    <nav aria-label="Anatomy focus">{(['Body','Chest','Heart','Lungs'] as const).map(f=>
      <button key={f} aria-pressed={focus===f} onClick={()=>setFocus(f)}>{f}</button>)}</nav>
    <aside aria-label="Simulated vitals">
      <h2><Activity size={16}/> Resting vitals</h2>
      <section>
        <div><HeartPulse size={17}/> Heart rate</div>
        <b>{v.pulse}</b> bpm
        <Trace species={species} time={time} signal="contraction"/>
        <small>{v.contraction>.04?'Contracting':'Relaxing'}</small>
      </section>
      <section>
        <div><Wind size={17}/> Breathing</div>
        <b>{v.rate}</b> breaths/min
        <Trace species={species} time={time} signal="inflation"/>
        <small>{v.inhaling?'Inhaling':'Exhaling'}</small>
      </section>
      {species==="Human"?<p>Illustrative motion, lung surfaces and vitals. <a href="/ATTRIBUTION.md" target="_blank" rel="noreferrer">BodyParts3D ↗</a></p>:<p>{species} · Illustrative anatomy and simulated resting vitals.</p>}
    </aside>
    <footer>
      <button aria-label="Reset simulation and view" title="Reset simulation and view" onClick={reset}><RotateCcw size={17}/></button>
      <button className="playback" onClick={()=>setSpeed(speed?0:tempo)}>{speed?<Pause size={16}/>:<Play size={16}/>}{speed?'Pause':'Play'}</button>
      {[.25,.5,1,2].map(n=><button key={n} aria-pressed={tempo===n} onClick={()=>{setTempo(n);if(speed)setSpeed(n)}}>{n}×</button>)}
    </footer>
  </div>
}
