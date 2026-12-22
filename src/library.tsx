"use client"
import {useState,useEffect,useRef} from 'react'
import {AudioLines,Check,Plus,ExternalLink,Music2,FileText,LoaderCircle,Trash2,Pencil,Radio,Upload} from 'lucide-react'
import {align,proofread} from './align'
import {hasDevice} from './device'
import {CaptionPicker,youtubeId} from './youtube'
import {Speed} from './player'
import {prime} from './sound'
import {Modal} from './page'
import {type Episode,type Line,words} from './content'
import {parseText,mediaDB,enrich,stamp,write,read} from './util'
type Feed={audio:string,title:string,url:string}
export function Library({eps,ep,mine,choose,remove,close,upload,notify}:{eps:Episode[],ep:Episode,mine:Episode[],choose:(s:string,play?:boolean)=>void,remove:(s:string)=>void,close:()=>void,upload:(e?:Episode)=>void,notify:(s:string)=>void}){
 const levels=['B1','B2','A2']
 const rank=(e:Episode)=>{const i=levels.indexOf(e.level);return i<0?levels.length:i}
 const [list,set]=useState<'练习播客'|'Easy German'|'我的导入'>('练习播客'),[feed,fill]=useState<Feed[]>([]),[busy,wait]=useState(false),[confirm,ask]=useState('')
 const [rate,setRate]=useState(read('feed-speed',1))
 function speed(n:number){setRate(n);write('feed-speed',n);document.querySelectorAll<HTMLAudioElement>('.feedrow audio').forEach(a=>{a.defaultPlaybackRate=n;a.playbackRate=n})}
 useEffect(()=>{if(list==='Easy German'){wait(true);fetch('./feed.json').then(r=>r.json()).then(a=>{if(Array.isArray(a)&&a.length){write('feed',a);fill(a)}else fill(read('feed',[]))}).catch(()=>fill(read('feed',[]))).finally(()=>wait(false))}},[list])
 return <Modal title="播客列表" close={close}>
 <div className="segments">{(['练习播客','Easy German','我的导入'] as const).map(l=><button key={l} onClick={()=>set(l)} aria-pressed={list===l}>{l}</button>)}</div>
 {list==='Easy German'?<>
 <div className="feedSpeed">节目播放速度<Speed speed={rate} change={speed}/></div><p className="muted">从播客公开音频链接收听节目。想逐句精听，可导入自己有权使用的音频和文稿。</p>
 {busy&&<p>正在获取最新单集…</p>}
 {!busy&&!feed.length&&<p>订阅源暂时不可用，可以去官网收听。</p>}
 {feed.map((f,i)=><div key={i} className="feedrow"><a href={f.url} target="_blank" rel="noreferrer">{f.title} <ExternalLink size={15}/></a><audio controls preload="none" src={f.audio} onPlay={e=>{document.querySelectorAll('audio').forEach(a=>{if(a!==e.currentTarget)a.pause()});e.currentTarget.playbackRate=rate}} onError={()=>notify('这期音频暂时无法播放，请点标题去官网收听')}/></div>)}
 <a target="_blank" rel="noreferrer" href="https://www.easygerman.org/podcast" className="textbtn">Easy German 官网 <ExternalLink size={15}/></a></>:<>
 {(list==='我的导入'?mine:eps.filter(e=>!mine.includes(e)&&!['berlin','food'].includes(e.id)).sort((a,b)=>rank(a)-rank(b))).map((item,i)=><div className="pick" key={item.id}>
 {!item.video&&!item.youtube&&!item.media&&<button className="quickPlay" aria-label={'播放 '+item.title} onClick={()=>{prime();choose(item.id,true)}}><AudioLines size={22}/>播放</button>}<button className="pickinfo" onClick={()=>choose(item.id)}><div><strong>{item.title}</strong><small>{item.zh} · {item.level} · {stamp(item.duration)}</small>{item.url&&<small>{item.from}</small>}</div></button>
 {ep.id===item.id&&<Check className="blue" size={19}/>}
 {mine.includes(item)&&<><button aria-label="编辑" className="icon" onClick={()=>upload(item)}><Pencil size={17}/></button><button aria-label="删除" className="icon" onClick={()=>ask(item.id)}><Trash2 size={18}/></button></>}
 {confirm===item.id&&<div className="del">删除本机音频与文稿？已收藏的原句会保留。<div className="actions"><button onClick={()=>ask('')}>取消</button><button className="danger" onClick={()=>{mediaDB(item.id,null).catch(()=>{});remove(item.id);ask('')}}>确认删除</button></div></div>}</div>)}
 {list==='我的导入'&&!mine.length&&<p className="muted">还没有导入的素材。试试添加一段 Easy German 音频，或粘贴想读的德语文章。</p>}
 </>}
 <button className="primary full" onClick={()=>upload()}><Plus size={17}/>导入素材</button>
 </Modal>
}
function readDuration(file:Blob):Promise<number>{
 return new Promise((resolve,reject)=>{
  const src=URL.createObjectURL(file),a=new Audio(src)
  a.onloadedmetadata=()=>{URL.revokeObjectURL(src);Number.isFinite(a.duration)?resolve(a.duration):reject(Error('读取不到音频时长，请尝试 MP3 格式'))}
  a.onerror=()=>{URL.revokeObjectURL(src);reject(Error('无法读取此音频，请换一个文件'))}
 })
}
async function transcribe(f:File,report:(x:string)=>void,signal:AbortSignal){
 report('正在解码本机音频…')
 const ctx=new AudioContext({sampleRate:16000})
 const audio=await ctx.decodeAudioData(await f.arrayBuffer()).finally(()=>ctx.close())
 if(signal.aborted)throw Error('已取消')
 const data=audio.getChannelData(0)
 const worker=new Worker('./asr.js',{type:'module'})
 return new Promise<Line[]>((resolve,reject)=>{
  const fail=(err:string)=>{worker.terminate();reject(Error(err))}
  signal.onabort=()=>fail('已取消')
  worker.onerror=()=>fail('无法加载本机转写工具。可改用字幕或粘贴文稿。')
  worker.onmessage=e=>{if(e.data.error)fail(e.data.error);else if(e.data.progress)report(e.data.progress);else{worker.terminate();resolve(e.data.rows)}}
  worker.postMessage(data,[data.buffer])
 })
}
export function Import({ai,net,editing,close,add,notify}:{ai:boolean,net:boolean,editing?:Episode,close:()=>void,add:(e:Episode)=>void,notify:(s:string)=>void}){
 const [link,linkSet]=useState(editing?.youtube?'https://youtu.be/'+editing.youtube:new URLSearchParams(location.search).get('video')||'')
 const [yt,chooseYT]=useState(!!link)
 const youtube=yt?youtubeId(link):''
 const [file,setFile]=useState<File>(),[title,setTitle]=useState(editing?.title||''),[raw,txt]=useState(editing?.autoCaptions?'':editing?.lines.map(l=>[stamp(l.t)+' '+l.de,l.en,l.zh].join(' | ')).join('\n')||'')
 const [verify,check]=useState(false),[proof,setProof]=useState(false)
 const [cloud,allow]=useState(net||ai),[busy,set]=useState(''),[error,err]=useState(''),cancel=useRef<AbortController|null>(null)
 function exit(){cancel.current?.abort();close()}
 async function run(){
  err('');set('读取素材…')
  const ctl=new AbortController();cancel.current=ctl
  try{
   const id=editing?.autoCaptions?'local-'+Date.now():editing?.id||'local-'+Date.now(),media=!yt&&!!(file||editing?.media)
   const length=yt&&!verify?0:file?await readDuration(file):editing?.media?editing.duration:0
   let {lines,approx}=parseText(raw,length)
   if(!lines.length&&file&&!yt){lines=await transcribe(file,set,ctl.signal);approx=false}
   else if(lines.length&&file&&verify){
    const heard=await transcribe(file,set,ctl.signal)
    const count=align(lines,heard,length)
    approx=false
    set('已根据声音定位 '+count+' 段，其他位置按相邻时间插值')
   }
   if(hasDevice()&&proof)await proofread(lines,ctl.signal,set)
   if(!lines.length)throw Error('没有识别到德语，请添加清晰的音频或文稿。')
   if(length&&lines.at(-1)!.t>=length)throw Error('文稿超出了音频长度，请检查时间戳。')
   if(ctl.signal.aborted)return
   const {phrases,errors}=await enrich(lines,cloud&&ai,cloud&&!ai,set,ctl.signal)
   if(ctl.signal.aborted)return
   if(file&&!yt)await mediaDB(id,file)
   const ep:Episode={id,aligned:!!(file&&verify),title:title.trim()||file?.name.replace(/\.[^.]*$/,'')||lines[0].de.slice(0,38),zh:youtube?(editing?.id==='munich'?'慕尼黑街访 · 我的字幕':'YouTube 精听'):media?'我的音视频':'我的德语阅读',youtube:youtube||undefined,url:youtube?'https://www.youtube.com/watch?v='+youtube:undefined,video:!yt&&(file?file.type.startsWith('video/')||/\.(mp4|m4v|webm|mov)$/i.test(file.name):editing?.video),level:'自选',from:youtube?'YouTube':'我的导入',media:media?id:undefined,duration:length||editing?.duration||lines.at(-1)!.t+Math.max(4,words(lines.at(-1)!.de).length*.5),lines,phrases,approx:!verify&&(approx||!!youtube&&!/\d+:\d\d/.test(raw))}
   add(ep);notify(errors?'已保存原文，部分译文未完成，可编辑后重试':'已添加 '+lines.length+' 句文稿')
  }catch(e:any){err(e.message||'导入未完成，请稍后重试')}finally{set('')}
 }
 return <Modal title={editing?.autoCaptions?'导入自己的字幕':editing?'编辑素材':'导入素材'} close={exit}>
 {editing?.autoCaptions&&<p className="muted">新字幕会单独保存在「我的导入」里。练习播客里的原字幕会保留。</p>}
 <div className="segments"><button aria-pressed={!yt} onClick={()=>{chooseYT(false);check(false);setFile(undefined)}}>音视频与文稿</button><button aria-pressed={yt} onClick={()=>{chooseYT(true);check(false);setFile(undefined)}}>YouTube 链接</button></div>
 {yt&&<CaptionPicker value={link} onChange={linkSet} onText={txt}/>}
 <label className="field">标题<input placeholder="例如 Easy German · 在柏林交朋友" value={title} onChange={e=>setTitle(e.target.value)}/></label>
 <div className="fileinputs">{!yt&&<label><Music2/>{file?.name||(editing?.media?'更换音视频':'选择音视频')}<small>MP3 · M4A · MP4 · WebM</small><input type="file" accept="audio/*,video/*,.m4a,.mp3,.wav,.mp4,.webm,.mov" onChange={e=>setFile(e.target.files?.[0])}/></label>}
 <label><FileText/>选择文稿<small>TXT · SRT · VTT</small><input type="file" accept=".txt,.vtt,.srt" onChange={async e=>{const f=e.target.files?.[0];if(f)txt(await f.text())}}/></label></div>
 <label className="field">也可以直接粘贴文稿<textarea rows={5} placeholder={'每行一句，可带时间戳、英译和中文译文。\n\n00:00 Wie geht es dir? | How are you? | 你好吗？\n00:03 Mir geht es gut. | I’m fine. | 我很好。'} value={raw} onChange={e=>txt(e.target.value)}/></label>
 <p className="muted">{file&&!raw.trim()?'仅音频将在本机使用 Whisper 转写。首次需要从 Hugging Face 下载模型，长节目耗时较长，建议先试一小段。':'可只添加文稿，由系统朗读。搭配音频时，优先使用时间戳，无时间戳则按字数估算进度。'}</p>
 {raw.trim()&&(yt||file)&&<><label className="flex check"><input type="checkbox" checked={verify} onChange={e=>check(e.target.checked)}/>用本机音视频核对时间轴</label>
 {verify&&<>{yt&&<label className="field">同一版本的音频或视频<input type="file" accept="audio/*,video/*" onChange={e=>setFile(e.target.files?.[0])}/></label>}<small>用本机 Whisper 对照实际声音，匹配不到的句子按相邻时间估算。首次需要下载模型，不上传音频。</small></>}</>}
 {hasDevice()&&<label className="flex check"><input type="checkbox" checked={proof} onChange={e=>setProof(e.target.checked)}/>用本机模型校订德语，保留原字幕</label>}
 <label className="flex check"><input type="checkbox" checked={cloud} onChange={e=>allow(e.target.checked)}/>{ai?hasDevice()?'用本机模型翻译文稿并匹配口语表达':'用 OpenAI 分析文稿、翻译和提取口语表达':'通过 MyMemory 补全缺失的英中译文'}</label>
 <small>{ai&&hasDevice()?'由本机模型处理，译文仅供参考。':'勾选后将发送文稿文字，在线服务有用量限制。'}音频保存在当前浏览器。</small>
 {error&&<p className="danger" role="alert">{error}</p>}
 <button disabled={!!busy||(verify&&!file)||(yt?(!youtube||!raw.trim()):(!raw.trim()&&!file))} className="primary full" onClick={run}>{busy?<><LoaderCircle size={18} className="spin"/>{busy}</>:file&&!raw.trim()?'转写并导入':'生成听读素材'}</button>
 {busy&&<button className="textbtn" onClick={exit}>取消导入</button>}
 </Modal>
}
