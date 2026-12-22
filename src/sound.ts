import sources from './audioMap.json'
export const hasVoice=()=>typeof window!=='undefined'&&window.speechSynthesis?.getVoices().some(v=>v.lang.startsWith('de'))
let player:HTMLAudioElement|undefined
let active:SpeechSynthesisUtterance|undefined
let generation=0
const source=()=>player??(player=new Audio())
export function hush(){
 generation++
 if(player){player.onended=null;player.ontimeupdate=null;player.onerror=null;player.pause()}
 active=undefined
 if(typeof window!=='undefined'&&window.speechSynthesis)window.speechSynthesis.cancel()
}
export function prime(){
 const a=source()
 if(!a.paused)return
 a.muted=false;a.volume=1;a.src='./silence.mp3';a.play().catch(()=>{})
}
export type SpeechOptions={done?:()=>void,error?:()=>void,progress?:(n:number)=>void,word?:(n:number)=>void,mp3?:string,speaker?:number}
export function say(text:string,speed:number,notify:(s:string)=>void,o:SpeechOptions={}){
 hush()
 const ticket=generation
 let ended=false
 const valid=()=>generation===ticket&&!ended
 const finish=()=>{if(!valid())return;ended=true;o.done?.()}
 const fail=()=>{if(!valid())return;ended=true;notify('请允许网站播放声音。自定义文字还需在设备上安装德语语音。');o.error?.()}
 const native=()=>{
  if(!valid())return
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){fail();return}
  const u=new SpeechSynthesisUtterance(text)
  active=u
  const score=(v:SpeechSynthesisVoice)=>/premium|enhanced|neural|natural|Siri|优质|增强/i.test(v.name)?3:/de[-_]DE/i.test(v.lang)?2:1
  const voices=window.speechSynthesis.getVoices().filter(v=>v.lang.startsWith('de')).sort((a,b)=>score(b)-score(a))
  if(voices[0])u.voice=voices[0]
  u.lang='de-DE';u.rate=speed;u.volume=1
  let started=0
  u.onstart=()=>{started=Date.now()}
  u.onend=()=>{if(active!==u)return;active=undefined;if(!started||Date.now()-started<55)fail();else finish()}
  u.onerror=()=>{if(active===u)fail()}
  u.onboundary=e=>{if(active===u&&e.name==='word'){o.word?.(e.charIndex);o.progress?.(e.charIndex/text.length)}}
  try{
   if(window.speechSynthesis.paused)window.speechSynthesis.resume()
   window.speechSynthesis.speak(u)
   setTimeout(()=>{if(!started&&valid()){hushNative();fail()}},5500)
   function hushNative(){active=undefined;window.speechSynthesis.cancel()}
  }catch{fail()}
 }
 const key=text.toLowerCase().replace(/[^\p{L}\d]/gu,'').slice(0,84)
 const url=(sources as Record<string,string>)[key]
 if(!url){native();return}
 const a=source();a.muted=false;a.volume=1
 a.src=url;a.defaultPlaybackRate=speed;a.playbackRate=speed
 let caught=false
 const recover=()=>{if(!valid()||caught)return;caught=true;a.onerror=null;a.onended=null;native()}
 a.onended=finish;a.onerror=recover;a.ontimeupdate=()=>{if(valid()&&a.duration)o.progress?.(Math.min(.998,a.currentTime/a.duration))}
 a.play().catch(recover)
}

export function adjustVoiceSpeed(speed:number){
 if(player){player.defaultPlaybackRate=speed;player.playbackRate=speed;player.preservesPitch=true}
}
