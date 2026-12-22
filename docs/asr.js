self.onmessage=async e=>{
 try{
  self.postMessage({progress:'正在加载多语种 Whisper 模型…'})
  const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js')
  env.allowLocalModels=false
  env.backends.onnx.wasm.numThreads=1
  const pipe=await pipeline('automatic-speech-recognition','Xenova/whisper-tiny',{device:'wasm',dtype:'q8',progress_callback:p=>{if(p.status==='progress')self.postMessage({progress:'下载语音模型 '+Math.floor(p.progress)+'%'})}})
  const audio=e.data,rows=[],n=16000*120
  for(let i=0;i<audio.length;i+=n){
   self.postMessage({progress:'本地转写 '+(Math.floor(i/n)+1)+' / '+Math.ceil(audio.length/n)})
   const result=await pipe(audio.slice(i,i+n),{language:'german',task:'transcribe',chunk_length_s:28,stride_length_s:4,return_timestamps:true})
   for(const c of result.chunks||[]){
    const t=i/16000+(c.timestamp[0]||0),de=c.text.trim()
    if(de&&t>(rows.at(-1)?.t??-1))rows.push({t,de,en:'',zh:'',end:c.timestamp[1]?i/16000+c.timestamp[1]:undefined})
   }
  }
  self.postMessage({rows})
 }catch{self.postMessage({error:'无法在本机完成转写。请检查模型下载网络、尝试较短的音频，或同时导入文稿。'})}
}
