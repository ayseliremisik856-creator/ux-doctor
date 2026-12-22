// Local-only relay. No arbitrary destinations, keys, cookies or logs.
const http=require('node:http')
http.createServer(async(req,res)=>{
  const origin=req.headers.origin||''
  if(!/^chrome-extension:\/\/[a-p]{32}$/.test(origin)||req.url!='/api/generate'){
    res.writeHead(403).end();return
  }
  res.setHeader('Access-Control-Allow-Origin',origin)
  res.setHeader('Access-Control-Allow-Headers','content-type')
  if(req.method==='OPTIONS')return res.writeHead(204).end()
  if(req.method!=='POST'||req.headers['content-type']!=='application/json')return res.writeHead(400).end()
  try{
    let buf=''
    req.setEncoding('utf8')
    for await(const s of req){buf+=s;if(buf.length>5000)throw Error()}
    const {prompt,format}=JSON.parse(buf)
    if(!prompt.startsWith('Assess Norman')||format.type!=='object')throw Error()
    const {generate}=await import('./local.mjs')
    const response=await generate(prompt)
    res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify({model:'gemma3:1b',response}))
  }catch{res.writeHead(502).end()}
}).listen(17831,'127.0.0.1',()=>console.log('UX Doctor · 127.0.0.1:17831'))
