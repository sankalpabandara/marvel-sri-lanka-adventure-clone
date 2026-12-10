const { chromium } = require('playwright-core');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 for(const [w,h,m] of [[1440,900,false],[390,844,true]]){
  const c=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m});const p=await c.newPage();
  const cdp=await c.newCDPSession(p);
  if(m){await cdp.send('Network.enable');await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6e6/8*5,uploadThroughput:750e3/8});await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});}
  await p.addInitScript(()=>{window.__cls=0;window.__lcp=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__cls+=e.value}).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>{const e=l.getEntries().at(-1);window.__lcp=e.startTime;window.__lcpEl=e.element?.tagName+'.'+(e.element?.className||'')}).observe({type:'largest-contentful-paint',buffered:true});});
  const t=Date.now();await p.goto('http://localhost:8080/?xmas=1',{waitUntil:'load'});const load=Date.now()-t;
  await p.waitForTimeout(3000);
  // scroll through for CLS during scroll
  const H=await p.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<H;y+=500){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(100)}
  await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>({lcp:Math.round(__lcp),lcpEl:__lcpEl,cls:+__cls.toFixed(3),bytes:performance.getEntriesByType('resource').reduce((s,e)=>s+(e.transferSize||0),0)}));
  console.log(w, m?'(4x CPU, ~1.6 Mbps x5 throttled, 150ms RTT)':'(unthrottled)', 'load', load+'ms', JSON.stringify(r));
  await c.close();
 }
 await b.close();
})();
