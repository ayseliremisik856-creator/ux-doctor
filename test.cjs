const assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const ctx=vm.createContext({})
vm.runInContext(fs.readFileSync('extension/model.js','utf8'),ctx)
assert.equal(ctx.score(['A'],Array(5).fill({key:'A',severity:'Kritik'}),'key').total,0)
const reports=fs.readdirSync('reports').filter(n=>n.endsWith('.json')).map(n=>JSON.parse(fs.readFileSync('reports/'+n)))
assert.equal(reports.length,5)
for(const r of reports){
  assert.equal(ctx.score(r.rules,r.findings,'category').total,r.det.total)
  assert.equal(ctx.score(Object.keys(r.llm.scores),r.llm.items,'principle').total,r.llm.total)
  assert.equal(Math.round(.65*r.det.total+.35*r.llm.total),r.overall)
  assert.equal(r.verification.checked-r.verification.missing,r.llm.items.length)
  for(const f of [...r.findings,...r.llm.items]){
    for(const k of ['selector','rule','severity','fix','evidence'])assert.ok(f[k])
    assert.match(f.selector,/^[a-z0-9:>()-]+$/)
  }
}
console.log('5 rapor, puanlar ve kanıt alanları doğrulandı.')
