import {CreateMLCEngine} from './webllm.js'
let engine
async function json(system,query,fields){
 const schema={type:'object',properties:Object.fromEntries(fields.map(f=>[f,{type:'string'}])),required:fields,additionalProperties:false}
 const result=await engine.chat.completions.create({messages:[{role:'system',content:system+' Respond only with a JSON object. Required string fields: '+fields.join(', ')+'. de=German, en=English, zh=简体中文.'},{role:'user',content:JSON.stringify(query)}],temperature:.18,max_tokens:350,response_format:{type:'json_object',schema:JSON.stringify(schema)}})
 const item=JSON.parse(result.choices[0].message.content)
 if(!fields.every(k=>typeof item[k]==='string'))throw Error()
 return item
}
self.onmessage=async ({data:{id,kind,data}})=>{
 try{
  let value
  if(kind==='init'){
   if(!navigator.gpu)throw Error()
   const adapter=await navigator.gpu.requestAdapter()
   if(!adapter)throw Error()
   const model='Qwen2.5-1.5B-Instruct-'+(adapter.features.has('shader-f16')?'q4f16':'q4f32')+'_1-MLC'
   engine=await CreateMLCEngine(model,{initProgressCallback:p=>self.postMessage({id,progress:Math.floor(p.progress*100)})})
   value=true
  }else if(kind==='correct'){
   value=await json('Only proofread current, a spoken German caption. Use previous and next as context only. Fix obvious recognition errors or punctuation. Keep word order, meaning, disfluencies and colloquial style. Never include text from neighbors. If uncertain return current unchanged.',['Caption data',data],['de'])
  }else if(kind==='word'){
   value=await json('Translate the selected German word as used in this sentence. Give short English and Chinese meanings only.',data,['en','zh'])
  }else if(kind==='lines'){
   const lines=[]
   for(const {de} of data){
    const result=await json('Translate this German sentence naturally to English and Chinese.',de,['en','zh'])
    lines.push({de,...result})
   }
   value={lines,phrases:[]}
  }else if(kind==='chat'){
   if(data.isHelp){
    const learn=await json('The learner needs help saying the following in German. Translate the intended statement into idiomatic everyday B1 German, and include equivalent English and Chinese. Do not translate the words "how do I say".',data.user,['de','en','zh'])
    value={...data.previous.slice().reverse().find(m=>m.line)?.line,learn,tip:'换成德语可以这样说。试着再回答一遍。'}
    if(!value.de)value={...learn,tip:'本机翻译建议',learn}
   }else{
    const result=await json('You are a friendly B1 German tutor. Reply to the user in simple German with one short follow-up question about reasons, opinions or alternatives and translate your reply to English and Chinese. If the learner made a real error, give a corrected German version of their sentence in correction. Otherwise set correction to an empty string. Give one concise coaching tip in Chinese in tip.',{topic:data.topic,question:data.previous.filter(m=>m.line).at(-1)?.line?.de,answer:data.user,practice:data.practice},['de','en','zh','correction','tip'])
    value=result
    if(result.correction&&result.correction.toLowerCase().replace(/[.,!?]/g,'')!==data.user.toLowerCase().replace(/[.,!?]/g,'')){
     value.learn={de:result.correction,...await json('Translate the German sentence naturally to English and Chinese.',result.correction,['en','zh'])}
    }
   }
  }
  self.postMessage({id,value})
 }catch{self.postMessage({id,error:true})}
}
