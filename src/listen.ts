// One device stream per conversation. Recognition never consumes the tutor's turns.
type EventHooks={state:(s:string)=>void,level:(n:number)=>void,heard:(v:boolean)=>void,answer:(s:string)=>void,error:(s:string)=>void}
export class TalkMic{
 private stream?:MediaStream
 private context?:AudioContext
 private source?:MediaStreamAudioSourceNode
 private processor?:ScriptProcessorNode
 private worker?:Worker
 private recog?:any
 private timer=0
 private timeout=0
 private id=0
 private ended=false
 private failures=0
 private draft=''
 private lang='de-DE'
 private parts:Float32Array[]=[]
 private pauses:{at:number,length:number}[]=[]
 private speaking=false
 private elapsed=0
 private quiet=0
 private voiced=0
 private noise=.002
 private started=0
 private lastSound=0
 private accept=false
 private lastLevel=0
 private h:EventHooks
 private local:boolean
 constructor(local:boolean,h:EventHooks){this.local=local;this.h=h}
 async open(){
  if(!navigator.mediaDevices?.getUserMedia){this.fail('此页面不能使用麦克风。请在独立的 HTTPS 网页中打开。');return false}
  try{
   const ctx=this.context=new AudioContext()
   void ctx.resume().catch(()=>{})
   this.h.state('请允许麦克风访问…')
   const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}})
   if(this.ended){stream.getTracks().forEach(t=>t.stop());return false}
   this.stream=stream
   for(const track of stream.getAudioTracks())track.onended=()=>this.fail('麦克风已断开。请检查输入设备，再点「重连麦克风」。')
   this.source=ctx.createMediaStreamSource(stream)
   const proc=this.processor=ctx.createScriptProcessor(2048,1,1)
   proc.onaudioprocess=e=>this.sample(e.inputBuffer.getChannelData(0),ctx.sampleRate)
   this.source.connect(proc);proc.connect(ctx.destination)
   await ctx.resume()
   if(this.ended)return false
   if(this.local){
    this.h.state('首次正在加载本机语音识别…')
    const worker=this.worker=new Worker('./mic-worker.js',{type:'module'})
    const ok=await new Promise<boolean>(resolve=>{
     const unavailable=()=>{this.fail('本机语音模型加载失败。请检查网络，或切换到浏览器识别。');resolve(false)}
     worker.onerror=unavailable
     worker.onmessage=({data})=>{
      if(this.ended)return
      if(data.error){if(data.id===undefined)unavailable();else if(data.id===this.id)this.fail('未能转写这句话，请重连麦克风再试。');return}
      if(data.ready){clearTimeout(this.timeout);resolve(true);return}
      if(data.load!==undefined){this.h.state('下载本机模型 '+data.load+'%');return}
      if(data.id===this.id){
       clearTimeout(this.timeout)
       if(data.text)this.deliver(data.text)
       else this.listen(this.lang)
      }
     }
     this.timeout=window.setTimeout(unavailable,120000)
     worker.postMessage({init:true})
    })
    return ok&&!this.ended
   }
   return true
  }catch(e:any){
   this.fail(e?.name==='NotAllowedError'?'麦克风权限未开启。请在浏览器的网站设置中允许麦克风。':e?.name==='NotFoundError'?'没有检测到麦克风，请连接输入设备。':'无法打开麦克风，请检查系统输入设备或关闭占用麦克风的应用。')
   return false
  }
 }
 private fail(s:string){if(this.ended)return;this.close();this.h.error(s)}
 private sample(data:Float32Array,rate:number){
  if(this.ended||!this.accept)return
  let sum=0
  for(let i=0;i<data.length;i++)sum+=data[i]*data[i]
  const rms=Math.sqrt(sum/data.length),d=data.length/rate,now=performance.now()
  if(now-this.lastLevel>60){this.h.level(Math.min(1,rms*16));this.lastLevel=now}
  const audible=rms>Math.min(.044,Math.max(.007,this.noise*3.3))
  if(!audible&&!this.speaking)this.noise=.95*this.noise+.05*rms
  if(this.local&&this.lang==='auto'&&audible&&this.speaking&&this.quiet>=.3){
   this.pauses.push({at:this.elapsed-this.quiet/2,length:this.quiet})
  }
  if(audible){this.lastSound=now;this.voiced+=d;this.quiet=0}
  else this.quiet+=d
  if(!this.speaking&&this.voiced>.085){this.speaking=true;this.h.state('听到了，继续说…')}
  if(!this.speaking&&this.quiet>.22)this.voiced=0
  if(this.local){
   this.parts.push(data.slice());this.elapsed+=d
   if(!this.speaking&&this.elapsed>.38){this.parts.shift();this.elapsed-=d}
   if(this.speaking&&(this.quiet>(this.lang==='auto'?1.2:.85)||this.elapsed>=25)){
    if(this.voiced<.19){this.reset();this.h.state('我在听，直接说就好');return}
    const samples=this.parts.reduce((n,v)=>n+v.length,0)
    const all=new Float32Array(samples)
    let offset=0
    for(const part of this.parts){all.set(part,offset);offset+=part.length}
    const pcm=new Float32Array(Math.floor(samples*16000/rate))
    for(let i=0;i<pcm.length;i++){
     const a=Math.round(i*rate/16000),b=Math.min(all.length,Math.round((i+1)*rate/16000))
     let total=0
     for(let j=a;j<b;j++)total+=all[j]
     pcm[i]=total/Math.max(1,b-a)
    }
    // A short hesitation may separate a German answer and a Chinese question.
    // Decode at most three parts so ordinary pauses don't cause a long delay.
    const breaks=this.pauses.filter(p=>p.at>.65&&this.elapsed-this.quiet-p.at>.5)
     .sort((a,b)=>b.length-a.length).slice(0,2).map(p=>Math.round(p.at*16000)).sort((a,b)=>a-b)
    this.accept=false;this.h.heard(false);this.h.state('在本机识别刚才的话…');this.parts=[]
    this.timeout=window.setTimeout(()=>this.fail('本机识别超时。可以切换浏览器识别后重试。'),30000)
    this.worker?.postMessage({pcm,id:this.id,lang:this.lang,breaks},[pcm.buffer])
   }
  }else if(this.speaking&&this.quiet>3&&!this.draft){
   this.fail('麦克风收到了声音，但浏览器没有返回文字。请检查识别语言，或改用本机识别。')
  }
 }
 private reset(){this.parts=[];this.pauses=[];this.elapsed=0;this.voiced=0;this.quiet=0;this.speaking=false;this.lastSound=0}
 private deliver(text:string){
  if(!text||this.ended)return
  this.failures=0;this.pause();this.h.answer(text)
 }
 pause(){
  this.id++;this.accept=false;this.reset();this.draft=''
  clearTimeout(this.timer);clearTimeout(this.timeout)
  this.h.heard(false);this.h.level(0)
  const r=this.recog;this.recog=undefined
  if(r)try{r.abort()}catch{}
 }
 listen(lang:string){
  if(this.ended||!this.stream)return
  this.pause();this.lang=lang;this.accept=true
  if(this.local){this.h.heard(true);this.h.state('我在听，直接说就好');return}
  const Speech=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition
  if(!Speech){this.fail('此浏览器没有语音识别接口。可选择本机识别。');return}
  const ticket=this.id
  const valid=()=>!this.ended&&ticket===this.id
  try{
   const r=this.recog=new Speech()
   r.lang=lang;r.interimResults=true;r.continuous=true;r.maxAlternatives=1
   this.h.state('语音识别准备中…')
   this.started=performance.now()
   this.timeout=window.setTimeout(()=>{if(valid())this.fail('语音服务尚未就绪。可切换到本机识别。')},6500)
   const flush=()=>{
    if(!valid()||!this.draft)return
    if(performance.now()-this.lastSound<680&&performance.now()-this.started<30000){this.timer=window.setTimeout(flush,120);return}
    this.deliver(this.draft)
   }
   r.onstart=()=>{if(valid()){clearTimeout(this.timeout);this.h.heard(true);this.h.state('我在听，直接说就好')}}
   r.onspeechstart=()=>{if(valid()){this.h.state('听到了，继续说…')}}
   r.onspeechend=()=>{if(valid()&&this.draft){clearTimeout(this.timer);this.timer=window.setTimeout(flush,320)}}
   r.onresult=(e:any)=>{
    if(!valid())return
    const parts=[]
    for(let i=0;i<e.results.length;i++)parts.push(e.results[i][0].transcript.trim())
    this.draft=parts.join(' ').trim()
    if(!this.draft)return
    this.h.state('听到了，继续说…');this.failures=0
    clearTimeout(this.timer)
    this.timer=window.setTimeout(flush,e.results[e.results.length-1].isFinal?400:1050)
   }
   r.onerror=(e:any)=>{
    if(!valid()||e.error==='no-speech'||e.error==='aborted')return
    if(this.draft){this.deliver(this.draft);return}
    const err:Record<string,string>={'not-allowed':'请在系统和网站设置中允许麦克风及语音识别。','service-not-allowed':'浏览器语音服务不可用，请改用本机识别。',network:'语音服务连接失败，可以改用本机识别。','audio-capture':'语音服务无法访问输入设备，试试本机识别。','language-not-supported':'浏览器不支持当前识别语言，可以改用本机识别。'}
    this.fail(err[e.error]||'浏览器未能识别语音。请切换到本机识别或重试。')
   }
   r.onend=()=>{
    if(!valid())return
    clearTimeout(this.timeout)
    if(this.draft){this.deliver(this.draft);return}
    if(performance.now()-this.started<1200&&++this.failures>=3){this.fail('语音服务反复断开，请切换到本机识别。');return}
    this.h.heard(false);this.timer=window.setTimeout(()=>{if(valid())this.listen(lang)},110)
   }
   r.start()
  }catch{this.fail('无法启动浏览器语音识别。可以切换到本机识别。')}
 }
 close(){
  this.ended=true;this.pause()
  this.stream?.getTracks().forEach(t=>{t.onended=null;t.stop()})
  this.source?.disconnect();this.processor?.disconnect()
  if(this.processor)this.processor.onaudioprocess=null
  this.worker?.terminate()
  if(this.context&&this.context.state!=='closed')void this.context.close().catch(()=>{})
 }
}
