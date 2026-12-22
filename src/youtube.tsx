"use client"
export function youtubeId(value:string){
 const s=value.trim()
 if(/^[a-zA-Z0-9_-]{11}$/.test(s))return s
 try{
  const u=new URL(s),host=u.hostname.replace(/^(?:www|m|music)\./,'')
  let id=host==='youtu.be'?u.pathname.slice(1).split('/')[0]:['youtube.com','youtube-nocookie.com'].includes(host)?u.searchParams.get('v')||u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1]:''
  return id&&/^[\w-]{11}$/.test(id)?id:''
 }catch{return ''}
}
export function CaptionPicker({value,onChange}:{value:string,onChange:(s:string)=>void,onText:(s:string)=>void}){
 const id=youtubeId(value)
 return <div className="tubeInput"><label className="field">YouTube 链接<input placeholder="https://www.youtube.com/watch?v=…" value={value} onChange={e=>onChange(e.target.value)}/></label>
 {value&&!id&&<small className="danger">请检查视频链接。</small>}
 {id&&<a target="_blank" rel="noreferrer" href={'https://www.youtube.com/watch?v='+id}>打开原视频 ↗</a>}
 <p className="muted">请在 YouTube「显示转录稿」中复制含时间的德语字幕，或使用自己的 SRT、VTT 文稿。播放画面和学习区会跟随时间轴。</p></div>
}
