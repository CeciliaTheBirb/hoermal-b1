import {munich} from './munich'
import {journey,journeyPhrases} from './b1'
import vocabulary from './vocabulary.json'
import timings from './timings.json'
export type Meaning={de:string,en:string,zh:string}
export type Line=Meaning & {t:number,original?:string,cues?:[number,number][],gloss?:string[], end?:number}
export type Phrase=Meaning & {at:number,mark:string,note:string}
export type Episode={id:string,title:string,zh:string,level:string,from:string,lines:Line[],phrases:Phrase[],duration:number,url?:string,media?:string,narration?:string,aligned?:boolean,approx?:boolean,stream?:string,offset?:number,youtube?:string,video?:boolean,raw?:string,corrected?:boolean,autoCaptions?:number}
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
]
export const dictionary:Record<string,string>={...vocabulary}
for(const ep of lessons) for(const line of ep.lines)words(line.de).forEach((w,i)=>dictionary[w.toLowerCase()] ||= line.gloss?.[i]||'')
export const glossFor=(line:Line,i:number,word:string)=>{
 const [en,zh]=(line.gloss?.[i]||(word==="Sie"?"you·您":null)||dictionary[word.toLowerCase()]||'').split('·')
 return {de:word,en:en||'',zh:zh||''}
}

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
lessons.push(munich)
export function narrate(e:Episode){
 const times=(timings as Record<string,number[]>)[e.id]
 if(!times||e.stream||e.lines.length!==times.length-1)return e
 return {...e,narration:'./media/'+e.id+'.mp3',duration:times[times.length-1],lines:e.lines.map((l,i)=>({...l,t:times[i]}))}
}
lessons.forEach((e,i)=>{lessons[i]=narrate(e)})
for(const row of lessons.slice(2).flatMap(e=>e.lines))words(row.de).forEach((w,i)=>dictionary[w.toLowerCase()] ||=row.gloss?.[i]||'')
