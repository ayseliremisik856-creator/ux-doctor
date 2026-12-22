function inspectPage(){
  const rules=['Dil','Görsel','Etiket','Hedef','Bağlantı','Düğme']
  const counts=rules.map(()=>0), findings=[], candidates=[]
  const path=e=>{
    const parts=[]
    while(e){
      let i=1,p=e
      while(p=p.previousElementSibling) if(p.localName===e.localName)i++
      parts.unshift(e.localName+':nth-of-type('+i+')')
      e=e.parentElement
    }
    return parts.join('>')
  }
  function check(e,n,bad,rule,severity,evidence,fix,principles=[]){
    counts[n]++
    if(!bad)return
    const item={category:rules[n],selector:path(e),rule,severity,evidence,fix}
    findings.push(item)
    for(const principle of principles){
      if(!candidates.some(c=>c.principle===principle))candidates.push({...item,principle})
    }
  }
  const root=document.documentElement
  check(root,0,!root.lang.trim(),'WCAG 3.1.1','Yüksek','html lang boş','Sayfanın dilini html lang ile belirt.')
  for(const e of document.querySelectorAll('img,input,textarea,select,a[href],button,[role=button]')){
    const b=e.getBoundingClientRect()
    if(!b.width||!b.height||getComputedStyle(e).visibility!=='visible'||e.closest('[inert],[aria-hidden=true]'))continue
    const aria=e.getAttribute('aria-label')?.trim()||e.getAttribute('aria-labelledby')?.split(/\s+/).some(id=>document.getElementById(id)?.textContent.trim())
    if(e.matches('img')){
      check(e,1,!e.hasAttribute('alt')&&!aria&&!e.matches('[role=presentation],[role=none]'),'WCAG 1.1.1 adayı','Orta','alt ve ARIA adı yok','Anlam taşıyorsa görseli tarif et, dekoratifse alt="" ekle.',['Görünürlük'])
      continue
    }
    const named=aria||e.title?.trim()||e.labels&&Array.from(e.labels).some(l=>l.textContent.trim())
    if(e.matches('input,textarea,select')){
      check(e,2,!named&&!e.matches('[type=submit],[type=reset],[type=button],[type=image]'),'WCAG 3.3.2 adayı','Yüksek','Etiket, başlık ve ARIA adı bulunamadı','Görünür bir label ekleyip for ile bağla.',['Eşleme'])
      continue
    }
    const link=e.matches('a[href]')
    const empty=!named&&!e.textContent.trim()&&!e.querySelector('img[alt]:not([alt=""]),svg title,[aria-label]')
    check(e,link?4:5,empty,'WCAG 4.1.2 adayı','Yüksek',link?'Bağlantı adı bulunamadı':'Düğme adı bulunamadı',link?'Hedefi anlatan bir bağlantı adı ekle.':'Düğmeye eylemini anlatan bir ad ver.',link?['Eşleme','Görünürlük']:['Sağlarlık'])
    const size=Math.round(b.width*10)/10+' × '+Math.round(b.height*10)/10+' px'
    check(e,3,b.width<24||b.height<24,'WCAG 2.5.8 ön taraması','Düşük',size,'Hedefi en az 24 × 24 CSS piksele büyüt veya aralık istisnasını doğrula.',['Sağlarlık'])
  }
  return {origin:location.origin,viewport:[innerWidth,innerHeight],rules,counts,findings,candidates}
}
function showNode(selector){
  const e=document.querySelector(selector)
  if(!e)return false
  e.scrollIntoView({block:'center'})
  e.animate([{outline:'5px solid #e33622'},{outline:'5px solid #e33622'}],{duration:5000})
  return true
}
