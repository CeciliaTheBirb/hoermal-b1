import type {Episode,Line,Phrase} from './content'
import groups from './munich-captions.json'

// Keep every original YouTube cue in the data. The export has whole-second
// precision, so cues sharing a start time are highlighted and replayed together.
const lines:Line[]=groups.map(({captions,en,zh})=>{
 let de=''
 const cues:[number,number][]=[]
 for(const part of captions){
  if(de)de+=' '
  if(cues.at(-1)?.[0]!==part.t)cues.push([part.t,de.length])
  de+=part.de
 }
 return {t:captions[0].t,de,en,zh,cues}
})

function phrase(mark:string,de:string,en:string,zh:string,note:string):Phrase{
 const at=lines.findIndex(line=>line.de.includes(mark))
 if(at<0)throw new Error('Missing Munich caption for '+mark)
 return {at,mark,de,en,zh,note}
}

export const munich:Episode={
 id:'munich',youtube:'sw1QmNncWz4',url:'https://www.youtube.com/watch?v=sw1QmNncWz4',
 title:'München · Was habt ihr heute vor?',zh:'慕尼黑街访 · 今天有什么安排？',level:'B1',from:'Easy German · 慕尼黑街访',duration:904,
 lines,autoCaptions:groups.reduce((n,g)=>n+g.captions.length,0),
 phrases:[
  phrase('zum allerersten Mal','zum allerersten Mal','for the very first time','头一回，第一次','aller- 加强语气，强调以前一次也没有过。'),
  phrase('Was haben Sie heute noch vor?','Was haben Sie heute noch vor?','What else do you have planned today?','您今天还有什么安排？','vorhaben 是可分动词。问朋友时可以说 Was hast du heute noch vor?'),
  phrase('Kannst du mir was empfehlen?','Kannst du mir was empfehlen?','Can you recommend anything?','你有什么推荐吗？','口语里常把 etwas 简化成 was。'),
  phrase('Zähl mal auf','Zähl mal auf.','Let’s hear the list.','说来听听。','aufzählen 意思是逐一列举。这里是在问新家还缺哪些家具。'),
  phrase('die Hölle heiß machen','jemandem die Hölle heiß machen','to give someone a hard time','狠狠地训某人一顿','语气很重，表达对某人很不满。'),
  phrase('geregelt bekommst','etwas geregelt bekommen','to get something sorted out','把事情处理好','对方遇上麻烦时，可以说 Ich hoffe, du bekommst das geregelt.'),
  phrase('Alles Mögliche','alles Mögliche','all sorts of things','各种各样的东西','旧货店店主列出几样商品后，用这句概括还有很多别的。'),
  phrase('mich ranzuhalten','sich ranhalten','to keep at it','抓紧，别落下','这里指坚持每天复习功课。'),
  phrase('wie es sich ergibt','wie es sich ergibt','depending on how things work out','到时候看情况','还拿不准几点能下班时，可以用这句话。'),
  phrase('was Bestimmtes','etwas Bestimmtes suchen','to look for something specific','找特定的东西','逛店时常听到 Suchen Sie etwas Bestimmtes?'),
  phrase('zum Zeit totschlagen','die Zeit totschlagen','to kill time','打发时间','等人时没别的安排，随便逛逛。'),
  phrase('Das stell ich mir sehr schön vor','Das stell ich mir sehr schön vor.','I can imagine how lovely that must be.','想想就觉得很美。','听别人说起沿河跑步时，这样接话很自然。'),
  phrase('schon was im Kopf','schon etwas im Kopf haben','to have something in mind already','已经有想法了','问对方心里有没有大致计划。'),
  phrase('auf jeden Fall','auf jeden Fall','definitely','肯定，一定','推荐必去的地方时可以放在句首。'),
  phrase('mit Freunden hier in München verabredet','mit jemandem verabredet sein','to have arranged to meet someone','和某人约好了见面','跟朋友约好了可以说 Ich bin mit Freunden verabredet.'),
  phrase('ein bisschen angeschlagen','ein bisschen angeschlagen sein','to feel a little under the weather','身体有点不舒服','这里用来解释为什么还没决定去哪儿徒步。'),
  phrase('Kommt ein bisschen drauf an','Kommt drauf an.','It depends.','看情况。','口语中把 darauf 缩成 drauf，可以接一个从句说明取决于什么。'),
  phrase('Das hört sich wirklich traumhaft an','Das hört sich wirklich traumhaft an.','That sounds absolutely wonderful.','听起来太美了。','听别人描述山景时，表示很向往。'),
  phrase('ganz gespannt drauf','auf etwas gespannt sein','to be eager to see how something turns out','很期待，很想知道会怎样','这里的 drauf 指前面提到的万圣节派对。'),
  phrase('in die Richtung','in die Richtung','something along those lines','差不多那种','说不准具体是哪一类时，用这个表达描述大概的样子。')
 ]
}
