(()=>{
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const header=document.querySelector('.ref-header');
  const bar=document.createElement('div');bar.className='scroll-progress';bar.setAttribute('aria-hidden','true');
  const top=document.createElement('button');top.className='to-top';top.type='button';top.setAttribute('aria-label','Back to top');top.textContent='↑';
  document.body.append(bar,top);
  let ticking=false;
  const update=()=>{
    const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;
    bar.style.transform=`scaleX(${max>0?Math.min(y/max,1):0})`;
    header&&header.classList.toggle('scrolled',y>40);
    top.classList.toggle('show',y>900);
    ticking=false;
  };
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(update);}},{passive:true});
  update();
  top.addEventListener('click',()=>scrollTo({top:0,behavior:reduce?'auto':'smooth'}));
  // reveal on scroll
  if('IntersectionObserver' in window&&!reduce){
    const io=new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target);}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    document.querySelectorAll('.experiences,.finder-map,.cinema,.ref-trip,#gear,.upg,.review-row,.orgs,.products').forEach(el=>{el.classList.add(el.matches('.review-row,.orgs,.products,.steps,.why')?'rv-stagger':'rv');io.observe(el);});
    document.querySelectorAll('.steps,.why').forEach(el=>{el.classList.add('rv-stagger');io.observe(el);});
  }
  // community form feedback
  const form=document.querySelector('#community');
  if(form){
    const s=document.createElement('p');s.className='form-status';s.setAttribute('role','status');form.append(s);
    form.addEventListener('submit',()=>{s.textContent='Thanks! Opening our WhatsApp channel…';});
  }
})();
// image loading placeholders: shimmer until loaded, then fade in; lazy-load below the fold
(()=>{
  const prep=img=>{
    if(img.dataset.upg)return;img.dataset.upg='1';
    if(img.closest('.hero,.ref-header,.brand'))return;
    if(!img.hasAttribute('loading')&&img.getBoundingClientRect().top>innerHeight)img.loading='lazy';
    if(img.complete&&img.naturalWidth)return;
    img.classList.add('img-load');
    const done=()=>{img.classList.remove('img-load');img.classList.add('img-ready');};
    img.addEventListener('load',done,{once:true});
    img.addEventListener('error',()=>img.classList.remove('img-load'),{once:true});
  };
  const scan=root=>(root.matches&&root.matches('img')?[root]:[...root.querySelectorAll?root.querySelectorAll('img'):[]]).forEach(prep);
  scan(document);
  new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>n.nodeType===1&&scan(n)))).observe(document.body,{childList:true,subtree:true});
})();
// hero wordmark: per-figure fill that eases in/out with pointer distance
(()=>{
  const wm=document.querySelector('.wordmark');
  if(!wm||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  const W=1556,H=577,R=170;
  // figure bounds in artwork pixels: [x0,y0,x1,y1]
  const figs=[[145,60,350,332],[432,66,602,302],[688,0,1058,342],[1168,182,1278,318]].map(([x0,y0,x1,y1])=>{
    const im=document.createElement('img');im.className='wordmark-fig';im.src='assets/wordmark-light.png?v=8';im.alt='';im.setAttribute('aria-hidden','true');
    im.style.clipPath=`inset(${100*y0/H}% ${100*(W-x1)/W}% ${100*(H-y1)/H}% ${100*x0/W}%)`;
    wm.appendChild(im);
    return {im,x0,y0,x1,y1,v:0,t:0};
  });
  let px=-1e4,py=-1e4,raf=0;
  const loop=()=>{
    let busy=false;
    for(const f of figs){
      const dx=Math.max(f.x0-px,0,px-f.x1),dy=Math.max(f.y0-py,0,py-f.y1);
      const d=Math.hypot(dx,dy);
      f.t=Math.min(1,Math.max(0,(R-d)/(R*0.6)));
      f.v+=(f.t-f.v)*(f.t>f.v?0.22:0.09);
      if(Math.abs(f.t-f.v)<0.004)f.v=f.t;else busy=true;
      f.im.style.opacity=f.v.toFixed(3);
    }
    raf=busy?requestAnimationFrame(loop):0;
  };
  const kick=()=>{if(!raf)raf=requestAnimationFrame(loop)};
  wm.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    const b=wm.getBoundingClientRect();
    px=(e.clientX-b.left)*W/b.width;py=(e.clientY-b.top)*H/b.height;kick();
  });
  wm.addEventListener('pointerleave',()=>{px=py=-1e4;kick();});
})();
// stats: reveal, count-up numbers, start icon animations
(()=>{
  const s=document.querySelector('.stats');if(!s)return;
  const nums=[...s.querySelectorAll('strong')].map(e=>({e,t:e.textContent,n:parseFloat(e.textContent.replace(/,/g,'')),suf:e.textContent.replace(/[\d,.]/g,'')}));
  const run=()=>{s.classList.add('go');
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    const t0=performance.now();
    const f=t=>{const p=Math.min(1,(t-t0)/1500),k=1-Math.pow(1-p,3);
      nums.forEach(o=>{o.e.textContent=Math.round(o.n*k).toLocaleString('en-US')+o.suf});
      if(p<1)requestAnimationFrame(f);else nums.forEach(o=>o.e.textContent=o.t)};
    requestAnimationFrame(f)};
  new IntersectionObserver((en,ob)=>{if(en[0].isIntersecting){ob.disconnect();run()}},{threshold:.4}).observe(s);
})();
