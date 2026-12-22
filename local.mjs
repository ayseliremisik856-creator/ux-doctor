import {getLlama,LlamaChatSession} from 'node-llama-cpp'
import {readFileSync} from 'node:fs'
import {homedir} from 'node:os'
function getPath(){
  if(process.env.GEMMA_GGUF)return process.env.GEMMA_GGUF
  const root=homedir()+'/.ollama/models/'
  const manifest=JSON.parse(readFileSync(root+'manifests/registry.ollama.ai/library/gemma3/1b','utf8'))
  return root+'blobs/'+manifest.layers.find(l=>l.mediaType.endsWith('.model')).digest.replace(':','-')
}
const llama=await getLlama({gpu:false})
const model=await llama.loadModel({modelPath:getPath()})
const grammar=await llama.createGrammarForJsonSchema({type:'object',properties:Object.fromEntries(Array.from({length:6},(_,i)=>['p'+i,{enum:['none','low','medium','high','critical']}]))})
let busy=false
export async function generate(prompt){
  if(busy)throw Error('busy')
  busy=true
  try{
    const ctx=await model.createContext({contextSize:2048,threads:4})
    try{
      const chat=new LlamaChatSession({contextSequence:ctx.getSequence()})
      return await chat.prompt(prompt,{grammar,temperature:0,seed:42,maxTokens:220})
    }finally{await ctx.dispose()}
  }finally{busy=false}
}
