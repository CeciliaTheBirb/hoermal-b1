let pipe
self.onmessage=async({data})=>{
 try{
  if(!pipe){
   const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js')
   env.allowLocalModels=false
   env.backends.onnx.wasm.numThreads=1
   pipe=await pipeline('automatic-speech-recognition','Xenova/whisper-tiny',{device:'wasm',dtype:'q8',progress_callback:p=>{if(p.status==='progress')self.postMessage({load:Math.round(p.progress)})}})
  }
  if(data.init){self.postMessage({ready:true});return}
  const result=await pipe(data.pcm,{language:data.lang==='zh-CN'?'chinese':data.lang==='en-US'?'english':'german',task:'transcribe',max_new_tokens:128})
  self.postMessage({id:data.id,text:result.text.trim()})
 }catch{self.postMessage({error:true})}
}
