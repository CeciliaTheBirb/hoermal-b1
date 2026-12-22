import {journey,journeyPhrases} from './b1'
import vocabulary from './vocabulary.json'
import timings from './timings.json'
export type Meaning={de:string,en:string,zh:string}
export type Line=Meaning & {t:number,original?:string,cues?:[number,number][],gloss?:string[], end?:number}
export type Phrase=Meaning & {at:number,mark:string,note:string}
export type Episode={id:string,title:string,zh:string,level:string,from:string,lines:Line[],phrases:Phrase[],duration:number,url?:string,media?:string,narration?:string,aligned?:boolean,approx?:boolean,stream?:string,offset?:number,youtube?:string,video?:boolean,raw?:string,corrected?:boolean}
export const tokenize=(s:string)=>s.split(/([\p{L}\p{M}\d]+(?:['’\-][\p{L}\p{M}\d]+)*)/gu)
export const words=(s:string)=>tokenize(s).filter((_,i)=>i%2===1)
export const asMeaning=(s:string):Meaning=>{const [de,en,zh]=s.split('|');return {de,en,zh}}
export function timed(text:Omit<Line,'t'>[]):Line[]{
 let t=0;return text.map(row=>{const line={...row,t}; t+=Math.max(3,Math.round(words(row.de).length*0.45+0.95));return line})
}
function lesson(id:string,title:string,zh:string,level:string,rows:string[][],ps:string[],from='Hör mal! 原创',url?:string):Episode{
 const lines=timed(rows.map(([str,g])=>({...asMeaning(str),gloss:g.split('/')})))
 const phrases=ps.map(p=>{const [i,mark,de,en,zh,note]=p.split('|');return {at:+i,mark,de,en,zh,note}})
 return {id,title,zh,level,from,url,lines,phrases,duration:lines.at(-1)!.t+5}
}
export const lessons=[
lesson('berlin','Wochenende in Berlin','在柏林过周末','A2',[
['Na, was hast du am Wochenende vor?|So, what are you up to this weekend?|嘿，你周末有什么打算？','hey·嘿/what·什么/have (plan)·有…打算/you·你/on the·在…时候/weekend·周末/part of vorhaben·和 hast 搭配表示打算'],
['Ich hab noch nichts vor. Hast du Lust, was zu machen?|I have no plans yet. Do you feel like doing something?|我还没什么安排。要不要一起做点什么？','I·我/have·有/yet·还/nothing·没有什么/planned·计划/have·有/you·你/desire·兴致/something·点什么/to·去/do·做'],
['Wie wär’s mit einem Spaziergang an der Spree?|How about a walk along the Spree?|去施普雷河边散散步怎么样？','how·怎么样/would it be·会怎样/with·和…搭配/a·一次/walk·散步/along·沿着/the·这条/Spree·施普雷河'],
['Klingt gut! Wir könnten auch auf den Flohmarkt gehen.|Sounds good! We could go to the flea market too.|听起来不错！我们还可以去逛逛跳蚤市场。','sounds·听起来/good·不错/we·我们/could·可以/also·也/to·去/the·那个/flea market·跳蚤市场/go·去'],
['Da bin ich dabei! Wann treffen wir uns?|Count me in! When should we meet?|算我一个！我们什么时候见？','there·这件事/am·是/I·我/in·参与/when·什么时候/meet·碰面/we·我们/each other·彼此'],
['Sagen wir um zehn vor dem Café an der Ecke?|Shall we say ten, outside the café on the corner?|那就十点在街角的咖啡馆前见？','say·说定/we·我们/at·在/ten·十点/in front of·在…前面/the·那家/café·咖啡馆/at·在/the·那个/corner·街角'],
['Zehn ist mir ein bisschen zu früh.|Ten is a little too early for me.|十点对我来说有点太早了。','ten·十点/is·是/for me·对我/a·一/little·点/too·太/early·早'],
['Ich möchte am Samstag endlich mal ausschlafen.|I’d really like to sleep in on Saturday for once.|星期六我终于想好好睡个懒觉了。','I·我/would like·想/on·在/Saturday·星期六/finally·终于/for once·这一次/sleep in·睡到自然醒'],
['Kein Problem, dann lieber um elf.|No problem, let’s make it eleven instead.|没问题，那就改成十一点吧。','no·没有/problem·问题/then·那/instead·还是/at·在/eleven·十一点'],
['Passt perfekt. Soll ich Kaffee mitbringen?|Perfect. Should I bring coffee?|正合适。要不要我带咖啡？','works·合适/perfectly·刚好/should·要不要/I·我/coffee·咖啡/bring along·顺便带来'],
['Ja, gern! Ich hole uns ein paar Brötchen.|Yes, please! I’ll get us some bread rolls.|好呀！我去给咱们买几个小面包。','yes·好/gladly·乐意/I·我/get·去买/for us·给我们/a·一/few·些/bread rolls·小面包'],
['Und was machen wir, wenn es regnet?|And what do we do if it rains?|那要是下雨，我们干吗呢？','and·那/what·什么/do·做/we·我们/if·如果/it·天气/rains·下雨'],
['Dann setzen wir uns einfach ins Café.|Then we’ll just sit in the café.|那我们就在咖啡馆坐坐呗。','then·那时/sit·坐下/we·我们/ourselves·自己/just·就/into the·到…里/café·咖啡馆'],
['Abgemacht! Ich freu mich schon drauf.|Deal! I’m already looking forward to it.|说定了！我已经开始期待了。','deal·说定了/I·我/look forward·期待/myself·自己/already·已经/to it·这件事']
],[
'0|was hast du am Wochenende vor|etwas vorhaben|to have plans|有什么打算|约人前先问对方有没有安排。把 am Wochenende 换成 heute Abend 就能问今晚的计划。',
'1|Hast du Lust|Hast du Lust, … zu …?|Do you feel like …?|你想不想……？|邀请别人一起做事。Hast du Lust, einen Kaffee zu trinken? 想一起喝杯咖啡吗？',
'2|Wie wär’s mit|Wie wär’s mit …?|How about …?|……怎么样？|提出一个轻松的建议。Wie wär’s mit einem Kaffee? 喝杯咖啡怎么样？',
'3|Klingt gut|Klingt gut!|Sounds good!|听起来不错！|听到一个好主意时，直接用这两个词就能接话。',
'4|Da bin ich dabei|Da bin ich dabei!|Count me in!|算我一个！|朋友约你一起去玩，想爽快答应时用。',
'6|ein bisschen zu früh|ein bisschen zu …|a little too …|有点太……|委婉说出不方便的地方。Das ist mir ein bisschen zu teuer. 这对我来说有点贵。',
'13|Ich freu mich schon drauf|Ich freu mich schon drauf!|I’m looking forward to it!|我已经开始期待了！|口语里常把 freue 说成 freu，把 darauf 说成 drauf。'
]),
lesson('food','Was gibt’s zu essen?','今天吃点什么？','A1',[
['Ich hab richtig Hunger. Und du?|I’m really hungry. How about you?|我好饿啊，你呢？','I·我/have·有/really·真的/hunger·饥饿/and·那/you·你'],
['Ich auch. Worauf hast du Appetit?|Me too. What are you in the mood for?|我也是。你想吃点什么？','I·我/too·也/for what·想吃什么/have·有/you·你/appetite·胃口'],
['Ich hätte gern was Warmes.|I’d like something warm.|我想吃点热的。','I·我/would have·想要/gladly·乐意/something·一些/warm food·热的东西'],
['Wie wär’s mit einer Suppe?|How about some soup?|喝点汤怎么样？','how·怎么样/would it be·会怎样/with·和/a·一份/soup·汤'],
['Gute Idee! Ich kenne einen kleinen Laden gleich um die Ecke.|Good idea! I know a little place just around the corner.|好主意！我知道一家小店，就在拐角。','good·好/idea·主意/I·我/know·知道/a·一家/small·小的/shop·小店/just·就/around·转过/the·那个/corner·拐角'],
['Gibt es da auch was ohne Fleisch?|Do they have anything without meat there too?|那儿也有不放肉的吗？','is there·有/it·和 gibt 搭配/there·那里/also·也/something·什么/without·不含/meat·肉'],
['Klar, die Tomatensuppe ist super.|Of course, the tomato soup is great.|当然，番茄汤特别好喝。','of course·当然/the·那份/tomato soup·番茄汤/is·是/great·很棒'],
['Dann nehme ich die. Gehen wir los?|Then I’ll have that. Shall we go?|那我就点这个。走吧？','then·那/take·要/I·我/that one·这个/go·走/we·我们/off·出发']
],[
'0|Ich hab richtig Hunger|Ich hab richtig Hunger.|I’m really hungry.|我好饿啊。|richtig 在这里加强语气，也可以说 richtig lecker，特别好吃。',
'1|Worauf hast du Appetit|Worauf hast du Appetit?|What are you in the mood for?|你想吃什么？|一起点餐时，先问对方想吃什么。',
'2|Ich hätte gern|Ich hätte gern …|I’d like …|我想要……|点单时接想要的东西。Ich hätte gern einen Tee.',
'4|gleich um die Ecke|gleich um die Ecke|just around the corner|就在拐角处|形容走几步就到。Die Bäckerei ist gleich um die Ecke.',
'7|Gehen wir los|Gehen wir los?|Shall we get going?|我们走吧？|语气轻松地提议现在出发。'
]),
lesson('eg720','Neue Leute kennenlernen','怎么在德国交到朋友？','A2',[
['Wie hast du hier Anschluss gefunden?|How did you get to know people here?|你在这儿是怎么融入大家的？','how·如何/have·完成时助动词/you·你/here·在这里/connection·人际联系/found·找到'],
['Am Anfang kannte ich hier niemanden.|At first I didn’t know anyone here.|刚来时，我在这儿谁都不认识。','at the·在/beginning·起初/knew·认识/I·我/here·这里/no one·没有人'],
['Dann bin ich zu einem Kochabend gegangen.|Then I went to a cooking night.|后来我去参加了一次做饭聚会。','then·后来/have·完成时助动词/I·我/to·到/a·一个/cooking evening·做饭聚会/gone·去过'],
['Und wie bist du mit den anderen ins Gespräch gekommen?|How did you get talking to the others?|那你是怎么和其他人聊起来的？','and·那/how·怎么/have·完成时助动词/you·你/with·和/the·那些/others·其他人/into the·进入/conversation·交谈/come·进入'],
['Ich hab einfach gefragt, ob ich helfen kann.|I just asked if I could help.|我就问了句能不能帮忙。','I·我/have·完成时助动词/just·就/asked·问过/if·是否/I·我/help·帮忙/can·能够'],
['Das ist ja gar nicht so schwer!|That’s not so hard after all!|原来一点也不难呀！','that·那/is·是/actually·原来/at all·完全/not·不/so·那么/hard·难'],
['Genau. Komm doch nächstes Mal mit!|Exactly. Why don’t you join me next time?|没错。下次你也一起来吧！','exactly·没错/come·来/why not·吧/next·下次/time·次/along·一起']
],[
'0|Anschluss gefunden|Anschluss finden|to make connections|融入新圈子|搬家、入学、换工作时都能用。',
'1|Am Anfang|am Anfang|at first|刚开始时|讲述新经历时的自然开头。',
'3|ins Gespräch gekommen|ins Gespräch kommen|to get talking|聊起来|mit jemandem ins Gespräch kommen，和某人聊起来。',
'6|Komm doch nächstes Mal mit|Komm doch mit!|Why don’t you join us?|你也一起来吧！|doch 让邀请听起来更亲切。'
],'Easy German #720 · 同主题原创','https://www.easygerman.org/podcast/episodes/720')
]
export const dictionary:Record<string,string>={...vocabulary}
for(const ep of lessons) for(const line of ep.lines)words(line.de).forEach((w,i)=>dictionary[w.toLowerCase()] ||= line.gloss?.[i]||'')
export const glossFor=(line:Line,i:number,word:string)=>{
 const [en,zh]=(line.gloss?.[i]||(word==="Sie"?"you·您":null)||dictionary[word.toLowerCase()]||'').split('·')
 return {de:word,en:en||'',zh:zh||''}
}

function excerpt(number:number,title:string,zh:string,start:number,duration:number,rows:[number,string,string][],ps:string[]){
 const item=lesson('clip'+number,title,zh,'A2',rows.map(([,line,g])=>[line,g]),ps,'Easy German #'+number+' · 公开节选','https://www.easygerman.org/podcast/episodes/'+number)
 item.lines.forEach((l,i)=>l.t=rows[i][0])
 return {...item,offset:start,duration,stream:'https://traffic.libsyn.com/af6cfb97-64a0-421a-aeab-b7531633e485/egp'+number+'.mp3'}
}
lessons.push(excerpt(720,'Danke für die Einladung','做客时怎么打招呼',95,5.8,[
 [0,'Genau. Schön, hier sein zu dürfen. Danke euch für die Einladung.|Exactly. It’s lovely to be here. Thanks for inviting us.|没错。很高兴能来这儿。谢谢你们的邀请。','exactly·没错/nice·高兴/here·这里/be·在/to·不定式标记/be allowed·有机会/thanks·谢谢/you all·你们/for·因为/the·这次/invitation·邀请'],
 [3,'Hallo, Cari, hallo, Manuel.|Hi, Cari. Hi, Manuel.|你好，卡莉。你好，曼努埃尔。','hello·你好/Cari·卡莉/hello·你好/Manuel·曼努埃尔']
],['0|Schön, hier sein zu dürfen|Schön, hier sein zu dürfen.|It’s lovely to be here.|很高兴能来这里。|作为客人初次见面或参加活动时可以这样说。','0|Danke euch für die Einladung|Danke für die Einladung!|Thanks for the invitation!|谢谢邀请！|对一位熟人说 Danke dir，对好几位朋友说 Danke euch。']),
excerpt(719,'Von wem?','聊到告别时的小误会',25,11,[
 [0,'Wir verabschieden uns von …|We’re saying goodbye to …|我们要告别……','we·我们/say goodbye·告别/ourselves·和 verabschieden 搭配/to·向'],
 [4,'Von wem? Von dem alten Jahr.|To whom? To the old year.|告别谁呀？告别过去的这一年。','to·向/whom·谁/to·向/the·这个/old·旧的/year·年份'],
 [5,'Nee, das machen wir nächste Woche, Janusz.|No, we’re doing that next week, Janusz.|不是啦，那是下周的事，亚努什。','no·不是啦/that·那件事/do·做/we·我们/next·下一个/week·星期/Janusz·亚努什'],
 [8,'Ah, juhu. Na dann.|Oh, hooray. Well then.|噢，太好啦。那好吧。','oh·噢/hooray·好耶/well·好吧/then·那么']
],['0|verabschieden uns von|sich von … verabschieden|to say goodbye to …|跟……告别|可以对人说，也可以像这里一样告别旧的一年。','2|Nee|Nee|nope|不是啦|和朋友聊天时，常用 Nee 代替 Nein。','3|Na dann|Na dann.|Well then.|那好吧。|接住对方的话，表示接受或准备转到下一件事。']))
for(const clip of lessons.slice(3))for(const l of clip.lines)words(l.de).forEach((w,i)=>dictionary[w.toLowerCase()] ||= l.gloss?.[i]||'')
lessons.push(lesson('coffee','Der falsche Kaffee','一杯拿错的咖啡 · 原创短文','A2',[
['Heute Morgen hatte ich es eilig.|I was in a hurry this morning.|今天早上，我赶时间。','today·今天/morning·早上/had·当时有/I·我/it·用于固定搭配/in a hurry·着急'],
['Ich war schon fast an der U-Bahn, als ich merkte, dass mein Kaffee süß war.|I was almost at the subway when I noticed my coffee was sweet.|都快到地铁站了，我才发现咖啡是甜的。','I·我/was·当时/already·已经/almost·快要/at·在/the·那个/subway·地铁/when·当…时/I·我/realized·意识到/that·引出发现的事情/my·我的/coffee·咖啡/sweet·甜的/was·是'],
['Komisch, dachte ich. Ich trinke meinen Kaffee doch immer ohne Zucker.|That’s strange, I thought. I always have my coffee without sugar.|奇怪，我想，我平时喝咖啡明明都不加糖啊。','strange·奇怪/thought·心想/I·我/I·我/drink·喝/my·我的/coffee·咖啡/after all·明明/always·总是/without·不加/sugar·糖'],
['Dann sah ich den Namen auf dem Becher. Anna.|Then I saw the name on the cup. Anna.|我这才看到杯子上的名字。安娜。','then·然后/saw·看见/I·我/the·那个/name·名字/on·在…上/the·这个/cup·杯子/Anna·安娜'],
['In dem Moment hörte ich hinter mir eine Stimme.|Just then, I heard a voice behind me.|就在这时，我听见身后有人说话。','in·在/the·那个/moment·瞬间/heard·听到/I·我/behind·在…后面/me·我/a·一个/voice·声音'],
['Entschuldigung, sind Sie zufällig Paul?|Excuse me, are you Paul by any chance?|不好意思，请问你是不是叫保罗？','excuse me·不好意思/are·是/you·您/by any chance·冒昧问一下/Paul·保罗'],
['Ich drehte mich um. Eine Frau hielt mir einen Becher hin.|I turned around. A woman held out a cup to me.|我转过身，一位女士正朝我递过来一杯咖啡。','I·我/turned·转动/myself·自己/around·转身/a·一位/woman·女士/held·拿着/to me·向我/a·一只/cup·杯子/out·伸出'],
['Wir mussten beide lachen.|We both had to laugh.|我们俩都忍不住笑了。','we·我们/had to·忍不住/both·两个人都/laugh·笑'],
['Die Bahn war weg. Aber für einen zweiten Kaffee hatten wir jetzt Zeit.|The train was gone. But now we had time for another coffee.|车已经开走了。不过现在，我们倒是有时间再喝杯咖啡了。','the·那趟/train·地铁/was·已经/gone·走了/but·不过/for·为了/a·一杯/second·第二杯/coffee·咖啡/had·有/we·我们/now·现在/time·时间']
],[
'0|hatte ich es eilig|Ich hab’s eilig.|I’m in a hurry.|我赶时间。|临时要走时可以说 Tut mir leid, ich hab’s eilig.',
'4|In dem Moment|in dem Moment|just at that moment|就在这时|讲故事时，用来引出意外发生的事。',
'5|sind Sie zufällig|Sind Sie zufällig …?|Are you … by any chance?|冒昧问一下，您是……吗？|不确定对方身份时，加上 zufällig 语气更委婉。',
'7|Wir mussten beide lachen|Wir mussten beide lachen.|We both had to laugh.|我们俩都忍不住笑了。|换成 Ich musste lachen 就是“我忍不住笑了”。',
'8|Die Bahn war weg|Die Bahn war weg.|The train had left.|车开走了。|聊错过公交也可以说 Der Bus war weg.'
],'Hör mal! 原创短文'))

lessons.push(lesson('umweg','Ein Umweg zum Glück','计划赶不上变化 · 临时改约','B1',journey,journeyPhrases,'Hör mal! · B1 听力'))
export function narrate(e:Episode){
 const times=(timings as Record<string,number[]>)[e.id]
 if(!times||e.stream||e.lines.length!==times.length-1)return e
 return {...e,narration:'./media/'+e.id+'.mp3',duration:times[times.length-1],lines:e.lines.map((l,i)=>({...l,t:times[i]}))}
}
lessons.forEach((e,i)=>{lessons[i]=narrate(e)})
for(const row of lessons.slice(-2).flatMap(e=>e.lines))words(row.de).forEach((w,i)=>dictionary[w.toLowerCase()] ||=row.gloss?.[i]||'')
