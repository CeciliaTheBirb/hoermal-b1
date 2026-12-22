let pipe

// Transformers.js 3.7 defaults to English if no language is passed. Let the
// first Whisper decoding step score German and Chinese, then transcribe.
async function bilingual(pcm){
 const config=pipe.model.configs.generation_config
 const de=config.lang_to_id['<|de|>'],zh=config.lang_to_id['<|zh|>']
 const prefix=(ids,scores)=>{
  const step=ids[0].length
  if(step>3)return scores
  const v=scores.data
  const id=step===1?(v[zh]>v[de]?zh:de):step===2?config.task_to_id.transcribe:config.no_timestamps_token_id
  v.fill(-Infinity)
  v[id]=0
  return scores
 }
 const {input_features}=await pipe.processor(pcm)
 const result=await pipe.model.generate({input_features,decoder_input_ids:[config.decoder_start_token_id],logits_processor:[prefix],max_new_tokens:131})
 return pipe.tokenizer.batch_decode(result,{skip_special_tokens:true})[0].trim()
}

self.onmessage=async({data})=>{
 try{
  if(!pipe){
   const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js')
   env.allowLocalModels=false
   env.backends.onnx.wasm.numThreads=1
   pipe=await pipeline('automatic-speech-recognition','Xenova/whisper-base',{device:'wasm',dtype:'q8',progress_callback:p=>{if(p.status==='progress')self.postMessage({load:Math.round(p.progress)})}})
  }
  if(data.init){self.postMessage({ready:true});return}
  const {pcm,lang,id}=data
  if(lang==='auto'){
   const pieces=[]
   let start=0
   for(const end of [...(data.breaks||[]),pcm.length]){
    pieces.push(await bilingual(pcm.subarray(start,end)))
    start=end
   }
   self.postMessage({id,text:pieces.filter(Boolean).join(' ')})
  }else{
   const result=await pipe(pcm,{language:lang==='zh-CN'?'chinese':lang==='en-US'?'english':'german',task:'transcribe',max_new_tokens:128})
   self.postMessage({id,text:result.text.trim()})
  }
 }catch(error){console.error('Whisper',error);self.postMessage({id:data.id,error:true})}
}
