"use client"
import {useEffect,useLayoutEffect,useRef,useState,useMemo} from 'react'
import {LocateFixed,RotateCcw,Pause,Play,Repeat1,ListMusic,ChevronDown} from 'lucide-react'
import {stamp} from './util'
import type {Episode,Line} from './content'
import {type Player,Speed} from './player'

// Some imported transcripts have several timecodes within a translated sentence.
export function captionParts(line:Line){
 const parts=line.cues?.length?line.cues:[[line.t,0]]
 return parts.map(([t,from],k)=>({t,from,text:line.de.slice(from,parts[k+1]?.[1])}))
}
export function currentTimecode(line:Line|undefined,time:number){
 return line?.cues?.findLast(c=>c[0]<=time)?.[0]??line?.cues?.[0]?.[0]??line?.t??0
}
export function useFollow(id:string,pos:string,enabled:boolean){
 const ref=useRef<HTMLDivElement>(null)
 const [auto,set]=useState(true)
 const pause=()=>{if(auto&&enabled)set(false)}
 useEffect(()=>{set(true)},[id])
 useLayoutEffect(()=>{
  const el=ref.current
  if(!enabled||!auto||!el)return
  const hit=el.querySelector<HTMLElement>('[aria-current="true"]')
  if(!hit)return
  // Only adjust this scrollport. Scrolling an element into view can move the page.
  const align=()=>{
   const delta=hit.getBoundingClientRect().top-el.getBoundingClientRect().top-el.clientTop
   if(Math.abs(delta)>.5)el.scrollTop+=delta
  }
  align()
  const observer=new ResizeObserver(align)
  observer.observe(el)
  observer.observe(hit)
  let alive=true
  document.fonts.ready.then(()=>{if(alive)align()})
  return()=>{alive=false;observer.disconnect()}
 },[enabled,id,pos,auto])
 const handlers={
  onWheel:(e:React.WheelEvent)=>{if(Math.abs(e.deltaY)>0)pause()},
  onTouchMove:pause,
  onKeyDown:(e:React.KeyboardEvent)=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(e.key)||(e.key===' '&&e.target===e.currentTarget))pause()},
  onPointerDown:(e:React.PointerEvent<HTMLDivElement>)=>{if(e.pointerType==='mouse'&&e.clientX>=e.currentTarget.getBoundingClientRect().right-16)pause()}
 }
 return {ref,auto,set,handlers}
}
export function FollowToggle({auto,set,area}:Pick<ReturnType<typeof useFollow>,'auto'|'set'>&{area:string}){
 return <button className={'syncMode '+(auto?'':'return')} aria-label={area+(auto?'暂停自动跟随':'回到当前字幕')} aria-pressed={auto} onClick={()=>set(!auto)}><LocateFixed size={16}/>{auto?'跟随中':'回到当前'}</button>
}
export function CueRail({ep,p,mode,edit}:{ep:Episode,p:Player,mode:string,edit:()=>void}){
 const curr=ep.lines[p.i]
 const at=currentTimecode(curr,p.t)
 const box=useFollow(ep.id,mode+'-'+p.i+'-'+at,true)
 const cues=useMemo(()=>ep.lines.flatMap((line,i)=>captionParts(line).map(part=>({...part,i}))),[ep])
 const translated=useMemo(()=>mode!=='德语'&&ep.lines.some(l=>l.en||(mode==='三语'&&l.zh)),[ep,mode])
 const jump=(i:number,t:number)=>{box.set(true);p.seek(i,true,t)}
 return <><div className="rail">
 <div className="railTop"><b>{ep.guide?'分段问题':'同步字幕'}</b><span>{stamp(p.t)}</span><FollowToggle {...box} area="视频字幕"/></div>
 <div className="cueScroll" ref={box.ref} {...box.handlers} tabIndex={0} role="region" aria-label={ep.guide?'分段问题':'滚动字幕'}>
 {cues.map(({t,text,i},k)=><button key={k} aria-current={i===p.i&&at===t?'true':undefined} className={'cueRow '+(i===p.i&&at===t?'activeCue':'')} onClick={()=>jump(i,t)}><span>{stamp(t)}</span><b lang="de">{text}</b></button>)}
 </div>
 <div className="railFoot"><button className="textbtn" onClick={()=>jump(p.i,at)}><RotateCcw size={15}/>{ep.guide?'重听本段':'重听本句'}</button>
 <button className="textbtn" onClick={edit}>{ep.guide?'导入字幕':'编辑字幕'}</button>
 {ep.youtube&&<a href={ep.url+'&t='+Math.floor(p.t)+'s'} target="_blank" rel="noreferrer">{p.videoError?'改在 YouTube 播放':'YouTube ↗'}</a>}</div></div>
 {translated&&<div className="videoTranslation" data-mode={mode} aria-label="当前译文" key={p.i}>
 {curr?.en&&<p lang="en">{curr.en}</p>}
 {mode==='三语'&&curr?.zh&&<p>{curr.zh}</p>}
 </div>}</>
}
export function VideoTitle({ep,p,choose,change}:{ep:Episode,p:Player,choose:()=>void,change:(n:number)=>void}){
 return <div className="filmTitle">
 <button onClick={choose} className="listbtn"><ListMusic size={19}/>播客列表<ChevronDown size={15}/></button>
 <h1 lang="de" title={ep.title}>{ep.title}</h1>
 <span className="level">{ep.level}</span>
 <button className="play" aria-label={p.playing?'暂停':'播放'} onClick={p.toggle}>{p.playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}</button>
 <Speed speed={p.displayRate} options={p.options} change={change}/>
 <button className={'loop icon '+(p.loop?'on':'')} title="单句循环" aria-label="单句循环" aria-pressed={p.loop} onClick={p.toggleLoop}><Repeat1 size={22}/></button>
 </div>
}
