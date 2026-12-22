"use client"
import {useState,useEffect,useRef,useMemo} from 'react'
import {Headphones,Mic,BookMarked,Upload,Bookmark,Volume2,BookOpenText,Highlighter,Check,Plus,ChevronDown,Play,AudioLines,Settings2,X,MessageCircle,ChevronRight,FileText,Languages} from 'lucide-react'
import {device,stopDevice} from './device'
import {lessons,narrate,glossFor,tokenize,type Line,type Episode,type Meaning,type Phrase} from './content'
import {type Card,type Save,read,write,say,hush,stamp,idFor,translate,coach,dateKey} from './util'
import {captionParts,currentTimecode,useFollow,FollowToggle,CueRail,VideoTitle} from './follow'
import {munich,munichSentenceFor} from './munich'
import {adjustVoiceSpeed} from './sound'
import {Hero,usePlayer,Speed} from './player'
import {Talk} from './talk'
import {Review} from './review'
import {SelectionTools} from './selection'
import {Library,Import} from './library'
export type Common={cards:Card[],save:Save,speak:(s:string)=>void,notify:(s:string)=>void}
type Mode='德语'|'德英'|'三语'
type Pop={x:number,y:number,info:Meaning,at:number,phrase?:Phrase,kind:'单词'|'表达',time?:number}
function highlightTranslation(source:string,gloss:string|undefined,en:boolean){
 const target=gloss?.split(' (')[0].split('…')[0]?.trim()
 if(!target)return source
 const i=source.toLowerCase().indexOf(target.toLowerCase()),j=i+target.length
 if(i<0||en&&(/[a-z]/i.test(source[i-1]||'')||/[a-z]/i.test(source[j]||'')))return source
 return <>{source.slice(0,i)}<mark>{source.slice(i,j)}</mark>{source.slice(j)}</>
}
const tabs=['播客精听','口语陪练','复习本']
const icons=[Headphones,Mic,BookMarked]
export function Modal({close,children,title,small=false}:{close:()=>void,children:React.ReactNode,title:string,small?:boolean}){
 const ref=useRef<HTMLDivElement>(null)
 useEffect(()=>{const before=document.body.style.overflow;document.body.style.overflow='hidden'
 const prev=document.activeElement as HTMLElement;ref.current?.focus()
 const key=(e:KeyboardEvent)=>{if(e.key==='Escape')close()
 if(e.key==='Tab'){const all=Array.from(ref.current?.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],input,textarea,select')||[])
 if(!all.length)return
 if(e.shiftKey&&document.activeElement===all[0]){e.preventDefault();all.at(-1)?.focus()}
 if(!e.shiftKey&&document.activeElement===all.at(-1)){e.preventDefault();all[0].focus()}}}
 document.addEventListener('keydown',key);return()=>{document.body.style.overflow=before;document.removeEventListener('keydown',key);prev?.focus({preventScroll:true})}},[])
 return <div className="scrim" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}><div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className={'modal '+(small?'small':'')}><div className="modalhead"><h2>{title}</h2><button className="icon" aria-label="关闭" onClick={close}><X size={21}/></button></div>{children}</div></div>
}
export default function Home(){
 const [tab,setTab]=useState(0),[eid,setId]=useState('umweg'),[mine,setMine]=useState<Episode[]>([]),[weekly,setWeekly]=useState<Episode[]>([])
 const eps=[...lessons.filter(l=>!mine.some(m=>m.id===l.id)),...weekly.filter(w=>!mine.some(m=>m.id===w.id)),...mine],ep=eps.find(e=>e.id===eid)||eps.find(e=>e.id==='umweg')||eps[0]
 const [cards,setCards]=useState<Card[]>([]),[mode,modeSet]=useState<Mode>('三语'),[speed,setSpeed]=useState(1),[pop,setPop]=useState<Pop|null>(null)
 const [toast,msg]=useState(''),timer=useRef<any>(null),[modal,show]=useState(''),[hosted,enable]=useState(false),[net,allow]=useState(false)
 const [localAI,local]=useState(false),[percent,progress]=useState(-1),[failed,fail]=useState(false)
 const ai=hosted||localAI
 async function load(){
  fail(false);progress(0)
  try{await device('init',{},progress);local(true);notify('本机陪练已就绪')}catch{stopDevice();fail(true)}finally{progress(-1)}
 }
 const [auto,setAuto]=useState(true),[topic,setTopic]=useState(''),[loaded,ready]=useState(false)
 const [today,day]=useState(''),[now,time]=useState(0),[highlight,hi]=useState(''),[edit,setEdit]=useState<Episode|undefined>()
 const notify=(s:string)=>{msg(s);clearTimeout(timer.current);timer.current=setTimeout(()=>msg(''),2900)}
 const p=usePlayer(ep,speed,notify,tab===0)
 const film=!!(ep.youtube||ep.video)
 const focus=currentTimecode(ep.lines[p.i],p.t)
 const study=useFollow(ep.id,mode+'-'+p.i+'-'+focus,tab===0)
 function change(n:number){
  setSpeed(n);write('speed',n)
  if(tab===0)p.applySpeed(n)
  adjustVoiceSpeed(n)
  if(n===1)notify('1× · 已恢复原速')
 }
 const speak=(s:string)=>{p.pause();say(s,speed,notify)}
 useEffect(()=>{
  if(new URLSearchParams(location.search).has('video'))show('import')
  // Earlier imports could shadow the built-in video. Keep them as personal copies.
  const imports=read<Episode[]>('mine',[])
  const personal=imports.find(e=>e.id==='munich')
  if(personal)personal.id='local-munich'
  setMine(imports)
  const savedCards=read<Card[]>('cards',[])
  if(personal)for(const card of savedCards)if(card.ep==='munich'&&personal.lines[card.at]?.de===card.context)card.ep=personal.id
  if(!read('munich-sentences-v1',false)){
   const pos=read('pos-munich',0)
   for(const card of savedCards){
    if(card.ep!==munich.id)continue
    card.at=munichSentenceFor(card.at,card.onset,card.de)
    card.onset=munich.lines[card.at].t
    card.stamp=stamp(card.onset)
   }
   if(write('cards',savedCards)&&write('pos-munich',munichSentenceFor(pos)))write('munich-sentences-v1',true)
  }
  setCards(savedCards);setId(read('episode','umweg'));const newMode=read<string>('mode','三语');modeSet(newMode==='德英'||newMode==='德语'?newMode:'三语');setSpeed(read('speed',1));allow(read('online',false));setAuto(read('auto',true))
  const tick=()=>{day(dateKey());time(Date.now())};tick();const timer=setInterval(tick,30000)
  ready(true);window.speechSynthesis?.getVoices()
  function section(){
   const name=location.hash.slice(1)
   if(name==='podcasts'){
    p.pause();setTab(0);show('library')
    history.replaceState(null,'',location.pathname+location.search+'#listen')
    return
   }
   if(name==='b1'){setId('umweg');write('episode','umweg');setTab(0);return}if(name==='coffee'||name==='munich'){setTab(0);setId(name);write('episode',name);return}if(name==='talk'||name==='review'||name==='listen'){p.pause();setTab(name==='talk'?1:name==='review'?2:0)}}
  section();window.addEventListener('hashchange',section)
  enable(false)
  // Use the deployed script version so a new collection replaces a cached list.
  fetch('./lessons.json'+new URL(import.meta.url).search,{cache:'no-cache'}).then(r=>r.json()).then(j=>{if(Array.isArray(j)){const w=j.filter(e=>!lessons.some(l=>l.id===e.id));for(const ep of w)if(ep.youtube)write('yt-captions-'+ep.youtube,ep.lines.map((l:Line)=>[stamp(l.t)+' '+l.de,l.en,l.zh].join(' | ')).join('\n'));setWeekly(w.map(narrate));write('weekly',w)}}).catch(()=>setWeekly(read<Episode[]>('weekly',[]).map(narrate)))
  function esc(e:KeyboardEvent){if(e.key==='Escape'){setPop(null);hi('')}}
  window.addEventListener('keydown',esc)
  return()=>{window.removeEventListener('hashchange',section);clearInterval(timer);window.removeEventListener('keydown',esc)}
 },[])
 useEffect(()=>{if(loaded&&!write('cards',cards))notify('本地空间不足，复习本未能保存')},[cards,loaded])
 const pending=cards.filter(c=>c.due<=now).length
 const saved=(s:string)=>cards.some(c=>c.id===idFor(s))
 const known=(s:string)=>s.toLowerCase().normalize('NFC').replace(/[^À-ɏa-z0-9]/gi,'')
 const learned=new Set(cards.filter(c=>c.type!=='整句'||c.de.split(/\s+/).length<=14).map(c=>known(c.de)))
 const suggested=ep.phrases.filter(q=>!learned.has(known(q.de))&&!learned.has(known(q.mark))&&!cards.some(c=>c.ep===ep.id&&c.at===q.at&&c.type==='整句'))
 const save:Save=(info,type,at,chat,note,selection)=>{
  const id=idFor(info.de)
  if(saved(info.de)){
   if(chat?.auto)return
   setCards(old=>old.filter(x=>x.id!==id));notify('已从复习本移除');return
  }
  const row=ep.lines[at],wordAt=row?.de.indexOf(ep.phrases.find(x=>known(x.de)===known(info.de))?.mark||info.de)
  const onset=selection?selection.onset:chat?undefined:pop?.info.de===info.de&&pop?.time!==undefined?pop.time:row?.cues?.findLast(c=>c[1]<=wordAt)?.[0]
  const ts=Date.now(),entry:Card={de:info.de,en:info.en,zh:info.zh,id,type,onset,source:chat?chat.topic:ep.title,at,ep:chat?undefined:ep.id,context:selection?.context??chat?.context??ep.lines[at]?.de,stamp:chat?dateKey():stamp((ep.offset||0)+(onset??ep.lines[at]?.t??0)),created:ts,due:ts,stage:0,note:chat?.note||note}
  setCards(old=>[entry,...old.filter(x=>x.id!==id)]);time(ts);notify(chat?.auto?'已把这句说法记进复习本':'已加入复习本')
 }
 function go(n:number){history.replaceState(null,'',location.pathname+location.search+['#listen','#talk','#review'][n]);p.pause();setTab(n);setPop(null);show('');window.scrollTo(0,0)}
 function choose(id:string,i?:number,at?:number){
  go(0);setId(id);write('episode',id)
  if(i!==undefined){
   write('pos-'+id,i)
   if(at!=null)(window as any).hoermalAt={id,i,at};if(ep.id===id&&tab===0){p.seek(i,false,at);delete (window as any).hoermalAt}
   study.set(true)
  }
 }
 function open(name:string){p.pause();setPop(null);show(name)}
 function setCloud(b:boolean){allow(b);write('online',b)}
 function add(ep:Episode){
  const next=[ep,...mine.filter(m=>m.id!==ep.id)]
  if(!write('mine',next)){notify('浏览器的存储空间不足，请先移除旧素材');return}
  setMine(next);setEdit(undefined);choose(ep.id)
 }
 function askPop(e:React.MouseEvent<HTMLElement>,info:Meaning,at:number,phrase?:Phrase,kind:Pop['kind']='单词'){
  p.pause()
  const r=e.currentTarget.getBoundingClientRect()
  const l=ep.lines[at]
  const start=Number(e.currentTarget.dataset.pos??l.de.indexOf(phrase?.mark||info.de))
  const time=l.cues?.findLast(c=>c[1]<=start)?.[0]
  const selected={x:r.left+r.width/2,y:r.bottom,info,at,phrase,kind,time}
  setPop(selected)
  if((!info.en||!info.zh)&&(net||ai))lookup(selected)
 }
 async function lookup(sel:Pop){
  try{
   const t=sel.info.de
   const result=ai?await coach('word',{word:t,sentence:ep.lines[sel.at].de}):{en:await translate(t,'de','en'),zh:await translate(t,'de','zh')}
   if(typeof result.en==='string'&&typeof result.zh==='string')setPop(o=>o?.info.de===t?{...o,info:{de:t,en:result.en,zh:result.zh}}:o)
  }catch{notify('在线查询暂不可用，可手动添加释义')}
 }
 const common={cards,speak,save,notify}
 const startTalk=(phrase='')=>{setTopic(phrase);go(1)}
 const segmented=useMemo(()=>ep.lines.some(l=>(l.cues?.length||0)>1),[ep])
 // Focusable inline words block native drag selection in Chromium.
 const [keyboardWords,setKeyboardWords]=useState(false)
 const studyRows=useMemo(()=>tab!==0?null:ep.lines.map((l,i)=>{
 const parts=captionParts(l),phrases=suggested.filter(x=>x.at===i)
 const spans=phrases.map(x=>({start:l.de.indexOf(x.mark),len:x.mark.length,p:x})).filter(x=>x.start>=0)
 let wordIndex=0
 return parts.map(({t,from,text},part)=>{
 const active=p.i===i&&t===focus,last=part===parts.length-1
 let offset=from
 return <div className={'line '+(active?'active':'')} aria-current={active?'true':undefined} key={i+'-'+part}>
 <button className="stamp" title="从这句开始播放" aria-label={'播放 '+stamp(t)} onClick={()=>{study.set(true);active&&p.playing?p.pause():p.seek(i,true,t)}}>{active?<AudioLines size={15}/>:<Play size={13} fill="currentColor"/>}{stamp(t)}</button>
 <div className="words"><div className="de" lang="de" data-from={from} data-row={i}>{tokenize(text).map((word,j)=>{
 const start=offset;offset+=word.length
 if(!(j%2))return word
 const index=wordIndex++,key=i+'-'+index
 const hit=spans.find(s=>start>=s.start&&start<s.start+s.len)
 return <span key={j} role="button" tabIndex={keyboardWords?0:undefined} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.currentTarget.click()}}} data-pos={start} className={'word '+(active&&l.cues?'segment ':'')+(hit?'marked ':'')+(active&&p.word===start?'spoken ':'')+(pop&&highlight===key?'look':'')} onClick={e=>{if(window.getSelection()?.isCollapsed){hi(key);askPop(e,glossFor(l,index,word),i,hit?.p)}}}>{word}</span>
 })}</div>
 {last&&<>
 {(mode==='德英'||mode==='三语')&&l.en&&<div className="en" lang="en">{highlightTranslation(l.en,pop?.at===i?pop.info.en:'',true)}</div>}
 {(mode==='三语')&&l.zh&&<div className="zh">{highlightTranslation(l.zh,pop?.at===i?pop.info.zh:'',false)}</div>}
 {l.original&&<details className="compare"><summary>查看原字幕</summary>{l.original}</details>}
 {(!l.zh||!l.en)&&mode!=='德语'&&<button className="textbtn" onClick={e=>askPop(e,l,i,undefined,'表达')}><Languages size={15}/>查看或补充译文</button>}
 </>}
 </div>
 <Mark saved={saved(l.de)} label="整句" onClick={()=>save(l,'整句',i)}/></div>
 })
 }),[ep,mode,keyboardWords,p.i,focus,p.word,p.playing,cards,pop,highlight,ai,net,tab,speed,p.offset,p.original,p.duration])
 return <><header><div className="wrap top"><button className="brand" onClick={()=>go(0)}><img src="./favicon.svg" alt=""/>Hör mal!</button>
 <nav>{tabs.map((name,i)=>{const Icon=icons[i];return <button key={i} onClick={()=>{if(i===1)setTopic('');go(i)}} aria-current={tab===i?'page':undefined}><Icon size={20}/>{name}{i===2&&pending>0&&<span className="badge">{pending}</span>}</button>})}</nav>
 <div className="headright"><button className="importBtn" onClick={()=>{setEdit(undefined);open('import')}}><Upload size={17}/>导入素材</button>
 <button className="profile" onClick={()=>open('settings')} aria-label="Birb 的学习设置"><span>B</span><ChevronDown size={15}/></button></div>
 </div></header>
 <main className="wrap">
 {tab===0?<>{film?<VideoTitle ep={ep} p={p} choose={()=>open('library')} change={change}/>:<Hero ep={ep} p={p} speed={speed} change={change} index={eps.indexOf(ep)} choose={()=>open('library')}/>}
 {(ep.youtube||ep.video)&&<section className="screen paper"><div className="picture" key={ep.id}>{ep.youtube?<div id="yt-target"/>:<video controls playsInline ref={p.screen} onRateChange={e=>{const v=e.currentTarget;if(v.readyState&&v.playbackRate!==speed&&v.playbackRate>0){setSpeed(v.playbackRate);write("speed",v.playbackRate)}}} onSeeked={e=>p.sync(e.currentTarget.currentTime,!e.currentTarget.paused)} onTimeUpdate={e=>p.sync(e.currentTarget.currentTime,!e.currentTarget.paused)} onPlay={e=>p.sync(e.currentTarget.currentTime,true)} onPause={e=>p.sync(e.currentTarget.currentTime,false)} onLoadedMetadata={e=>{e.currentTarget.playbackRate=speed}}/>}</div><CueRail ep={ep} p={p} mode={mode} edit={()=>{setEdit(ep);open('import')}}/></section>}
 <div className="split">
 <section className={"paper transcript "+(film?"filmStudy":"")}>
 <div className="panelHead"><h2><BookOpenText className="txtIcon" size={22}/>{ep.autoCaptions?'字幕原稿':'对照文稿'}</h2>
 <div className="modes">{(['德语','德英','三语'] as Mode[]).map(m=><button key={m} aria-pressed={m===mode} onClick={()=>{modeSet(m);write('mode',m)}}>{m}</button>)}</div>
 <FollowToggle {...study} area="学习区"/></div>
 {(ep.youtube||ep.media||ep.stream)&&<div className="syncbar"><span>字幕校时</span><button onClick={()=>p.adjust(p.offset-.5)}>提前 0.5 秒</button><button title="重置" onClick={()=>p.adjust(0)}>{p.offset>0?'+':''}{p.offset} s</button><button onClick={()=>p.adjust(p.offset+.5)}>延后 0.5 秒</button></div>}
 {ep.autoCaptions&&<div className="sourceNotice">德语自动字幕已按整句整理，个别转写和起点可能有误。{ep.raw&&<a href={ep.raw} target="_blank" rel="noreferrer">查看原始分行</a>}</div>}
 {(ep.media||ep.youtube)&&ep.approx&&<div className="sourceNotice">文稿按字数估算时间，导入带时间戳的字幕可更准确地同步。</div>}
 {ep.stream&&<div className="sourceNotice excerpt"><span><a target="_blank" href={ep.url} rel="noreferrer">{ep.from}</a> · {stamp(ep.offset||0)} 起</span><button className="textbtn" onClick={p.toggleOriginal}>{p.original?'原声 · 切换到慢读':'慢读 · 切换到原声'}</button></div>}
 {ep.url&&!ep.stream&&!ep.youtube&&<div className="sourceNotice">{ep.from} · 以下为独立练习对话，<a href={ep.url} target="_blank" rel="noreferrer">收听原节目</a></div>}
 {ep.aligned&&<div className="sourceNotice">已用本机音视频匹配句子，未匹配处按相邻时间估算。</div>}
 {ep.corrected&&<div className="sourceNotice">按 YouTube 自动字幕的起点同步，浅黄色为当前片段。已按上下文校订，尚未逐句听校。点视频旁的短句即可跳听。</div>}
 <div className="rows" data-mode={mode} data-segmented={segmented} ref={study.ref} {...study.handlers} onPointerDownCapture={()=>setKeyboardWords(false)} onKeyDownCapture={e=>{if(e.key==='Tab')setKeyboardWords(true)}} aria-label="学习区字幕" role="region" tabIndex={0}>
 {studyRows}</div>
 <p className="selectionTip">点词查义，划选德语收藏短语，点右侧书签收藏整句。</p>
 <SelectionTools key={ep.id} ep={ep} save={save} saved={saved} pause={p.pause}/>
 </section>
 <aside><section className="paper phrases">
 <div className="panelHead"><h2><Highlighter size={22} className="goldIcon"/>地道表达 <span className="count">{suggested.length}</span></h2></div>
 {!!suggested.length&&<div key={ep.id} className="phraseList" role="region" aria-label="地道表达" tabIndex={suggested.length>5?0:undefined}>
 {suggested.map(q=><div key={q.at+'-'+q.de} className="phrase">
 <div className="phraseinfo"><div><button className="phraseName" lang="de" onClick={e=>askPop(e,q,q.at,q,'表达')}>{q.de}</button><button aria-label={'朗读 '+q.de} className="pronounce" onClick={()=>speak(q.de)}><Volume2 size={17}/></button></div>
 <p>{q.zh||q.en||'点开查看原句'}</p></div>
 <button className={'plus '+(saved(q.de)?'added':'')} aria-label={(saved(q.de)?'取消收藏 ':'收藏 ')+q.de} onClick={()=>save(q,'表达',q.at,undefined,q.note)}>{saved(q.de)?<Check size={18}/>:<Plus size={18}/>}</button>
 </div>)}
 </div>}
 {!suggested.length&&!!ep.phrases.length&&<div className="empty scored"><Check size={27}/><p>这期的表达你已全部收藏。</p><button className="textbtn" onClick={()=>go(2)}>去复习本练习</button></div>}
 {!ep.phrases.length&&<p className="muted pad">暂时没识别到常用表达。可以点文稿中的单词或收藏整句。</p>}
 <button className="practiceNext" onClick={()=>startTalk((suggested[0]||ep.phrases[0])?.de)}><MessageCircle size={18}/>用本期表达练口语<ChevronRight size={16}/></button></section>
 <div className="source">{ep.from} · {ep.youtube||ep.media||ep.stream&&p.original?'原声':ep.narration?'德语神经语音':'德语合成朗读'}</div>
 </aside>
 </div></>:tab===1?<Talk {...common} defaultPhrase={topic} auto={auto} net={net} ai={ai} speed={speed} change={change} today={today} settings={()=>open('settings')}/>:<Review {...common} now={now} setCards={setCards} from={c=>{if(c.ep&&eps.some(e=>e.id===c.ep))choose(c.ep,c.at,c.onset);else if(!c.ep)startTalk(c.de);else notify('原播客已移除，保留了原句')}} onStart={()=>go(0)}/>}
 </main>
 {pop&&<><div className="dismiss" onClick={()=>{setPop(null);hi('')}}/><div role="dialog" aria-label="释义" className="popover" style={{left:Math.max(12,Math.min(pop.x-168,window.innerWidth-356)),top:Math.max(10,Math.min(pop.y+8,window.innerHeight-369))}}>
 <div className="flex"><strong>{pop.info.de}</strong><button className="icon blue" aria-label="朗读" onClick={()=>speak(pop.info.de)}><Volume2 size={20}/></button><button className="icon end" aria-label="关闭释义" onClick={()=>{setPop(null);hi('')}}><X size={18}/></button></div>
 {pop.info.en||pop.info.zh?<><p>{pop.info.en}</p><p>{pop.info.zh}</p></>:<><div className="muted">可查询译文，或收藏后在复习本中编辑。</div>
 <button className="textbtn" onClick={()=>lookup(pop)}>{ai?'在线查询':'通过 MyMemory 查询此项'}</button></>}
 {pop.phrase&&<div className="popNote">{pop.kind==='单词'&&<button className="phraseName" onClick={()=>setPop({...pop,kind:'表达',info:pop.phrase!})}>{pop.phrase.de} · {pop.phrase.zh}</button>}<p>{pop.phrase.note}</p></div>}
 <div className="actions"><button className="secondary" onClick={()=>{p.seek(pop.at,true,pop.time);setPop(null);hi('');study.set(true)}}><Play size={15}/>听原句</button>
 <button className="primary" onClick={()=>{save(pop.info,pop.kind,pop.at,undefined,pop.phrase?.note);setPop(null);hi('')}}>{saved(pop.info.de)?<Check size={16}/>:<Plus size={16}/>}{saved(pop.info.de)?'已加入复习本':'加入复习本'}</button></div>
 </div></>}
 {modal==='settings'&&<Modal title="学习设置" small close={()=>show('')}><div className="setting"><span>德语语速</span><Speed speed={speed} change={change}/></div>
 <div className="setting"><span>原创短文 · 德语双声</span><button className="textbtn" onClick={()=>{choose("coffee",0)}}>听《拿错的咖啡》</button></div><label className="setting">自动收藏口语求助中的说法<input type="checkbox" checked={auto} onChange={e=>{setAuto(e.target.checked);write('auto',e.target.checked)}}/></label>
 {!hosted&&<><div className="setting"><strong>本机 AI 陪练</strong>{localAI?<button className="textbtn" onClick={()=>{stopDevice();local(false)}}>关闭本机模型</button>:percent>=0?<button className="textbtn" onClick={()=>{stopDevice();progress(-1)}}>正在加载 {percent}% · 取消</button>:<button className="textbtn" onClick={load}>下载并开启</button>}</div><p className="muted">可用中英文自由提问、跟进对话和纠错。需要 WebGPU，首次加载 Qwen 约 1 GB，后续优先使用本机缓存。模型可能出错，请核对重要译文。</p>{failed&&<p className="danger">模型未能加载，请检查 WebGPU 支持和网络，或使用内置情景练习。</p>}</>}{!ai&&<><label className="setting">允许在线翻译<input type="checkbox" checked={net} onChange={e=>setCloud(e.target.checked)}/></label>
 <p className="muted">开启后，超出内置词库的查询、口语求助和导入时选中的文字会发给 MyMemory。免费翻译有每日限额，请勿发送隐私内容。</p></>}
 <p className="muted">{localAI?'已启用本机陪练，对话和翻译在此设备上处理。':hosted?'已连接智能陪练。对话和需要分析的文稿会发送至 OpenAI。':'当前使用内置情景陪练，支持常用表达和日常对话。'}</p>
 <div className="setting"><strong>Birb 的学习记录</strong>{cards.length} 条收藏</div><p className="muted">复习本、导入素材和对话记录只保存在当前浏览器。更换设备或清除网站数据后无法找回。内置练习使用预先录制的德语神经合成语音。新导入的纯文字和实时生成的内容会使用设备上的德语语音。</p>
 <button className="primary full" onClick={()=>show('')}>完成</button></Modal>}
 {modal==='library'&&<Library {...{eps,choose:(id:string,play?:boolean)=>{choose(id);if(play){if(ep.id===id)p.seek(0,true);else (window as any).hoermalPlay=id}},mine,ep,notify}} upload={(e)=>{setEdit(e);open('import')}} close={()=>show('')} remove={id=>{const next=mine.filter(e=>e.id!==id);setMine(next);write('mine',next);if(id===ep.id)choose('umweg')}}/>}
 {modal==='import'&&<Import ai={ai} net={net} editing={edit} close={()=>show('')} add={add} notify={notify}/>}
 {toast&&<div className="toast" role="status">{toast}</div>}
 </>
}
export function Mark({saved,label,onClick}:{saved:boolean,label:string,onClick:()=>void}){
 return <button className={'icon mark '+(saved?'saved':'')} title={saved?'移出复习本':'收藏'+label} aria-label={saved?'移出复习本':'收藏'+label} aria-pressed={saved} onClick={onClick}><Bookmark size={20} fill={saved?'currentColor':'none'}/></button>
}
