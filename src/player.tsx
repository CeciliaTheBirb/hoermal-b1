"use client"
import {useRef,useState,useEffect} from 'react'
import {type Episode,lessons} from './content'
import {Pause,Play,Repeat1,RotateCcw,RotateCw,ListMusic,ChevronDown,ExternalLink,Check} from 'lucide-react'
import {speeds,stamp,mediaDB,write,read} from './util'
import {say,hush,prime} from './sound'
type Status={i:number,t:number,playing:boolean,word:number}
export function usePlayer(ep:Episode,speed:number,notify:(s:string)=>void,visible=true){
 const [ytRates,setRates]=useState<number[]>([1]),[shown,showRate]=useState(1)
 const [status,set]=useState<Status>({i:0,t:0,playing:false,word:-1})
 const [loop,rep]=useState(false),[original,originalSet]=useState(true)
 const [videoError,videoFail]=useState(false),[videoDuration,length]=useState(0)
 const [offset,delay]=useState(0),shift=useRef(0)
 const useOriginal=!!ep.stream&&original
 const actual=useOriginal||!!ep.narration||!!ep.media||!!ep.youtube
 const current=useRef(status),session=useRef(0),repeat=useRef(false),audio=useRef<HTMLMediaElement|null>(null)
 const sound=useRef<HTMLAudioElement|null>(null),screen=useRef<HTMLVideoElement|null>(null)
 const yt=useRef<any>(null),ytReady=useRef(false),url=useRef(''),rate=useRef(speed)
 rate.current=speed
 const duration=videoDuration||ep.duration
 function applySpeed(n:number){
  rate.current=n
  for(const el of [audio.current,screen.current])if(el){
   el.defaultPlaybackRate=n;el.playbackRate=n;el.preservesPitch=true
  }
  if(ytReady.current){setYoutubeRate(yt.current,n);showRate(yt.current.getPlaybackRate()||1)}
  if(current.current.playing&&!actual)seek(current.current.i,true)
 }
 function update(s:Partial<Status>){current.current={...current.current,...s};set(current.current)}
 function stop(){
  session.current++;hush()
  if(audio.current){audio.current.onloadedmetadata=null;audio.current.onended=null;audio.current.ontimeupdate=null;audio.current.onerror=null;audio.current.pause();audio.current=null}
  if(ytReady.current)yt.current?.pauseVideo?.()
  if(screen.current&&!screen.current.paused)screen.current.pause()
 }
 function pause(){stop();update({playing:false,word:-1});write('pos-'+ep.id,current.current.i)}
 function sync(t:number,playing:boolean){
  const x=Math.max(0,t-shift.current),row=ep.lines[current.current.i]
  const cue=row?.cues?.findLast(c=>c[0]<=current.current.t)
  const end=(cue&&row?.cues?.find(c=>c[0]>cue[0])?.[0])||row?.end||ep.lines[current.current.i+1]?.t||duration
  if(playing&&repeat.current&&x>end-.06&&row&&x<end+.8){
   const goal=Math.max(0,(cue?.[0]??row.t)+shift.current)
   if(ytReady.current){update({t:cue?.[0]??row.t});yt.current.seekTo(goal,true)}
   else if(screen.current||audio.current){const a=(screen.current||audio.current)!;a.currentTime=goal+(ep.offset||0);if(a.paused)a.play().catch(()=>{})}
   return
  }
  if(useOriginal&&x>=ep.duration-.04){pause();update({t:ep.duration});write('pos-'+ep.id,0);return}
  const i=Math.max(0,ep.lines.findLastIndex(row=>row.t<=x+.03))
  if(i!==current.current.i)write('pos-'+ep.id,i)
  update({i,t:x,playing})
 }
 function seek(i:number,play=false,at?:number){
  const l=ep.lines[i];if(!l)return
  const t=at??l.t,end=ep.lines[i+1]?.t??ep.duration
  if(ep.youtube||ep.video){
   const goal=Math.max(0,t+shift.current)
   if(ep.youtube&&ytReady.current){yt.current.seekTo(goal,true);if(play){yt.current.unMute();yt.current.playVideo()}else yt.current.pauseVideo()}
   else if(ep.video&&screen.current){screen.current.currentTime=goal;if(play)screen.current.play().catch(()=>notify('请在视频上点播放'));else screen.current.pause()}
   else if(play)notify('视频还没就绪，请在画面上点播放')
   update({i,t,word:-1});write('pos-'+ep.id,i);return
  }
  stop();update({i,t,playing:play,word:-1});write('pos-'+ep.id,i)
  if(!play)return
  const run=session.current,active=()=>run===session.current
  function fail(){if(active())pause()}
  function advance(){
   if(!active())return
   if(repeat.current)seek(i,true)
   else if(i+1<ep.lines.length)seek(i+1,true)
   else{pause();update({t:ep.duration});write('pos-'+ep.id,0)}
  }
  if(actual){
   const src=ep.narration||url.current||ep.stream
   if(!src){fail();notify('音频正在读取，请稍后重试');return}
   const a=sound.current??(sound.current=new Audio());audio.current=a
   a.muted=false;a.volume=1
   const target=Math.max(0,t+(ep.offset||0)+shift.current)
   if(a.getAttribute('src')!==src)a.src=src
   a.onloadedmetadata=()=>{if(active())a.currentTime=target}
   if(a.readyState>=1)a.currentTime=target
   a.defaultPlaybackRate=rate.current;a.playbackRate=rate.current
   a.ontimeupdate=()=>{if(active()&&a.readyState>=1)sync(a.currentTime-(ep.offset||0),!a.paused)}
   a.onended=()=>{if(active()){if(repeat.current)seek(current.current.i,true);else{pause();update({t:ep.duration});write('pos-'+ep.id,0)}}}
   const err=()=>{if(!active())return;pause()
    if(useOriginal){originalSet(false);notify('原声暂不可用，已切换为慢读，请重新播放')}else notify(ep.narration?'请允许网站播放音频，稍后重试':'音频加载失败，请重选本机文件')}
   a.onerror=err;a.play().catch(err);return
  }
  say(l.de,rate.current,notify,{done:()=>setTimeout(advance,120),error:fail,speaker:i,mp3:lessons.some(x=>x.id===ep.id)?'/media/'+ep.id+'-'+i+'.mp3':undefined,progress:q=>{if(active())update({t:l.t+q*(end-l.t)})},word:w=>{if(active())update({word:w})}})
 }
 function toggle(){
  if(current.current.playing){pause();return}
  if(current.current.t>=duration-.02){seek(0,true);return}
  seek(current.current.i,true,actual?current.current.t:undefined)
 }
 const jump=(s:number)=>{const x=Math.min(duration-.05,Math.max(0,s));const i=Math.max(0,ep.lines.findLastIndex(l=>l.t<=x));seek(i,current.current.playing,actual?x:undefined)}
 function adjust(n:number){
  shift.current=Math.round(n*10)/10;delay(shift.current);write('sync-'+ep.id,shift.current)
  notify('字幕偏移 '+shift.current+' 秒')
 }
 const latest=useRef({seek,sync,toggle})
 latest.current={seek,sync,toggle}
 useEffect(()=>{
  let alive=true;rep(false);repeat.current=false;originalSet(true);videoFail(false);length(0)
  shift.current=read('sync-'+ep.id,0);delay(shift.current)
  const target=read('pos-'+ep.id,0)
  const prior=(window as any).hoermalAt
  if(visible&&prior?.id===ep.id){seek(prior.i,false,prior.at);delete (window as any).hoermalAt}
  else seek(ep.lines[target]?target:0)
  if(ep.stream){
   url.current=ep.stream
   fetch('./feed.json').then(r=>r.json()).then(data=>{
    const item=Array.isArray(data)&&data.find(f=>f.url===ep.url)
    if(alive&&item?.audio)url.current=item.audio
   }).catch(()=>{})
  }
  if(ep.media)mediaDB(ep.id).then(blob=>{
   if(!alive||!blob)return
   url.current=URL.createObjectURL(blob)
   if(ep.video&&screen.current){screen.current.src=url.current;screen.current.currentTime=ep.lines[target]?.t||0}
  }).catch(()=>notify('本机未找到音频'))
  if((window as any).hoermalPlay===ep.id){delete (window as any).hoermalPlay;setTimeout(()=>{if(alive)latest.current.seek(0,true)},40)}
  return ()=>{alive=false;stop();if(url.current.startsWith("blob:"))URL.revokeObjectURL(url.current);url.current=''}
 },[ep,visible])
 useEffect(()=>{
  if(!ep.youtube||!visible)return
  let cancelled=false,interval:any,initiated=false;setRates([1]);showRate(1)
  const w=window as any
  function attach(){
   if(cancelled||initiated||!w.YT?.Player||!document.getElementById('yt-target'))return
   initiated=true
   yt.current=new w.YT.Player('yt-target',{videoId:ep.youtube,width:'100%',height:'100%',playerVars:{playsinline:1,origin:window.location.origin,rel:0,cc_lang_pref:'de',...(ep.autoCaptions?{}:{cc_load_policy:1})},events:{
    onReady:({target:a}:any)=>{
     if(cancelled)return
     ytReady.current=true;videoFail(false)
     if(a.getDuration())length(a.getDuration())
     if(current.current.t>0)a.seekTo(current.current.t+shift.current,true)
     const options:number[]=a.getAvailablePlaybackRates?.()||[]
     setRates(options.length?options:[1]);showRate(a.getPlaybackRate()||1)
     setYoutubeRate(a,rate.current)
     interval=setInterval(()=>{if(!cancelled&&a.getPlayerState()===1)latest.current.sync(a.getCurrentTime(),true)},150)
    },
    onPlaybackRateChange:(e:any)=>{if(!cancelled&&e.data)showRate(e.data)},
    onStateChange:(e:any)=>{if(cancelled||!ytReady.current)return
     if(e.data===1){hush();const a=e.target;const opts=a.getAvailablePlaybackRates?.()||[];if(opts.length)setRates(opts);showRate(a.getPlaybackRate()||1);if(e.target.getDuration())length(e.target.getDuration())}
     if([0,1,2].includes(e.data))latest.current.sync(e.target.getCurrentTime(),e.data===1)
    },onError:()=>{if(!cancelled){videoFail(true);ytReady.current=false;update({playing:false})}}
   }})
  }
  if(!w.YT?.Player){
   w.onYouTubeIframeAPIReady=attach
   if(!document.getElementById('yt-script')){const js=document.createElement('script');js.id='yt-script';js.src='https://www.youtube.com/iframe_api';js.onerror=()=>{if(!cancelled)videoFail(true)};document.head.appendChild(js)}
  }else attach()
  const to=setTimeout(()=>{if(!ytReady.current&&!cancelled)videoFail(true)},12000)
  return()=>{cancelled=true;clearInterval(interval);clearTimeout(to);ytReady.current=false;yt.current?.destroy?.();yt.current=null}
 },[ep.youtube,ep.id,ep,visible])
 useEffect(()=>{applySpeed(speed)},[speed])
 useEffect(()=>{
  function handle(e:KeyboardEvent){if(e.code==='Space'&&!e.repeat&&['BODY','MAIN'].includes((e.target as HTMLElement)?.tagName)&&!document.querySelector('[role=dialog]')&&document.querySelector('.hero')){e.preventDefault();latest.current.toggle()}}
  window.addEventListener('keydown',handle);return()=>window.removeEventListener('keydown',handle)
 },[])
 return {...status,applySpeed,displayRate:ep.youtube?shown:speed,options:ep.youtube?ytRates:speeds,duration,offset,adjust,screen,sync,videoError,original,toggleOriginal:()=>{pause();originalSet(!original);update({t:ep.lines[current.current.i]?.t||0})},pause,toggle,jump,seek,loop,toggleLoop:()=>{repeat.current=!repeat.current;rep(repeat.current);notify(repeat.current?'单句循环已开启':'连续播放')}}
}
function setYoutubeRate(a:any,n:number){
 const options:number[]=a.getAvailablePlaybackRates()||[1]
 const best=options.reduce((best,x)=>Math.abs(x-n)<Math.abs(best-n)?x:best,1)
 a.setPlaybackRate(best)
}
export type Player=ReturnType<typeof usePlayer>
const levels=Array.from({length:85},(_,i)=>Math.round(4+((Math.sin(i*5.34)+1.5)*9+5*Math.sin(8*i))*(.45+.7*Math.sin(i/6)**2)))
export function Speed({speed,change,options=speeds}:{speed:number,change:(n:number)=>void,options?:number[]}){
 const available=Array.from(new Set([...options,speed,1])).sort((a,b)=>a-b)
 return <div className="rateBox">
  <label className="rateLabel"><span>{speed}×</span><ChevronDown size={13}/><select aria-label="播放速度" value={speed} onChange={e=>change(Number(e.target.value))}>
  {available.map(n=><option key={n} value={n}>{n}×{n===1?' 原速':''}</option>)}</select></label>
  <button type="button" aria-label="恢复 1 倍原速" title="恢复 1 倍原速" className="resetRate" aria-pressed={speed===1} onClick={()=>change(1)}>1× 原速</button>
 </div>
}
export function Hero({ep,p,index,choose,speed,change}:{ep:Episode,p:Player,index:number,choose:()=>void,speed:number,change:(n:number)=>void}){
 const pct=Math.min(1,p.t/p.duration)||0
 const [mini,setMini]=useState(false)
 useEffect(()=>{function f(){setMini((document.getElementById('hero')?.getBoundingClientRect().bottom??300)<16)}
 window.addEventListener('scroll',f,{passive:true});return()=>window.removeEventListener('scroll',f)},[])
 const controls=<div className="transport">
 <button title="后退 10 秒" aria-label="后退 10 秒" className="skip" onClick={()=>p.jump(p.t-10)}><RotateCcw/><span>10</span></button>
 <button className="play" aria-label={p.playing?'暂停':'播放'} onClick={p.toggle}>{p.playing?<Pause fill="currentColor"/>:<Play fill="currentColor" style={{marginLeft:3}}/>}</button>
 <button title="前进 10 秒" aria-label="前进 10 秒" className="skip" onClick={()=>p.jump(p.t+10)}><RotateCw/><span>10</span></button>
 </div>
 return <><section id="hero" className="hero">
 <div className="sky"/><div className="herotext">
 <div className="meta"><button onClick={choose} className="listbtn"><ListMusic size={18}/>播客列表<ChevronDown size={15}/></button>
 {index<3?<span className="episode">EP. 0{index+1}</span>:<span className="episode">{ep.from.split(' · ')[0]}</span>}<i/> <span>{ep.level}</span></div>
 <h1 className={ep.title.length>24?'long':''} lang="de">{ep.title}</h1>
 <div className="subtitle">{ep.zh}{ep.url&&<a href={ep.url} target="_blank" rel="noreferrer">原节目 <ExternalLink size={14}/></a>}</div>
 <div className="deck">{controls}<div className="timeline">
 <div className="wave">{levels.map((h,i)=><b key={i} style={{height:h,background:i/levels.length<=pct?'#193e64':undefined}}/>)}
 <input type="range" min="0" max={p.duration} step="0.1" value={p.t} aria-label="播放进度" onChange={e=>p.jump(+e.target.value)}/></div>
 <div className="times"><span>{stamp(p.t)}</span><span>{stamp(p.duration)}</span></div></div>
 <Speed speed={p.displayRate} options={p.options} change={change}/><button className={'loop icon '+(p.loop?'on':'')} title="单句循环" aria-label="单句循环" aria-pressed={p.loop} onClick={p.toggleLoop}><Repeat1 size={22}/></button>
 </div></div></section>
 {mini&&!ep.youtube&&!ep.video&&<div className="mini"><button onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}>{stamp(p.t)} / {stamp(p.duration)}</button>{controls}<button className={'icon '+(p.loop?'on':'')} title="单句循环" onClick={p.toggleLoop}><Repeat1 size={20}/></button></div>}
 </>
}
