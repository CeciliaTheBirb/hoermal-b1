let worker:Worker|undefined,serial=0
const pending=new Map<number,{ok:(x:any)=>void,fail:()=>void,report?:(s:number)=>void}>()
export function stopDevice(){
 worker?.terminate();worker=undefined
 pending.forEach(e=>e.fail());pending.clear()
}
export function hasDevice(){return !!worker}
export function device(kind:string,data:any,report?:(s:number)=>void){
 if(!worker){
  worker=new Worker('./local-model.js',{type:'module'})
  worker.onmessage=({data:{id,error,progress,value}})=>{
   const task=pending.get(id);if(!task)return
   if(typeof progress==='number'){task.report?.(progress);return}
   if(error)task.fail();else task.ok(value);pending.delete(id)
  }
  worker.onerror=()=>stopDevice()
 }
 const id=++serial
 return new Promise<any>((ok,fail)=>{
   pending.set(id,{ok,fail,report});worker!.postMessage({id,kind,data})
 })
}
