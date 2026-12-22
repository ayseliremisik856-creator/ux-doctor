const $=id=>document.getElementById(id),main=document.querySelector('main')
const tabId=Number(new URLSearchParams(location.search).get('tab'))
const run=async(func,...args)=>(await chrome.scripting.executeScript({target:{tabId},func,args}))[0].result
let report,busy=false
$('consent').onchange=()=>{$('scan').disabled=busy||!$('consent').checked}
function add(parent,tag,text){
  const el=document.createElement(tag)
  el.textContent=text;parent.append(el);return el
}
function render(){
  main.replaceChildren()
  const {origin,det,llm,overall,findings,candidates}=report
  add(main,'h2',origin+'  ·  Ağırlıklı skor '+(overall??'—')+' / 100')
  for(const [name,layer] of [['DOM',det],['Norman · Gemma 3',llm]]){
    const box=add(main,'section','')
    add(box,'h2',name+'   '+(layer?.total??'—')+' / 100')
    if(layer)add(box,'p',Object.entries(layer.scores).map(([n,s])=>n+' '+s).join('   ·   '))
    if(layer===llm&&llm)add(box,'small','Kanıt bulunmayan ilkeler: '+(principles.filter(p=>!candidates.some(c=>c.principle===p)).join(', ')||'yok')+'. 100, kesinti olmadığı anlamına gelir.')
  }
  for(const [name,items] of [['Norman',llm?.items||[]],['DOM',findings]]){
    const group=add(main,'details','');group.open=name==='Norman'||!llm
    add(group,'summary',name+' bulguları ('+items.length+')')
    for(const item of items){
      const card=add(group,'article','')
      add(card,'button','Sayfada göster').onclick=async()=>{
        try{if(!await run(showNode,item.selector))throw Error();await chrome.tabs.update(tabId,{active:true})}
        catch{$('status').textContent='Öğe değişti. Tekrar analiz edin.'}
      }
      add(card,'strong',item.rule+' · '+item.severity)
      add(card,'p',item.evidence+' — '+item.fix)
      add(card,'code',item.selector)
    }
  }
}
$('scan').onclick=async()=>{
  if(busy||!$('consent').checked)return
  busy=true;$('consent').checked=false;$('scan').disabled=true;$('download').disabled=true
  main.replaceChildren();$('status').textContent='DOM taranıyor…'
  try{
    const d=await run(inspectPage)
    report={...d,date:new Date().toISOString(),det:score(d.rules,d.findings,'category')}
    render();$('status').textContent='Yerel Gemma 3 değerlendiriyor…'
    const l=await interpret(d)
    const checks=await run(list=>list.map(s=>document.querySelectorAll(s).length===1),l.items.map(i=>i.selector))
    report.verification={checked:checks.length,missing:checks.filter(x=>!x).length}
    l.items=l.items.filter((_,i)=>checks[i])
    Object.assign(l,score(principles,l.items,'principle'))
    report.llm=l;report.overall=Math.round(.65*report.det.total+.35*l.total)
    render();$('status').textContent='Tamamlandı'
  }catch(e){$('status').textContent='Analiz eksik · '+e.message}
  finally{busy=false;$('download').disabled=!main.children.length;$('consent').onchange()}
}
$('download').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
  a.download='ux-doctor.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
