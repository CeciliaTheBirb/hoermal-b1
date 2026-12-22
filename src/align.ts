import {type Line,words} from './content'
import {device} from './device'
const tokens=(s:string)=>words(s.toLowerCase().replaceAll('ß','ss').replaceAll('’',"'"))
export function align(rows:Line[],heard:Line[],duration:number){
 // Anchor each caption on the longest matching phrase, then interpolate gaps.
 const sound=heard.flatMap((l,i)=>{
  const ws=tokens(l.de),end=l.end||heard[i+1]?.t||duration
  return ws.map((w,k)=>({w,t:l.t+(end-l.t)*k/ws.length}))
 })
 const idx=new Map<string,number[]>()
 sound.forEach(({w},i)=>{const loc=idx.get(w)||[];loc.push(i);idx.set(w,loc)})
 const anchors:{i:number,t:number}[]=[]
 let cursor=0
 rows.forEach((l,i)=>{
  const phrase=tokens(l.de)
  let best=0,pos=-1,start=0
  for(let k=0;k<Math.min(10,phrase.length);k++){
   for(const j of idx.get(phrase[k])||[]){
    if(j<cursor||!sound[j-k]||sound[j-k].t<=(anchors.at(-1)?.t??-1))continue
    const distance=Math.abs(l.t-sound[j-k].t)
    if(distance>Math.max(32,duration*.08))continue
    let same=1
    while(same+k<phrase.length&&phrase[same+k]===sound[j+same]?.w)same++
    if(same<2&&phrase.length>1)continue
    const score=same-.025*distance-.12*k
    if(score>best){best=score;pos=j;start=j-k}
   }
  }
  if(pos<0)return
  anchors.push({i,t:sound[start].t})
  cursor=pos+1
 })
 if(!anchors.length)throw Error('没有找到可靠的音频对应段落，请检查是否为同一版本。')
 const originals=rows.map(l=>l.t)
 const points=[...(anchors[0].i?[{i:0,t:0}]:[]),...anchors,{i:rows.length,t:duration}]
 for(let k=1;k<points.length;k++){
  const a=points[k-1],b=points[k]
  for(let i=a.i;i<b.i;i++){
   const ratio=(originals[i]-originals[a.i])/Math.max(.001,(originals[b.i]??duration)-originals[a.i])
   rows[i].t=Math.max(0,a.t+(b.t-a.t)*Math.min(.999,ratio))
   delete rows[i].end
  }
 }
 return anchors.length
}
export async function proofread(lines:Line[],signal:AbortSignal,report:(s:string)=>void){
 for(let i=0;i<lines.length;i++){
  if(signal.aborted)throw Error('已取消')
  report('本机校订 '+(i+1)+' / '+lines.length)
  const l=lines[i],de=l.de
  const out=await device('correct',{previous:lines[i-1]?.de,current:de,next:lines[i+1]?.de})
  const revised=out.de?.trim()
  if(!revised||revised===de||revised.length<.65*de.length||revised.length>1.45*de.length)continue
  const before=new Set(tokens(de)),after=tokens(revised)
  if(after.filter(w=>before.has(w)).length<.6*after.length)continue
  l.original=de;l.de=revised;delete l.gloss
 }
}
