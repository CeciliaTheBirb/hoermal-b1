"use client"
import {useState,useRef,useEffect} from 'react'
import {Mic,Volume2,SendHorizontal,Lightbulb,RotateCcw,Square,Languages,AudioLines,MessageCircle,ChevronDown,Settings2} from 'lucide-react'
import {say,prime} from './sound'
import {TalkMic} from './listen'
import {hasDevice} from './device'
import {type Meaning,asMeaning,lessons} from './content'
import {type Common,Mark,Modal} from './page'
import {Speed} from './player'
import {idFor,read,write,coach,translate,hush} from './util'
import {topics,localAnswer,cleanAsk,correction} from './topics'
type Msg={me?:string,line?:Meaning,tip?:string,learn?:Meaning,source?:string}
export function Talk({defaultPhrase,auto,net,ai,speed,change,today,cards,speak,save,notify,settings}:Common&{defaultPhrase:string,auto:boolean,net:boolean,ai:boolean,speed:number,change:(s:number)=>void,today:string,settings:()=>void}){
 const linked=lessons.find(e=>e.phrases.some(p=>p.de===defaultPhrase)||e.lines.some(p=>p.de===defaultPhrase))
 const sourceIdx=topics.findIndex(t=>t.slice(1).some(x=>x.split('|')[0]===defaultPhrase))
 const defaultIdx=defaultPhrase?(linked?({berlin:1,food:0,coffee:3,umweg:5,munich:1}[linked.id]??1):sourceIdx>=0?sourceIdx:1):Math.abs(Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000))%topics.length
 const [idx,select]=useState(defaultIdx),[dialog,show]=useState(false),[input,type]=useState(''),[busy,wait]=useState(false),[lang,language]=useState('de-DE'),[listening,hear]=useState(false),[help,ask]=useState(false),[micHelp,showMic]=useState(false),[autoplay,toggle]=useState(true)
 const t=topics[idx],key='talk-b1-'+today+'-'+idx+'-'+defaultPhrase
 const [log,setLog]=useState<Msg[]>([]),[step,advance]=useState(0)
 const box=useRef<HTMLDivElement>(null),rec=useRef<any>(null),active=useRef(true)
 const [view,mode]=useState<'idle'|'call'|'summary'|'text'>('idle')
 const [phase,status]=useState('准备好就开始'),[keyboard,showKeyboard]=useState(false)
 const live=useRef(false),turn=useRef(0),spokenLang=useRef('de-DE'),sequence=useRef(0)
 const callbacks=useRef({process:async(s:string)=>{},listen:()=>{}})
 const [engine,chooseEngine]=useState<'browser'|'local'>('local')
 const [reason,setReason]=useState(''),[starting,connect]=useState(false)
 const normalLang=engine==='local'?'auto':'de-DE'
 const meter=useRef<HTMLDivElement>(null),mic=useRef<TalkMic|null>(null)
 const typing=useRef(false),pace=useRef(speed)
 pace.current=speed
 useEffect(()=>{chooseEngine(read('asr','local'))},[])
 function cut(){
  ++turn.current
  const r=rec.current;rec.current=null
  if(r)try{r.abort()}catch{}
  mic.current?.pause();hear(false);hush()
 }
 function release(){mic.current?.close();mic.current=null}
 function block(msg:string){
  release();showMic(true);setReason(msg);typing.current=true;showKeyboard(true);status('麦克风需要检查');connect(false)
 }
 function listenNext(){
  if(!live.current||!active.current)return
  if(typing.current||!mic.current){status('输入后按发送');return}
  mic.current.listen(spokenLang.current)
 }
 function readTurn(lines:string[]){
  if(!live.current)return
  cut()
  const token=turn.current
  function next(){
   if(!live.current||token!==turn.current||!active.current)return
   const s=lines.shift()
   if(!s){callbacks.current.listen();return}
   status('正在说话…')
   say(s,pace.current,notify,{done:next,error:()=>{listenNext();notify('未能播放语音，请检查设备的德语语音')}})
  }
  next()
 }
 async function prepare(asr:'local'|'browser',first?:string,override?:string){
  cut();release();connect(true);showMic(false);showKeyboard(false);typing.current=false
  spokenLang.current=override??(asr==='local'?'auto':'de-DE');language(spokenLang.current)
  chooseEngine(asr);write('asr',asr)
  let opened=false
  const voice=new TalkMic(asr==='local',{
   state:s=>status(s),level:n=>{meter.current?.style.setProperty('--level',String(n))},
   heard:b=>hear(b),answer:text=>{if(live.current)callbacks.current.process(text)},
   error:msg=>{if(active.current&&live.current&&mic.current===voice){block(msg);if(!opened&&first)readTurn([first])}}
  })
  mic.current=voice
  const ok=await voice.open();opened=ok
  if(!live.current||!active.current||mic.current!==voice||!ok)return
  connect(false)
  if(first)readTurn([first]);else listenNext()
 }
 function begin(){
  sequence.current++;live.current=true;mode('call')
  type('');ask(false);showMic(false);showKeyboard(false);prime()
  const first=initial();record([first],0)
  void prepare(engine,first.line!.de)
 }
 function finish(){
  live.current=false;sequence.current++;cut();release();connect(false);wait(false);type('');mode('summary');language('de-DE')
  write(key,{log,step})
  if(box.current)box.current.scrollTop=0
 }
 function switchMic(value:string){
  spokenLang.current=value;language(value)
  if(!mic.current){void prepare(engine,undefined,value);return}
  cut();showMic(false);typing.current=false;showKeyboard(false);listenNext()
 }
 function typeInstead(){
  if(typing.current){void prepare(engine);return}
  cut();release();typing.current=true;showKeyboard(true);connect(false);status('输入后按发送')
 }

 const initial=():Msg=>({line:asMeaning(t[1]),tip:defaultPhrase?'这次试着用上「'+defaultPhrase+'」。':undefined})
 useEffect(()=>{active.current=true;const prev=read(key,{log:[initial()],step:0});setLog(prev.log);advance(prev.step)
 return()=>{active.current=false;live.current=false;sequence.current++;turn.current++;release();rec.current?.abort();hush()}},[key])
 useEffect(()=>{if(box.current&&view==="text")box.current.scrollTop=box.current.scrollHeight},[log,busy])
 function record(msgs:Msg[],n:number){setLog(msgs);advance(n);write(key,{log:msgs,step:n})}
 function listen(){
  if(listening){rec.current?.stop();return}
  hush()
  const Speech=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition
  if(!Speech){showMic(true);return}
  const r=new Speech();rec.current=r;r.lang=lang;r.interimResults=false
  r.onstart=()=>hear(true);r.onend=()=>hear(false)
  r.onresult=(e:any)=>{type(e.results[0][0].transcript);if(lang!=='de-DE')ask(true)}
  r.onerror=(e:any)=>{if(e.error!=='aborted'){notify('未能识别语音，请检查麦克风权限或用文字回答');showMic(true)}hear(false)}
  try{r.start()}catch{showMic(true)}
 }
 const question=[...log].reverse().find(m=>m.line)?.line||asMeaning(t[1])
 callbacks.current={process:async(s:string)=>handle(s,true),listen:listenNext}
 const handle=async(sent=input,call=false)=>{
  if(!sent.trim()||busy)return
  const token=sequence.current
  cut()
  const s=sent.trim(),isHelp=help||(call&&!typing.current&&['zh-CN','en-US'].includes(spokenLang.current))||/[\u4e00-\u9fff]/.test(s)||/^(hi there|i |i'm |i’m |how |what |can you|could you|yesterday |today |we |my |it |do you |please )/i.test(s)
  if(call){spokenLang.current=normalLang;language(normalLang)}
  const next=[...log,{me:s}];setLog(next);type('');wait(true);ask(false)
  let msg:Msg={},n=step
  const cue=asMeaning(t[step+5]),context=question.de+' · '+s
  try{
   if(ai){
    const out=await coach('chat',{topic:t[0],practice:defaultPhrase,previous:log.slice(-6),user:isHelp?cleanAsk(s):s,isHelp})
    if(![out.de,out.en,out.zh].every(x=>typeof x==='string'))throw Error()
    msg={line:{de:out.de,en:out.en,zh:out.zh},tip:typeof out.tip==='string'?out.tip:'',learn:out.learn&&[out.learn.de,out.learn.en,out.learn.zh].every(x=>typeof x==='string')?out.learn:undefined};if(!isHelp)n=(step+1)%4
   }else if(isHelp){
    let learn=localAnswer(s,call&&!typing.current)
    if(!learn&&net){
     const original=cleanAsk(s),cn=/[\u4e00-\u9fff]/.test(original)
     const de=await translate(original,cn?'zh':'en','de')
     const other=await translate(de,'de',cn?'en':'zh').catch(()=>'')
     learn={de,zh:cn?original:other,en:cn?other:original}
    }
    msg=learn?{learn,tip:'可以这样说。先慢慢跟读，再用德语回答刚才的问题。'}:{tip:'没找到这个说法。可以换种说法，或在学习设置里开启在线翻译。'}
   }else{
    const learn=correction(s)
    n=(step+1)%4
    let line=asMeaning(t[n+1])
    if(idx===0&&step===0&&/bestellt|restaurant|imbiss/i.test(s))line=asMeaning('Wo hast du das bestellt?|Where did you order that?|你在哪儿点的？')
    if(idx===1&&step===0&&/nichts|zu hause|daheim/i.test(s))line=asMeaning('Was machst du gern zu Hause?|What do you like doing at home?|你在家喜欢做什么？')
    if(idx===2&&step===0&&/müde|stress|anstrengend/i.test(s))line=asMeaning('Möchtest du dich ein bisschen ausruhen?|Would you like to rest a little?|想休息一会儿吗？')

    msg={learn,line,tip:learn?'这里换成下面的说法更自然。':n===0?'这一轮聊完了。可以换个话题，或者再说一遍。':undefined}
   }
  }catch{msg={tip:'翻译或陪练暂时不可用。先试试这个回答，再继续对话。',line:cue}}
  if(!active.current||token!==sequence.current)return
  msg.source=context
  if(msg.learn&&auto)save(msg.learn,'口语',0,{topic:t[0],context,auto:true})
  record([...next,msg],n);wait(false)
  if(call){
   if(isHelp&&!msg.learn){notify(msg.tip||'这句暂时没听懂，请再说一次。');readTurn([question.de]);return}
   readTurn([msg.learn?.de,msg.line?.de].filter(Boolean) as string[]);return
  }
  const spoken=msg.learn||msg.line;if(autoplay&&spoken)speak(spoken.de)
 }
 function hint(){
  const a=asMeaning(t[step+5])
  record([...log,{learn:a,source:question.de,tip:'试着替换例句里的关键词，变成自己的回答。'}],step)
  if(auto)save(a,'口语',0,{topic:t[0],context:question.de,auto:true})
  if(live.current)readTurn([a.de]);else if(autoplay)speak(a.de)
 }
 function line(m:Meaning,context:string,learn=false){
  return <div className={learn?'learnt':''}><div className="flex"><strong lang="de">{m.de}</strong>
  <button className="icon blue" aria-label="慢速朗读" onClick={()=>speak(m.de)}><Volume2 size={19}/></button>
  <Mark saved={cards.some(c=>c.id===idFor(m.de))} label="说法" onClick={()=>save(m,'口语',0,{topic:t[0],context})}/></div><p>{m.en}</p><p>{m.zh}</p></div>
 }
 return <><section className="sectionTop"><div><h1>口语陪练 <span className="level">B1</span></h1><p>{ai?hasDevice()?'本机 AI 对话':'智能对话':'情景对话'} · 用德语回答，卡住时可以用中文或英文求助。</p></div>
 <button className="secondary" disabled={busy||view==="call"} onClick={()=>show(true)}><MessageCircle size={18}/>换个话题<ChevronDown size={16}/></button></section>
 <div className="paper chat">
 <div className="chatTop"><h2>{idx===defaultIdx&&!defaultPhrase?'今日话题':'练习话题'} · {t[0]}</h2><div className="flex"><Speed speed={speed} change={change}/>{view==='text'&&<><button title="自动朗读回复" aria-pressed={autoplay} className={'icon '+(autoplay?'blue':'')} onClick={()=>{toggle(!autoplay);notify(autoplay?'已关闭自动朗读':'已开启自动朗读')}}><AudioLines size={21}/></button><button className="icon" title="重新开始" disabled={busy} onClick={()=>{record([initial()],0);speak(t[1].split('|')[0])}}><RotateCcw size={18}/></button></>}
 {view==='text'?<button className="secondary" disabled={busy} onClick={()=>{cut();mode('idle')}}><Mic size={17}/>语音模式</button>:view==='summary'?<button className="secondary" onClick={()=>{cut();mode('idle')}}>新对话</button>:<button className="icon" disabled={live.current} onClick={settings} title="学习设置"><Settings2 size={20}/></button>}
 </div></div>
 {view==='idle'||view==='call'?<div className="voiceRoom">
 <div className={'orbit '+(listening?'listening':view==='call'?'talking':'')}><img src="./favicon.svg" alt=""/></div>
 <h2 aria-live="polite">{view==='idle'?'先听，再开口':busy?'正在想怎么说…':phase}</h2>
 {view==='idle'?<>
 <p>点一次开始，听完就能接话。结束后看完整对话和积累的表达。</p>
 {defaultPhrase&&<p>试着用上「{defaultPhrase}」</p>}
 <div className="segments micChoices">{(['browser','local'] as const).map(v=><button key={v} aria-pressed={engine===v} onClick={()=>{chooseEngine(v);write('asr',v)}}>{v==='browser'?'浏览器识别':'本机识别'}</button>)}</div>
 <button className="primary" onClick={begin}><Mic size={19}/>开始对话</button>
 <div className="voiceTools"><button className="textbtn" onClick={()=>mode('text')}>文字练习</button>{log.some(m=>m.me)&&<button className="textbtn" onClick={()=>mode('summary')}>上次对话稿</button>}</div>
 <small>{engine==='local'?'中德自动识别。说德语时稍停半秒，直接问「火车站用德语怎么说？」首次需下载约 80 MB 的 Whisper Base 模型，声音在本机处理。':'默认听德语，问中文前需切换语言。浏览器可能把声音发给语音服务。想直接换语言，请用本机识别。'}网站只保存文字记录。</small>
 </>:<>
 <div className={'inputLevel '+(listening?'live':'')}><span>{listening?'麦克风收音':starting?'连接中':keyboard?'键盘输入':'收音暂停'}</span><div ref={meter}><i/></div><span>{engine==='local'?'本机识别':'浏览器识别'}</span></div>
 <div className="voiceTools">
 {engine==='local'&&<button disabled={busy||starting} aria-pressed={lang==='auto'} className={lang==='auto'?'chosen':''} onClick={()=>switchMic('auto')}>中德自动</button>}
 {(['de-DE' ,'zh-CN','en-US'] as const).map((v,i)=><button key={v} disabled={busy||starting} className={lang===v?'chosen':''} onClick={()=>switchMic(v)}>{['说德语','用中文问','Ask in English'][i]}</button>)}
 </div>
 <p>{lang==='auto'?'说德语时稍停半秒，直接用中文问「……怎么说？」':engine==='local'?'这一句按所选语言识别，之后恢复中德自动。':'说中文前点「用中文问」，下一轮自动恢复德语。'}{auto?'求助学到的说法会记进复习本。':''}</p>
 {log.at(-2)?.me&&<div className="heardLine" aria-live="polite"><span>听到的是「{log.at(-2)?.me}」</span>{log.at(-1)?.learn&&<strong lang="de">{log.at(-1)?.learn?.de}</strong>}</div>}
 {micHelp&&<p className="danger">{reason}</p>}
 <div className="voiceTools">{micHelp&&<button disabled={busy||starting} onClick={()=>prepare(engine,question.de)}>重连麦克风</button>}
 <button disabled={busy||starting} onClick={()=>prepare(engine==='local'?'browser':'local',question.de)}>{engine==='local'?'切换到浏览器识别':'切换到本机识别'}</button></div>
 <div className="voiceTools">
 <button disabled={busy||starting} onClick={()=>readTurn([(log.at(-1)?.line||log.at(-1)?.learn||question).de])}><Volume2 size={18}/>重听</button>
 <button disabled={busy||starting} onClick={hint}><Lightbulb size={18}/>听个提示</button>
 <button onClick={typeInstead} disabled={busy}>{keyboard?'回到语音':'打字'}</button>
 </div>
 {keyboard&&<form className="voiceInput" onSubmit={e=>{e.preventDefault();handle(input,true)}}><input placeholder="打字接话，或问一句怎么说" autoComplete="off" maxLength={1000} value={input} onChange={e=>type(e.target.value)}/><button aria-label="发送" className="send" disabled={busy||!input.trim()}><SendHorizontal size={19}/></button></form>}
 <button className="primary endCall" onClick={finish}><Square size={15} fill="currentColor"/>结束对话</button>
 </>}
 </div>:<>
 {view==='summary'&&<div className="sourceNotice">完整对话稿 · 你回答了 {log.filter(m=>m.me).length} 次 · {log.filter(m=>m.learn).length} 条表达可复习</div>}

 <div className="messages" ref={box}>
 {log.map((m,i)=>m.me?<div key={i} className="mine">{m.me}</div>:<div className="bot" key={i}><img src="./favicon.svg" alt=""/><div className="bubble">{m.tip&&<div className="tip">{m.tip}</div>}{m.learn&&line(m.learn,m.source||'',true)}{m.line&&line(m.line,m.source||m.line.de)}</div></div>)}
 {busy&&<div className="tip">正在整理说法…</div>}
 </div>
 {view==='text'&&<div className="composer"><div className="flex tools"><button onClick={hint} disabled={busy}><Lightbulb size={17}/>给我提示</button>
 <button className={help?'chosen':''} onClick={()=>ask(!help)}><Languages size={17}/>这句怎么说</button>
 <button className="end" onClick={settings} aria-label="学习设置"><Settings2 size={18}/><span className="devlabel">{ai?'设置':'开启本机 AI'}</span></button></div>
 <form onSubmit={e=>{e.preventDefault();handle()}}>
 <label className="miclang"><select aria-label="语音识别语言" value={lang} disabled={listening} onChange={e=>language(e.target.value)}><option value="de-DE">DE</option><option value="zh-CN">中</option><option value="en-US">EN</option></select><ChevronDown size={14}/></label>
 <button className={'icon '+(listening?'red':'blue')} type="button" aria-label="语音输入" disabled={busy} onClick={listen}>{listening?<Square size={19} fill="currentColor"/>:<Mic size={21}/>}</button>
 <input value={input} maxLength={1000} onChange={e=>type(e.target.value)} placeholder={listening?'正在听…':help?'例如：我今天吃了面条':'说德语，或用中文、English 提问…'}/>
 <button className="send" aria-label="发送" disabled={!input.trim()||busy}><SendHorizontal size={20}/></button></form>
 {micHelp&&<small>当前浏览器语音识别不可用。可以切换到支持语音输入的浏览器，或使用键盘听写。</small>}
 <small>{auto?'求助学到的表达会自动加入复习本。':''}麦克风使用浏览器语音识别，转成文字后可修改。</small>
 </div>}</>}</div>
 {dialog&&<Modal title="选择话题" small close={()=>show(false)}>{topics.map((topic,i)=><button key={i} className="topic" onClick={()=>{cut();select(i);show(false);type('');ask(false);mode('idle')}}>{topic[0]}<ChevronDown size={15}/></button>)}</Modal>}</>
}
