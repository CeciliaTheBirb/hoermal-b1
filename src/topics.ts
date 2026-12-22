import {pinyin} from 'pinyin-pro'
import {asMeaning,dictionary,glossFor,words,lessons,type Meaning} from './content'
export const topics=[
 [
  "今天吃了什么",
  "Was hast du heute gegessen und wie kam es dazu?|What did you eat today and how did you end up choosing it?|你今天吃了什么，怎么会选它？",
  "Wie bereitest du das normalerweise zu?|How do you usually make it?|你一般怎么做这道菜？",
  "Was würdest du beim nächsten Mal anders machen?|What would you do differently next time?|下次你想做点什么调整？",
  "Wann lohnt es sich für dich, selbst zu kochen?|When is cooking for yourself worth it?|你觉得什么时候值得自己做饭？",
  "Ich hatte kaum Zeit, deshalb habe ich mir unterwegs etwas geholt.|I had hardly any time, so I got something on the way.|时间不太够，所以我在路上买了点吃的。",
  "Normalerweise brate ich zuerst das Gemüse an.|I usually fry the vegetables first.|我一般先把蔬菜炒一下。",
  "Ich würde weniger Salz nehmen, damit man die Kräuter besser schmeckt.|I’d use less salt so the herbs stand out more.|我会少放点盐，这样香草的味道更突出。",
  "Wenn Freunde zu Besuch kommen, koche ich besonders gern.|I especially enjoy cooking when friends visit.|朋友来做客时，我特别喜欢做饭。"
 ],
 [
  "周末去哪儿玩",
  "Was hast du am Wochenende unternommen und mit wem?|What did you do at the weekend, and with whom?|你周末跟谁一起做了什么？",
  "Wie seid ihr auf die Idee gekommen?|How did you come up with that idea?|你们怎么想到这个点子的？",
  "Was ist anders gelaufen, als du erwartet hattest?|What went differently from what you expected?|有什么跟你预想的不一样？",
  "Wem würdest du diesen Ausflug empfehlen und warum?|Who would you recommend this outing to, and why?|你会把这趟行程推荐给谁？为什么？",
  "Obwohl es geregnet hat, waren wir den ganzen Tag draußen.|Even though it rained, we were outside all day.|虽说下了雨，我们还是在户外待了一天。",
  "Eine Freundin hat mir den Ort empfohlen, als wir uns neulich getroffen haben.|A friend recommended the place when we met recently.|前几天见面时，朋友向我推荐了那个地方。",
  "Eigentlich wollten wir wandern, aber der Weg war gesperrt.|We’d planned to go hiking, but the trail was closed.|我们本来想去徒步，结果路封了。",
  "Wer gern fotografiert, sollte unbedingt mal hinfahren.|Anyone who enjoys photography should definitely go.|喜欢摄影的人真该去看看。"
 ],
 [
  "今天过得怎样",
  "Was ist dir heute besonders in Erinnerung geblieben?|What stood out to you today?|今天有什么让你印象特别深？",
  "Wie hast du in dem Moment reagiert?|How did you react at the time?|你当时有什么反应？",
  "Warum hat dich das so beschäftigt?|Why was that on your mind so much?|为什么这件事让你这么在意？",
  "Was nimmst du dir für morgen vor?|What are you planning to do tomorrow?|你明天打算做什么？",
  "Auf dem Weg zur Arbeit bin ich einer alten Bekannten begegnet.|I ran into an old acquaintance on my way to work.|上班路上我碰到一位老熟人。",
  "Zuerst war ich überrascht, dann musste ich lachen.|I was surprised at first and then I had to laugh.|我先是一愣，然后忍不住笑了。",
  "Weil ich erst gestern an sie gedacht hatte.|Because I’d only just thought of her yesterday.|因为我昨天才刚想到她。",
  "Ich nehme mir vor, früher aufzustehen, damit ich mehr Zeit habe.|I plan to get up earlier so I have more time.|我打算早起，这样时间更宽裕。"
 ],
 [
  "在咖啡馆",
  "Stell dir vor, du hast das falsche Getränk bekommen. Was sagst du?|Imagine you got the wrong drink. What would you say?|假如饮料上错了，你会怎么说？",
  "Wie würdest du deine Bestellung genauer beschreiben?|How would you describe your order more precisely?|你会怎么具体说明刚点的东西？",
  "Was wäre für dich eine gute Alternative?|What would be a good alternative for you?|什么替代方案你能接受？",
  "Wie findest du den Service im Vergleich zu anderen Cafés?|How does the service compare with other cafés?|你觉得这里的服务跟其他咖啡馆相比怎么样？",
  "Entschuldigung, ich glaube, da liegt ein Missverständnis vor.|Excuse me, I think there’s been a misunderstanding.|不好意思，我想可能有点误会。",
  "Ich hatte einen Kaffee mit Hafermilch bestellt, weil ich keine Milch vertrage.|I ordered coffee with oat milk because I can’t tolerate milk.|我点了燕麦奶咖啡，因为我喝不了牛奶。",
  "Falls die Hafermilch aus ist, nehme ich einfach einen Tee.|If you’re out of oat milk, I’ll just have tea.|要是燕麦奶没了，我喝茶也行。",
  "Hier dauert es zwar länger, dafür sind alle ziemlich freundlich.|It takes longer here, but everyone is really friendly.|这里虽然慢了点，但大家都很友好。"
 ],
 [
  "认识新朋友",
  "Wie hast du zuletzt jemanden kennengelernt?|How did you last meet someone new?|你上次认识新朋友是怎么认识的？",
  "Worüber seid ihr ins Gespräch gekommen?|What got you talking?|你们是怎么聊起来的？",
  "Was fällt dir beim Kennenlernen manchmal schwer?|What can be hard about meeting people?|跟人初次见面时有什么让你觉得难的？",
  "Wie würdest du ein zweites Treffen vorschlagen?|How would you suggest meeting again?|你会怎么提议下次见面？",
  "Ich habe mich für einen Kurs angemeldet, um neue Leute kennenzulernen.|I signed up for a class to meet people.|我为了认识新朋友报了个班。",
  "Wir haben festgestellt, dass wir im selben Viertel wohnen.|We found out we live in the same neighborhood.|我们发现原来住在同一个街区。",
  "Mir fällt es schwer, ein Gespräch anzufangen, wenn ich niemanden kenne.|It’s hard for me to start a conversation when I don’t know anyone.|一个人都不认识的时候，我很难开口。",
  "Hättest du Lust, nächste Woche zusammen etwas zu unternehmen?|Would you like to do something together next week?|下周想不想一起出去玩？"
 ],
 [
  "临时改变计划",
  "Wann musstest du zuletzt deine Pläne ändern?|When did you last have to change plans?|上一次你不得不改变计划是什么时候？",
  "Wie hast du den anderen Bescheid gesagt?|How did you let the others know?|你是怎么通知其他人的？",
  "Welche andere Möglichkeit hättest du gehabt?|What other option would you have had?|你当时还有什么别的选择？",
  "Wie siehst du die Entscheidung im Nachhinein?|How do you feel about the decision in hindsight?|现在回想起来，你怎么看那个决定？",
  "Letzte Woche ist mein Zug ausgefallen, als ich gerade am Bahnhof ankam.|Last week my train was cancelled just as I got to the station.|上周我刚到车站，车就取消了。",
  "Ich habe sofort angerufen, damit niemand auf mich warten muss.|I called right away so nobody would have to wait for me.|我马上打了电话，免得大家等我。",
  "Ich hätte auch den Bus nehmen können, aber das hätte länger gedauert.|I could have taken the bus, but that would have taken longer.|我也可以坐公交，但是那会更久。",
  "Im Nachhinein bin ich froh, dass wir uns auf halbem Weg getroffen haben.|Looking back, I’m glad we met halfway.|现在想想，我很庆幸我们在中间碰了头。"
 ]
]
export const answers=[
 ['睡懒觉|睡个懒觉|睡到自然醒|sleep in','Ich möchte ausschlafen.|I want to sleep in.|我想睡个懒觉。'],
 ['宅在家|待在家|呆在家|stay (at )?home','Ich möchte einfach zu Hause bleiben.|I just want to stay home.|我只想待在家里。'],
 ['加班|work(ed|ing)? overtime','Ich muss heute länger arbeiten.|I have to work late today.|我今天要加班。'],
 ['没想好|还没决定|not decided|haven.t decided','Ich habe mich noch nicht entschieden.|I haven’t decided yet.|我还没决定。'],
 ['随便|都可以|都行|fine with me|anything works','Mir ist beides recht.|Either works for me.|两个我都可以。'],
 ['下雨|raining','Es regnet.|It’s raining.|下雨了。'],
 ['没吃早饭|没吃早餐|skip(ped)? breakfast','Ich habe nicht gefrühstückt.|I didn’t have breakfast.|我没吃早饭。'],
 ['不知道|不清楚|no idea|don.t know','Ich weiß es nicht.|I don’t know.|我不知道。'],
 ['没听懂|didn.t understand','Das habe ich nicht verstanden.|I didn’t understand that.|我没听懂。'],
 ['再说一遍|repeat that|say that again','Kannst du das noch mal sagen?|Can you say that again?|你能再说一遍吗？'],
 ['太快|慢一点|more slowly|slow down','Kannst du bitte langsamer sprechen?|Could you speak more slowly?|你能说慢一点吗？'],
 ['散步|go for a walk','Ich möchte spazieren gehen.|I’d like to go for a walk.|我想去散步。'],
 ['没什么安排|没计划|no plans','Ich habe noch nichts vor.|I don’t have plans yet.|我还没什么安排。'],
 ['打游戏|玩游戏|video games','Ich habe Videospiele gespielt.|I played video games.|我玩了电子游戏。'],
 ['看电影|watch(ed)? a (film|movie)','Ich habe einen Film gesehen.|I watched a movie.|我看了部电影。'],
 ['爬山|徒步|hiking','Ich war wandern.|I went hiking.|我去爬山了。'],
 ['出去玩|hang out','Ich möchte mit Freunden etwas unternehmen.|I’d like to hang out with friends.|我想和朋友出去玩。'],
 ['点外卖|点了外卖|takeout|ordered food','Ich habe Essen bestellt.|I ordered food.|我点了外卖。'],
 ['听播客|listen to podcasts','Ich höre gern Podcasts.|I like listening to podcasts.|我喜欢听播客。'],
 ['没时间|no time','Ich habe keine Zeit.|I don’t have time.|我没有时间。'],
 ['喝咖啡|have coffee','Ich möchte einen Kaffee trinken.|I’d like to have a coffee.|我想喝杯咖啡。'],
 ['吃饱|i.m full','Ich bin satt.|I’m full.|我吃饱了。'],
 ['晚点到|迟到|be late','Ich komme etwas später.|I’ll be a little late.|我会晚点到。'],
 ['想你|miss you','Du fehlst mir.|I miss you.|我想你。'],
 ['买单|结账|the bill','Ich würde gern bezahlen.|I’d like to pay.|我想结账。'],
 ['累|tired','Ich bin müde.|I’m tired.|我累了。'],
 ['饿|hungry','Ich habe Hunger.|I’m hungry.|我饿了。']
]
export const foods=['面条|noodles|Nudeln','米饭|rice|Reis','火锅|hot pot|Hotpot','披萨|pizza|Pizza','比萨|pizza|Pizza','面包|bread|Brot','饺子|dumplings|Teigtaschen','汉堡|a burger|einen Burger','沙拉|salad|Salat','拉面|ramen|Ramen','鸡蛋|eggs|Eier','寿司|sushi|Sushi','三明治|a sandwich|ein Sandwich','炒饭|fried rice|gebratenen Reis','鸡肉|chicken|Hähnchen','牛肉|beef|Rindfleisch','苹果|an apple|einen Apfel','冰淇淋|ice cream|Eis','蛋糕|cake|Kuchen','水果|fruit|Obst','意大利面|pasta|Pasta']
export function cleanAsk(input:string){
 const s=input.normalize('NFC').replace(/[“”‘’"'「」]/g,'').trim()
 if(!/[\u4e00-\u9fff]/.test(s))return s.replace(/^(how (do|can|would) (i|you) say|what.s (the )?german for)\s*/i,'').replace(/\s*in german[?.!]*$/i,'').trim()
 // In a mixed answer, translate the Chinese question rather than the German lead-in.
 const question=s.slice(s.search(/[\u4e00-\u9fff]/)).replace(/\s+/g,'').replace(/[，,。？！?!、.]/g,'')
 const language='(?:用|在)?(?:德[语語文]|[的得德][于於语語与與])(?:里|裡)?'
 const how='(?:怎[么麼](?:说|說|讲|講|表达|表達|翻译|翻譯)|怎[样樣][说說])'
 return question.replace(/^(?:我想问一下|我想問一下|我想说|我想說|请问|請問|那个|那個)/,'')
  .replace(new RegExp('^(?:(?:'+language+')?'+how+'|怎[么麼]用德[语語][说說])'),'')
  .replace(new RegExp('(?:这[句个]|這[句個]|这个词|這個詞)?(?:'+language+')?'+how+'(?:呢|啊|呀)?$'),'').trim()||question
}
const flat=(s:string)=>s.toLowerCase().replace(/[’]/g,"'").replace(/[\s.,!?，。！？]/g,'')
const helpWords=[
 'der Bahnhof|train station|火车站','die U-Bahn|subway|地铁','die Haltestelle|stop|车站','der Zug|train|火车',
 'der Umweg|detour|绕路','die Verspätung|delay|晚点','umsteigen|to change trains|换乘','die Fahrkarte|ticket|车票',
 'der Termin|appointment|预约','sich verspäten|to be late|迟到','die Verabredung|arrangement to meet|约会',
 'Bescheid sagen|to let someone know|说一声','der Kaffee|coffee|咖啡','die Hafermilch|oat milk|燕麦奶','der Zucker|sugar|糖',
 'die Überraschung|surprise|惊喜','das Wochenende|weekend|周末','die Einladung|invitation|邀请','umziehen|to move|搬家',
 'die Ausstellung|exhibition|展览','die Bibliothek|library|图书馆','die Arbeit|work|工作','die Freundin|female friend|女性朋友',
 'der Regenschirm|umbrella|雨伞','der Supermarkt|supermarket|超市','die Apotheke|pharmacy|药店'
].map(asMeaning)
const soundKey=(s:string)=>pinyin(s.replaceAll('車','车'),{toneType:'none'})
const glossary=new Map<string,Meaning>()
for(const m of [...helpWords,...foods.map(x=>{const [zh,en,de]=x.split('|');return {zh,en,de}})])glossary.set(m.zh,m)
for(const ep of lessons)for(const l of ep.lines)words(l.de).forEach((w,i)=>{
 const m=glossFor(l,i,w)
 if(m.zh&&m.en&&!glossary.has(m.zh))glossary.set(m.zh,m)
})
for(const [de,text] of Object.entries(dictionary)){
 const [en,zh]=text.split('·')
 if(zh&&en&&!glossary.has(zh))glossary.set(zh,{de,en,zh})
}
let sounds:Map<string,Meaning|null>|undefined
function spokenMatch(query:string){
 if(!/^[\u4e00-\u9fff]{2,12}$/.test(query))return
 if(!sounds){
  sounds=new Map()
  for(const m of glossary.values()){
   if(!/^[\u4e00-\u9fff]{2,12}$/.test(m.zh))continue
   const key=soundKey(m.zh)
   sounds.set(key,sounds.has(key)?null:m)
  }
 }
 return sounds.get(soundKey(query))||undefined
}
export function localAnswer(text:string,voice=false):Meaning|undefined{
 const query=cleanAsk(text),s=query.toLowerCase()
 const word=glossary.get(query)||(voice&&spokenMatch(query))
 if(word)return word
 const all=[...topics.flatMap(t=>t.slice(1).map(asMeaning)),...lessons.flatMap(e=>[...e.lines,...e.phrases])]
 const hit=all.find(x=>[x.en,x.zh].some(w=>flat(w)===flat(s)))
 if(hit)return hit
 const meal=foods.map(x=>x.split('|')).sort((a,b)=>b[0].length-a[0].length).find(f=>s.includes(f[0])||s.includes(f[1])||s.includes(f[1].replace(/^an? /,'')))
 if(meal){
  const [zh,en,de]=meal
  const [a,b,c]=/昨|yesterday/.test(s)?['gestern','yesterday','昨天']:/今|today/.test(s)?['heute','today','今天']:['','','']
  if(/想吃|want to eat|would like/.test(s))return {de:'Ich möchte '+de+' essen.',en:'I’d like to eat '+en+'.',zh:'我想吃'+zh+'。'}
  if(/喜欢|like eating/.test(s))return {de:'Ich esse gern '+de+'.',en:'I like eating '+en+'.',zh:'我喜欢吃'+zh+'。'}
  if(/吃|ate|had|eaten/.test(s))return {de:'Ich habe '+(a?a+' ':'')+de+' gegessen.',en:'I had '+en+(b?' '+b:'')+'.',zh:'我'+c+'吃了'+zh+'。'}
  if(flat(s)===flat(zh)||flat(s)===flat(en))return {de,en,zh}
 }
 const known=answers.find(([pattern])=>new RegExp(pattern,'i').test(query))
 if(known)return asMeaning(known[1])
}
export function correction(s:string){
 if(/ich bin hunger/i.test(s))return asMeaning('Ich habe Hunger.|I’m hungry.|我饿了。')
 if(/ich habe müde/i.test(s))return asMeaning('Ich bin müde.|I’m tired.|我累了。')
 if(/ich habe .*gegeht/i.test(s)||/ich habe .*gegangen/i.test(s))return asMeaning('Ich bin '+s.replace(/.*ich habe /i,'').replace(/gegeht/i,'gegangen')+'|I went …|我去了……')
 if(/ich esse gern pizza/i.test(s))return
 if(/ich habe heute pizza essen/i.test(s))return asMeaning('Ich habe heute Pizza gegessen.|I had pizza today.|我今天吃了披萨。')
}
