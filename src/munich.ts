import type {Episode} from './content'

// Original listening prompts at approximate chapter boundaries, not subtitles.
const chapters:[number,string,string,string,string,string,string,string][]=[
 [0,'Was haben die Leute in München heute noch vor?','What else are people in Munich planning to do today?','慕尼黑的受访者今天还有什么安排？','heute noch vor','heute noch etwas vorhaben','to have more plans for today','今天还有安排'],
 [135,'Wer hat beim Umzug alle Hände voll zu tun?','Who has their hands full moving house?','谁正忙着搬家？','alle Hände voll zu tun','alle Hände voll zu tun haben','to have your hands full','忙得不可开交'],
 [286,'Wie bringen die Leute Studium, Arbeit und Freizeit unter einen Hut?','How do people balance studying, work and leisure?','大家怎么兼顾学业、工作和休闲？','unter einen Hut','etwas unter einen Hut bringen','to balance several things','兼顾好几件事'],
 [402,'Wer lässt sich beim Bummeln einfach treiben?','Who takes a stroll with no particular plan?','谁打算漫无目的地逛一逛？','einfach treiben','sich treiben lassen','to go with the flow','随性地走走'],
 [550,'Wen zieht es am Wochenende nach Italien?','Who feels drawn to Italy for the weekend?','谁周末想去意大利？','Wen zieht es','Es zieht mich nach …','I feel drawn to …','我很想去……'],
 [657,'Wie soll die Überraschungsparty ablaufen?','How is the surprise party supposed to go?','惊喜派对准备怎么安排？','Wie soll','Wie soll das ablaufen?','How is this supposed to work?','具体准备怎么安排？'],
 [726,'Als was wollen sich die Leute an Halloween verkleiden?','What do people want to dress up as for Halloween?','大家打算在万圣节扮成什么？','verkleiden','sich als … verkleiden','to dress up as …','装扮成……'],
 [835,'Welchen Tipp würdest du dir fürs nächste Wochenende merken?','Which tip would you keep in mind for next weekend?','你想记下哪条建议，留到下个周末试试？','merken','sich etwas merken','to remember something','记下某件事']
]
export const munich:Episode={
 id:'munich',youtube:'sw1QmNncWz4',url:'https://www.youtube.com/watch?v=sw1QmNncWz4',
 title:'München · Was habt ihr heute vor?',zh:'慕尼黑街访 · 今天有什么安排？',level:'B1',from:'Easy German · 慕尼黑街访',duration:905,guide:true,
 lines:chapters.map(([t,de,en,zh])=>({t,de,en,zh})),
 phrases:chapters.map(([,,,,mark,de,en,zh],at)=>({at,mark,de,en,zh,note:'用这个表达试着回答本段的听力问题。'}))
}
