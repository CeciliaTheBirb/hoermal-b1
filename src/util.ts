import {device,hasDevice} from './device'
import {type Meaning,type Episode,type Line,type Phrase,lessons,asMeaning,words,timed} from './content'
export type Card=Meaning & {onset?:number,id:string,type:'单词'|'表达'|'整句'|'口语',source:string,ep?:string,at:number,context:string,stamp:string,created:number,due:number,stage:number,note?:string}
export type Save=(x:Meaning,kind:Card['type'],at:number,flags?:{topic:string,context:string,auto?:boolean,note?:string},note?:string,selection?:{context:string,onset:number})=>void
export const idFor=(de:string)=>de.trim().toLowerCase().replace(/[.!?。！？]+$/,'')
export function read<T>(key:string,initial:T):T{try{const val=localStorage.getItem('hor2:'+key);if(val!==null)return JSON.parse(val)}catch{}return initial}
export function write(key:string,x:any){try{localStorage.setItem('hor2:'+key,JSON.stringify(x));return true}catch{return false}}
export const stamp=(x:number)=>[Math.floor(x/60),Math.floor(x%60)].map(n=>String(n).padStart(2,'0')).join(':')
export const dateKey=(d=new Date())=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')
export function updateDue(card:Card,rating:number,now=Date.now()){
 const stages=[1,3,7,14,30,60,90]
 const stage=rating===0?0:Math.min(stages.length,card.stage+rating)
 const due=new Date(now)
 if(!stage)due.setMinutes(due.getMinutes()+10)
 else {due.setDate(due.getDate()+stages[stage-1]);due.setHours(0,0,0,0)}
 return {...card,due:due.getTime(),stage}
}
export const speeds=[0.5,0.6,0.75,0.8,0.9,1,1.1,1.25,1.5,2]
export async function coach(kind:string,data:any):Promise<any>{
 if(hasDevice())return device(kind,data)
 throw Error('请先在学习设置中开启本机模型')
}
export {say,hush} from './sound'
export async function mediaDB(key:string,file?:Blob|null):Promise<Blob|undefined>{
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('hor-mal-media',1)
  open.onupgradeneeded=()=>open.result.createObjectStore('audio')
  open.onerror=()=>reject(open.error)
  open.onsuccess=()=>{const db=open.result,tx=db.transaction('audio',file===undefined?'readonly':'readwrite')
   const s=tx.objectStore('audio')
   const req=file===undefined?s.get(key):file===null?s.delete(key):s.put(file,key)
   tx.oncomplete=()=>{resolve(req.result);db.close()}
   tx.onabort=()=>reject(tx.error)
  }
 })
}
function toSec(s:string){return s.replace(',','.').split(':').reduce((a,t)=>a*60+Number(t),0)}
function parseRow(str:string){
 const [de,en='',zh='']=str.replace(/<[^>]+>/g,'').replace(/^\s*[\wÄÖÜäöüß]+:\s+/,'').split(/\s*\|\s*/).map(s=>s.trim())
 const exact=lessons.flatMap(e=>e.lines).find(l=>l.de===de)
 return {de,en:en||exact?.en||'',zh:zh||exact?.zh||'',gloss:exact?.gloss}
}
export function parseText(s:string,length:number){
 const plain=s.replace(/\r/g,'').trim().replace(/^(\[?(?:\d+:)?\d{1,2}:\d\d(?:[.,]\d+)?\]?)[ \t]*\n+/gm,'$1 ').replace(/\s+(?=\[(?:\d+:)?\d{1,2}:\d\d(?:[.,]\d+)?\])/g,'\n')
 let last=-1
 const pieces=plain.split(/\n\s*\n/).flatMap(block=>{
  const [head,...rest]=block.split('\n')
  if(!block.includes('-->'))return []
  const [range,...parts]=head.includes('-->')?[head,...rest]:rest
  const [a,b]=range.split(/\s*-->\s*/)
  const t=toSec(a),end=toSec(b?.split(/\s+/)[0]||'')
  const row=parseRow(parts.some(x=>/[\u4e00-\u9fa5]/.test(x))?parts.join('|'):parts.join(' '))
  return !row.de||!Number.isFinite(t)?[]:[{...row,t,end}]
 })
 if(pieces.length)return {lines:pieces.sort((a,b)=>a.t-b.t),approx:false}
 const lines=plain.split(/\n+/).filter(Boolean).flatMap(x=>{
  const m=x.match(/^\s*\[?((?:\d+:)?\d{1,2}:\d\d(?:[.,]\d+)?)\]?\s*/)
  const body=m?x.slice(m[0].length):x
  const chunks=m||body.includes('|')?[body]:body.split(/(?<=[.!?])\s+/)
  return chunks.map(chunk=>({...parseRow(chunk),t:m?toSec(m[1]):-1})).filter(l=>l.de)
 })
 if(lines.length&&lines.every(l=>l.t>=0&&l.t>=last&&(last=l.t)>=0)){
  const merged:Line[]=[]
  for(const l of lines){const prev=merged.at(-1);if(prev&&prev.t===l.t){prev.de+=' '+l.de;prev.en+=' '+l.en;prev.zh+=' '+l.zh;prev.gloss=undefined}else merged.push(l)}
  return {lines:merged,approx:false}
 }
 const result=timed(lines)
 if(length&&result.length){const total=result.at(-1)!.t+Math.max(3,words(result.at(-1)!.de).length*0.45+0.95);result.forEach(l=>l.t*=length/total)}
 return {lines:result,approx:!!length}
}
const extra=[
 'Keine Ahnung|No idea|不知道','kommt drauf an|it depends|看情况','ehrlich gesagt|to be honest|说实话','auf jeden Fall|definitely|当然，肯定','mal sehen|we’ll see|到时候再看','keine Sorge|don’t worry|别担心','alles klar|all right|明白了','macht nichts|never mind|没事','ich glaube|I think|我觉得','weißt du|you know|你知道吗','ich meine|I mean|我是说','ich würde gern|I would like to|我想……','das stimmt|that’s true|说得对','zum Beispiel|for example|比如说','geht klar|sure thing|没问题','gar nicht|not at all|一点也不','einfach so|just like that|就这样','es geht um|it’s about|说的是……','tut mir leid|I’m sorry|对不起','ich finde|I think|我觉得','wie geht es dir|how are you|你好吗','ich weiß nicht|I don’t know|我不知道','ganz genau|exactly|正是如此','ich freue mich|I’m looking forward to it|我很期待'
].map(s=>{const m=asMeaning(s);return {...m,mark:m.de,note:'试着在今天的对话里用一遍这个说法。',at:0}})
export function picks(lines:Line[]){
 const found:Phrase[]=[]
 const known=[...lessons.flatMap(e=>e.phrases),...extra]
 lines.forEach((l,at)=>{
  for(const p of known){
   const i=l.de.toLowerCase().indexOf(p.mark.toLowerCase())
   if(i>=0&&!found.some(f=>f.de===p.de)){found.push({...p,at,mark:l.de.slice(i,i+p.mark.length)});break}
  }
 })
 if(found.length<3)lines.forEach((l,at)=>{
  if(found.length>=6||words(l.de).length>13||words(l.de).length<2||found.some(p=>p.at===at))return
  if(/[!?]$/.test(l.de)||/^(Du|Wir|Ich|Kann|Das|Was|Wie|Und|Also|Na|Ja|Nein|Dann|Man|Für)\b/i.test(l.de))
  found.push({...l,at,mark:l.de,note:'试着替换其中的时间、地点或人物，再说一遍。'})
 })
 return found.sort((a,b)=>a.at-b.at).slice(0,40)
}
export async function translate(s:string,from:string,to:string){
 if(!s)return ''
 const code=(x:string)=>x==='zh'?'zh-CN':x
 const pair=code(from)+'|'+code(to)
 const k='tr:'+pair+s
 const cached=read(k,'')
 if(cached)return cached
 const r=await fetch('https://api.mymemory.translated.net/get?'+new URLSearchParams({q:s,langpair:pair}),{signal:AbortSignal.timeout(10500)})
 if(!r.ok)throw Error('翻译服务暂时不可用')
 const data:any=await r.json()
 const t=data.responseData?.translatedText
 if(Number(data.responseStatus)!==200||!t||/MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(t))throw Error('翻译暂不可用或已达当日限额')
 const el=document.createElement('textarea');el.innerHTML=t.replace(/</g,'&lt;')
 write(k,el.value);return el.value
}
export async function enrich(lines:Line[],ai:boolean,cloud:boolean,report:(s:string)=>void,signal?:AbortSignal){
 let phrases:Phrase[]=[],errors=0
 if(ai){
  for(let i=0;i<lines.length;i+=6){
   if(signal?.aborted)throw Error('已取消')
   report('生成对照文稿 '+i+' / '+lines.length)
   const batch=lines.slice(i,i+6)
   try{
    const result=await coach('lines',batch.map(l=>({de:l.de,tokens:words(l.de)})))
    result.lines.forEach((x:any,j:number)=>{if(batch[j]&&x.de===batch[j].de&&typeof x.en==='string'&&typeof x.zh==='string')Object.assign(batch[j],{en:batch[j].en||x.en,zh:batch[j].zh||x.zh,gloss:Array.isArray(x.gloss)&&x.gloss.length===words(x.de).length?x.gloss.map(String):undefined})})
    result.phrases.forEach((p:Phrase)=>{if(batch[p.at]?.de.includes(p.mark)&&[p.de,p.zh,p.en,p.mark,p.note].every(x=>typeof x==='string'))phrases.push({...p,at:p.at+i})})
   }catch{errors++;break}
  }
 }else if(cloud){
  for(let i=0;i<lines.length;i++){
   const l=lines[i]
   if(signal?.aborted)throw Error('已取消')
   report('翻译第 '+(i+1)+' / '+lines.length+' 句')
   try{l.en ||= await translate(l.de,'de','en');l.zh ||= await translate(l.de,'de','zh')}catch{errors++;break}
  }
 }
 return {phrases:phrases.length?phrases:picks(lines),errors}
}
