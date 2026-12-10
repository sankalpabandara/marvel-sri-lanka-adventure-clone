const { chromium } = require('playwright-core');
const fs=require('fs');const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 for(const [w,h,m] of [[1440,900,false],[390,844,true]]){
  const c=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m,reducedMotion:'reduce'});const p=await c.newPage();
  await p.goto('http://localhost:8080/?xmas=1',{waitUntil:'load'});
  const H=await p.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<H;y+=600){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(80)}
  await p.waitForTimeout(2500);await p.addScriptTag({content:axe});
  const r=await p.evaluate(async()=>{const r=await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice']});return r.violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,t:v.nodes.slice(0,4).map(n=>n.target.join(' ')+' :: '+(n.any[0]?.message||n.failureSummary||'').slice(0,140))}))});
  console.log(w, JSON.stringify(r,null,1));
  const hs=await p.evaluate(()=>[...document.querySelectorAll('h1,h2,h3')].filter(e=>e.offsetParent||e.closest('.dock-sheet')).map(e=>e.tagName+': '+(e.textContent.trim()||e.getAttribute('aria-label')||'').slice(0,50)));
  if(w===1440)console.log(hs.join('\n'));
  await c.close();
 }
 await b.close();
})();
