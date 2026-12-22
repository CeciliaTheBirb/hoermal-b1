import {useEffect,useRef,useState} from 'react'
import {Bookmark,X} from 'lucide-react'
import {glossFor,words,type Episode,type Meaning} from './content'
import {idFor,type Save} from './util'

type Picked={first:number,last:number,offset:number,de:string}

// Extract from the original German only. A native selection can span cue
// breaks, translations, timestamps and the controls between two rows.
function selectedText(ep:Episode):Picked|undefined{
 const selection=window.getSelection()
 if(!selection?.rangeCount||selection.isCollapsed)return
 const range=selection.getRangeAt(0)
 const root=document.querySelector('.transcript .rows')
 if(!root?.contains(range.commonAncestorContainer))return
 let first=-1,last=-1,offset=0,end=0
 for(const part of root.querySelectorAll<HTMLElement>('.de[data-from]')){
  if(!range.intersectsNode(part))continue
  const startAt=Number(part.dataset.from),row=Number(part.dataset.row)
  const slice=range.cloneRange()
  if(!part.contains(range.startContainer))slice.setStart(part,0)
  if(!part.contains(range.endContainer))slice.setEnd(part,part.childNodes.length)
  if(!slice.toString().trim())continue
  const before=document.createRange()
  before.selectNodeContents(part)
  before.setEnd(slice.startContainer,slice.startOffset)
  const start=startAt+before.toString().length
  if(first<0){first=row;offset=start}
  last=row;end=start+slice.toString().length
 }
 if(first<0){
  const translated=Array.from(root.querySelectorAll<HTMLElement>('.en,.zh')).filter(x=>range.intersectsNode(x))
  if(!translated.length)return
  first=Number(translated[0].parentElement!.querySelector<HTMLElement>('.de')!.dataset.row)
  last=Number(translated.at(-1)!.parentElement!.querySelector<HTMLElement>('.de')!.dataset.row)
  end=ep.lines[last].de.length
 }
 const de=ep.lines.slice(first,last+1).map((line,i)=>line.de.slice(i===0?offset:0,first+i===last?end:undefined).trim()).join(' ')
 if(!words(de).length)return
 return {first,last,offset,de}
}

export function SelectionTools({ep,save,saved,pause}:{ep:Episode,save:Save,saved:(text:string)=>boolean,pause:()=>void}){
 const [part,show]=useState<Picked>()
 const onPause=useRef(pause)
 onPause.current=pause
 useEffect(()=>{
  let selecting=false
  function read(){
   const next=selectedText(ep)
   if(next&&!selecting)onPause.current()
   selecting=!!next
   show(next)
  }
  function escape(e:KeyboardEvent){if(e.key==='Escape'&&selecting)window.getSelection()?.removeAllRanges()}
  document.addEventListener('selectionchange',read)
  document.addEventListener('keydown',escape)
  return()=>{document.removeEventListener('selectionchange',read);document.removeEventListener('keydown',escape)}
 },[ep])
 if(!part)return null
 const {first,last,offset,de}=part
 const lines=ep.lines.slice(first,last+1),line=lines[0]
 const whole:Meaning={de:lines.map(l=>l.de).join(' '),zh:lines.map(l=>l.zh).join(''),en:lines.map(l=>l.en).join(' ')}
 const full=idFor(whole.de)===idFor(de)
 const phrase=ep.phrases.find(q=>q.at===first&&idFor(q.mark)===idFor(de))
 const one=words(de).length===1
 const meaning=phrase||(one?glossFor(line,words(line.de.slice(0,offset)).length,de):undefined)
 function close(){window.getSelection()?.removeAllRanges();show(undefined)}
 function add(all:boolean){
  const info=all?whole:{de,en:meaning?.en||'',zh:meaning?.zh||''}
  if(!saved(info.de))save(info,all?'整句':one?'单词':'表达',first,undefined,all?undefined:phrase?.note,{
   context:whole.de,onset:all?line.t:line.cues?.findLast(c=>c[1]<=offset)?.[0]??line.t
  })
  close()
 }
 const label=last===first?'收藏整句':'收藏完整句子'
 return <div className="selectionTools" role="group" aria-label="选文加入复习本" onMouseDown={e=>e.preventDefault()}>
  <span lang="de">{full?whole.de:de}</span>
  <div className="flex">
   {!full&&<button className="primary" disabled={saved(de)} onClick={()=>add(false)}><Bookmark size={15}/>{saved(de)?'已收藏':one?'收藏单词':'收藏短语'}</button>}
   <button className={full?'primary':'secondary'} disabled={saved(whole.de)} onClick={()=>add(true)}><Bookmark size={15}/>{saved(whole.de)?'整句已收藏':label}</button>
   <button className="icon" aria-label="取消选择" onClick={close}><X size={18}/></button>
  </div>
 </div>
}
