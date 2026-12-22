"use client"
import {useState} from 'react'
import {Volume2,LibraryBig,Search,Check,Headphones,Bookmark,Trash2,BookMarked,History,Pencil} from 'lucide-react'
import type {Common} from './page'
import {Modal} from './page'
import {type Card,updateDue} from './util'
export function Review({cards,setCards,speak,from,onStart,now,notify}:Common&{now:number,setCards:(cs:Card[])=>void,from:(c:Card)=>void,onStart:()=>void}){
 const [filter,choose]=useState('全部'),[q,search]=useState(''),[deck,train]=useState<Card[]|null>(null),[flipped,flip]=useState(false),[len,total]=useState(0)
 const [detail,edit]=useState<Card|null>(null),[confirm,ask]=useState(false)
 const due=cards.filter(c=>c.due<=now).sort((a,b)=>a.due-b.due)
 const filtered=cards.filter(c=>(filter==='全部'||filter===c.type||filter==='待复习'&&c.due<=now)&&[c.de,c.zh,c.en,c.context,c.source].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
 function start(list:Card[]){train(list);total(list.length);flip(false);window.scrollTo(0,0)}
 function answer(n:number){
  if(!deck?.length)return
  setCards(cards.map(c=>c.id===deck[0].id?updateDue(c,n):c))
  flip(false);train(deck.slice(1))
 }
 function dueInfo(c:Card){
  if(c.due<=now)return '待复习'
  const d=new Date(c.due)
  return d.toLocaleDateString('zh-CN',{month:'short',day:'numeric'})+' '+d.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'})+' 复习'
 }
 if(deck){
  const x=deck[0]
  return <section className="paper drill">
  {x?<><div className="flex"><strong>开口复习 · {len-deck.length+1} / {len}</strong><button className="end textbtn" onClick={()=>train(null)}>结束复习</button></div>
  <progress value={len-deck.length} max={len}/>
  <div className="face"><div className="muted">{x.zh||x.en?'试着用德语说出来':'回想这句话的意思'}</div>
  <h2>{x.zh||x.en||x.de}</h2><p>{x.zh&&x.en}</p>
  {flipped&&<><h1 lang="de">{x.de} <button className="icon blue" aria-label="听发音" onClick={()=>speak(x.de)}><Volume2/></button></h1>
  <p>{x.note}</p><blockquote>{x.context}</blockquote><button className="textbtn" onClick={()=>from(x)}><History size={16}/>{x.source} · {x.stamp}</button></>}</div>
  {!flipped?<button className="primary full" onClick={()=>flip(true)}>查看答案</button>:<div className="ratings">{['再来一次','想起来了','很熟练'].map((r,i)=><button key={i} className={i===1?'primary':'secondary'} onClick={()=>answer(i)}>{r}<small>{i===0?'10 分钟后':Math.round((updateDue(x,i).due-Date.now())/86400000+.48)+' 天后'}</small></button>)}</div>}
  </>:<div className="empty"><Check size={42}/><h2>这轮复习完成了！</h2><p>已按你的熟悉程度安排下次复习。</p><button className="primary" onClick={()=>train(null)}>回到复习本</button></div>}
  </section>
 }
 return <><section className="sectionTop"><div><h1>我的复习本</h1><p>共 {cards.length} 条收藏 · 现在有 {due.length} 条待复习</p></div>{!!cards.length&&<button className="primary" onClick={()=>start(due.length?due:cards)}><BookMarked size={18}/>{due.length?'开始复习':'全部再练一次'}</button>}</section>
 <section className="paper notebook"><div className="toolbar"><div className="segments">{['全部','待复习','单词','表达','整句','口语'].map(f=><button key={f} aria-pressed={f===filter} onClick={()=>choose(f)}>{f}</button>)}</div>
 <label className="search"><Search size={17}/><input type="search" value={q} onChange={e=>search(e.target.value)} placeholder="搜索德语、释义或来源"/></label></div>
 {!cards.length?<div className="empty"><Bookmark size={40}/><h2>记下第一句想说的德语</h2><p>听播客时点单词或收藏整句。口语求助时学到的说法也会出现在这里。</p><button className="primary" onClick={onStart}><Headphones size={18}/>去听播客</button></div>:!filtered.length?<div className="empty">这里暂无匹配的收藏</div>:filtered.map(c=><div className="entry" key={c.id}>
 <button className="icon blue" aria-label="朗读" onClick={()=>speak(c.de)}><Volume2 size={19}/></button>
 <div className="entryBody"><button className="phraseName" onClick={()=>{edit(c);ask(false)}}>{c.de}</button><p>{[c.zh,c.en].filter(Boolean).join(' · ')||'点击编辑，补充释义'}</p>
 <button className="textbtn" onClick={()=>{if(c.ep)from(c);else{ask(false);edit(c)}}}><History size={15}/>{c.source} · {c.stamp}</button></div>
 <small>{c.type} · {dueInfo(c)}</small><button className="icon" aria-label="编辑卡片" onClick={()=>{edit(c);ask(false)}}><Pencil size={18}/></button></div>)}</section>
 {detail&&<Modal small title="复习卡片" close={()=>edit(null)}><h2>{detail.de}</h2>
 <label className="field">中文<input value={detail.zh} onChange={e=>edit({...detail,zh:e.target.value})}/></label>
 <label className="field">English<input value={detail.en} onChange={e=>edit({...detail,en:e.target.value})}/></label>
 <label className="field">用法笔记<textarea rows={2} value={detail.note||''} onChange={e=>edit({...detail,note:e.target.value})}/></label>
 <blockquote>{detail.context}</blockquote><button className="textbtn" onClick={()=>from(detail)}><History size={16}/>{detail.source} · {detail.stamp}{!detail.ep?' · 再练这句':''}</button>
 <div className="actions"><button className="danger flex" onClick={()=>{if(!confirm){ask(true);return}setCards(cards.filter(c=>c.id!==detail.id));edit(null);notify('已删除卡片')}}><Trash2 size={16}/>{confirm?'确认删除':'删除'}</button>
 <button className="primary" onClick={()=>{setCards(cards.map(c=>c.id===detail.id?detail:c));edit(null);notify('已保存修改')}}>保存修改</button></div></Modal>}
 </>
}
