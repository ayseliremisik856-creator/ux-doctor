const principles=['Görünürlük','Geri Bildirim','Kısıtlar','Eşleme','Tutarlılık','Sağlarlık']
const penalties={'Kritik':40,'Yüksek':25,'Orta':12,'Düşük':5}
function score(names,items,key){
  const scores=Object.fromEntries(names.map(n=>[n,Math.max(0,100-items.filter(i=>i[key]===n).reduce((a,i)=>a+penalties[i.severity],0))]))
  return {scores,total:Math.round(Object.values(scores).reduce((a,b)=>a+b)/names.length)}
}
async function interpret(data){
  const facts=principles.map(p=>[p,data.candidates.find(c=>c.principle===p)?.evidence||'No evidence'])
  const levels=['none','low','medium','high','critical']
  const body={model:'gemma3:1b',stream:false,options:{temperature:0,seed:42,num_predict:240},
    format:{type:'object',properties:Object.fromEntries(principles.map((p,i)=>['p'+i,{type:'string',enum:levels}])),required:principles.map((p,i)=>'p'+i)},
    prompt:'Assess Norman usability risks p0 visibility, p1 feedback, p2 constraints, p3 mapping, p4 consistency, p5 affordance. Judge each corresponding observation in Turkish. No evidence = none. Cosmetic = low, friction = medium, blocks some users = high, impossible = critical. Do not assume behavior. Return JSON. '+JSON.stringify(facts)}
  const resp=await fetch('http://127.0.0.1:17831/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(90000)})
  if(!resp.ok)throw Error('Ollama HTTP '+resp.status)
  const result=await resp.json(), raw=JSON.parse(result.response)
  const items=[]
  for(const [i,principle] of principles.entries()){
    const k=levels.indexOf(raw['p'+i])
    if(k<0)throw Error('Geçersiz model yanıtı')
    const c=data.candidates.find(x=>x.principle===principle)
    if(c&&k)items.push({...c,rule:'Norman · '+principle,severity:['','Düşük','Orta','Yüksek','Kritik'][k]})
  }
  return {model:result.model,raw,items,...score(principles,items,'principle')}
}

