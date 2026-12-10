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
  if(!wm||document.documentElement.classList.contains('xmas')||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  const W=1556,H=577,R=170;
  // figure bounds in artwork pixels: [x0,y0,x1,y1]
  const figs=[[125,40,365,350],[415,50,620,345],[676,0,1150,355],[1050,130,1460,376]].map(([x0,y0,x1,y1])=>{
    const im=document.createElement('img');im.className='wordmark-fig';im.src='assets/wordmark-fill.png?v=13';im.alt='';im.setAttribute('aria-hidden','true');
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
// header tools: cart proximity fill, sign-in pointer glow, currency pop
(()=>{
  const cart=document.querySelector('.cart-link'),si=document.querySelector('.nav-tools .signin'),cur=document.getElementById('currency');
  if(cur)cur.addEventListener('change',()=>{cur.classList.remove('pop');void cur.offsetWidth;cur.classList.add('pop');});
  if(si)si.addEventListener('pointermove',e=>{const b=si.getBoundingClientRect();si.style.setProperty('--mx',(e.clientX-b.left)/(window.pageZoom||1)+'px')});
  if(!cart||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  let v=0,t=0,raf=0;
  const loop=()=>{v+=(t-v)*(t>v?.25:.1);if(Math.abs(t-v)<.01)v=t;cart.style.setProperty('--f',v.toFixed(3));raf=v!==t?requestAnimationFrame(loop):0};
  addEventListener('pointermove',e=>{
    const b=cart.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2,d=Math.hypot(e.clientX-cx,e.clientY-cy);
    t=Math.max(0,Math.min(1,(110-d)/70));if(!raf)raf=requestAnimationFrame(loop);
  },{passive:true});
  cart.addEventListener('click',()=>{cart.classList.remove('bump');void cart.offsetWidth;cart.classList.add('bump')});
})();
// hero primary button: pointer-following glow
(()=>{const b=document.querySelector('.hero-actions .cta');if(!b)return;
b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();const z=(window.pageZoom||1);b.style.setProperty('--mx',(e.clientX-r.left)/z+'px');b.style.setProperty('--my',(e.clientY-r.top)/z+'px')})})();
// section headings: word-by-word rise, underline draw
(()=>{
  const hs=[...document.querySelectorAll('main h2,section h2')].filter(h=>!h.closest('header,footer,nav')&&h.textContent.trim());
  const io=new IntersectionObserver((en)=>en.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.6,rootMargin:'0px 0px -8% 0px'});
  hs.forEach(h=>{
    if([...h.childNodes].some(n=>n.nodeType===1))return; // plain-text headings only
    const txt=h.textContent.trim();h.setAttribute('aria-label',txt);
    h.textContent='';let i=0;
    txt.split(/\s+/).forEach((w,k,a)=>{
      const o=document.createElement('span');o.className='w';o.setAttribute('aria-hidden','true');
      const s=document.createElement('span');s.textContent=w;s.style.setProperty('--i',i++);o.appendChild(s);h.appendChild(o);
      if(k<a.length-1)h.appendChild(document.createTextNode(' '));
    });
    h.classList.add('hx');io.observe(h);
  });
})();
// cards: tilt + cursor glow
(()=>{
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const sel='.steps li,.why li,.product,.review,#grid .tile,#grid .panel,.upg .cert,.partner-card';
  const init=el=>{
    if(el.dataset.fx)return;el.dataset.fx='1';el.classList.add('fx-card');
    if(getComputedStyle(el).position==='static')el.style.position='relative';
    const g=document.createElement('span');g.className='fx-glow';g.setAttribute('aria-hidden','true');el.appendChild(g);
    let raf=0,ev=null;
    const apply=()=>{raf=0;const b=el.getBoundingClientRect(),x=(ev.clientX-b.left)/b.width,y=(ev.clientY-b.top)/b.height;
      el.style.setProperty('--mx',(x*100)+'%');el.style.setProperty('--my',(y*100)+'%');
      el.style.transform=`perspective(900px) rotateX(${((.5-y)*7).toFixed(2)}deg) rotateY(${((x-.5)*9).toFixed(2)}deg) translateY(-4px)`};
    el.addEventListener('pointerenter',()=>el.classList.add('tilting'));
    el.addEventListener('pointermove',e=>{ev=e;if(!raf)raf=requestAnimationFrame(apply)});
    el.addEventListener('pointerleave',()=>{el.classList.remove('tilting');el.style.transform=''});
  };
  let queued=0;const scan=()=>{queued=0;document.querySelectorAll(sel).forEach(init)};
  scan();new MutationObserver(()=>{if(!queued)queued=requestAnimationFrame(scan)}).observe(document.body,{childList:true,subtree:true});
})();
// giveaway alert: periodically takes over the collection bar
(()=>{
  const head=document.querySelector('.feature-head');if(!head)return;
  if(sessionStorage.getItem('gaDismissed'))return;
  const tr=head.querySelector('.transport');
  const ga=document.createElement('div');ga.className='giveaway';ga.setAttribute('role','status');
  ga.innerHTML='<span class="ga-ico" aria-hidden="true">🎁</span><span class="ga-text">Sign up to <b>win our giveaway</b></span><a class="ga-btn" href="#community">Sign up</a><button type="button" class="ga-x" aria-label="Dismiss giveaway alert">×</button>';
  head.appendChild(ga);
  const fit=()=>{if(tr)ga.style.setProperty('--ga-right',((head.getBoundingClientRect().right-tr.getBoundingClientRect().left)/(window.pageZoom||1)+6)+'px')};
  fit();addEventListener('resize',fit);
  let hover=false,t1,t2,gone=false;
  ga.addEventListener('pointerenter',()=>hover=true);ga.addEventListener('pointerleave',()=>hover=false);
  const show=()=>{if(gone)return;fit();ga.classList.add('show');t2=setTimeout(hide,7000)};
  const hide=()=>{if(hover){t2=setTimeout(hide,2000);return}ga.classList.remove('show');t1=setTimeout(show,12000)};
  ga.querySelector('.ga-x').addEventListener('click',()=>{gone=true;clearTimeout(t1);clearTimeout(t2);ga.classList.remove('show');sessionStorage.setItem('gaDismissed','1')});
  t1=setTimeout(show,5000);
})();
// footer: staggered reveal when it scrolls into view
(()=>{const f=document.querySelector('.ref-footer');if(!f)return;
  f.classList.add('ft-ready');
  new IntersectionObserver((en,ob)=>{if(en[0].isIntersecting){f.classList.add('ft-in');ob.disconnect()}},{threshold:.15}).observe(f);
})();
// mobile dock: sliding active pill and tap bounce
(()=>{
  const dock=document.querySelector('.mobile-dock');if(!dock)return;
  if(dock.querySelectorAll('a').length!==5||!dock.querySelector('[data-dock="about"]')){
    const ic=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
    const it=[["https://new.themarvelsrilanka.com/events","","<rect x=\"3.5\" y=\"5\" width=\"17\" height=\"15.5\" rx=\"2.5\"/><path d=\"M3.5 10h17M8 3v4M16 3v4\"/><path d=\"M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01\"/>","Events"],["#experiences","","<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M15.8 8.2l-2 5.6-5.6 2 2-5.6z\"/>","Daily"],["https://new.themarvelsrilanka.com/tours","","<path d=\"M9 4L3.5 6v14L9 18l6 2 5.5-2V4L15 6z\"/><path d=\"M9 4v14M15 6v14\"/>","Tours"],["#gear","","<path d=\"M5 8h14l-1 12H6z\"/><path d=\"M9 8V6.5a3 3 0 016 0V8\"/>","Shop"],["https://new.themarvelsrilanka.com/about","about","<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v5.5\"/><path d=\"M12 7.6h.01\"/>","About"]];
    dock.innerHTML=it.map(([h,d,p,l])=>'<a href="'+h+'"'+(d?' data-dock="'+d+'"':'')+'>'+ic(p)+l+'</a>').join('');
  }
  dock.style.setProperty('--dock-n',dock.querySelectorAll('a').length);
  const links=[...dock.querySelectorAll('a')];
  const pill=document.createElement('span');pill.className='dock-pill';pill.setAttribute('aria-hidden','true');dock.prepend(pill);
  const targets=links.map(a=>{const h=a.getAttribute('href')||'';return h.length>1&&h[0]==='#'?document.querySelector(h):null});
  const homeIdx=links.findIndex(a=>a.dataset.dock==='home');
  const vis=new Map();
  const setActive=i=>{links.forEach((a,k)=>a.classList.toggle('on',k===i));dock.classList.toggle('has-active',i>=0);if(i>=0)dock.style.setProperty('--dock-i',i)};
  const pick=()=>{
    if(scrollY<300){setActive(homeIdx);return}
    let best=-1,ratio=0;targets.forEach((t,i)=>{const v=t&&vis.get(t)||0;if(v>ratio){ratio=v;best=i}});
    setActive(best);
  };
  const io=new IntersectionObserver(en=>{en.forEach(e=>vis.set(e.target,e.isIntersecting?e.intersectionRatio:0));pick()},{threshold:[0,.15,.3,.5,.75]});
  targets.forEach(t=>t&&io.observe(t));
  addEventListener('scroll',pick,{passive:true});pick();
  links.forEach(a=>a.addEventListener('click',e=>{a.classList.remove('tap');void a.offsetWidth;a.classList.add('tap');
    if(a.dataset.dock==='home'){e.preventDefault();scrollTo({top:0,behavior:'smooth'})}}));
})();
// touch / mobile hero: parallax film, boot class, self-lighting wordmark figures
(()=>{
  const hero=document.querySelector('.hero');if(!hero)return;
  const mobile=matchMedia('(max-width:650px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(mobile.matches&&!reduce){
    hero.classList.add('boot');setTimeout(()=>hero.classList.remove('boot'),2600);
    const film=hero.querySelector('.film');let raf=0;
    addEventListener('scroll',()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const y=Math.min(scrollY,700);film.style.setProperty('--py',(y*.22).toFixed(1)+'px')})},{passive:true});
  }
  const touch=matchMedia('(hover:none)').matches;
  const wm=hero.querySelector('.wordmark');if(!wm||!touch||reduce||document.documentElement.classList.contains('xmas'))return;
  const W=1556,H=577;
  const figs=[[125,40,365,350],[415,50,620,345],[676,0,1150,355],[1050,130,1460,376]].map(([x0,y0,x1,y1])=>{
    const im=document.createElement('img');im.className='wordmark-fig tch';im.src='assets/wordmark-fill.png?v=13';im.alt='';im.setAttribute('aria-hidden','true');
    im.style.clipPath=`inset(${100*y0/H}% ${100*(W-x1)/W}% ${100*(H-y1)/H}% ${100*x0/W}%)`;
    wm.appendChild(im);return {im,x0,y0,x1,y1};
  });
  const pulse=(f,ms)=>{f.im.style.opacity=1;clearTimeout(f.t);f.t=setTimeout(()=>f.im.style.opacity=0,ms)};
  let k=0;const cycle=()=>{if(!document.hidden)pulse(figs[k++%figs.length],1500);};
  setTimeout(()=>{cycle();setInterval(cycle,1100)},1400);
  const touchAt=e=>{const t=e.touches?e.touches[0]:e,b=wm.getBoundingClientRect();
    const px=(t.clientX-b.left)*W/b.width,py=(t.clientY-b.top)*H/b.height;
    figs.forEach(f=>{const dx=Math.max(f.x0-px,0,px-f.x1),dy=Math.max(f.y0-py,0,py-f.y1);if(Math.hypot(dx,dy)<120)pulse(f,1800)})};
  wm.addEventListener('touchstart',touchAt,{passive:true});wm.addEventListener('touchmove',touchAt,{passive:true});
})();
// mobile footer: per-block reveal
(()=>{
  const f=document.querySelector('.ref-footer');if(!f||!matchMedia('(max-width:650px)').matches)return;
  f.classList.add('ft-m');
  f.querySelectorAll('.footer-cols>section').forEach(sec=>{
    [...sec.querySelectorAll(':scope>a:not(.brand),:scope>p')].forEach((e,i)=>e.style.setProperty('--k',i));
    [...sec.querySelectorAll('.social a')].forEach((e,i)=>e.style.setProperty('--k',i));
  });
  const io=new IntersectionObserver((en)=>en.forEach(e=>{if(e.isIntersecting){e.target.classList.add('ft-in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  f.querySelectorAll('.footer-cols>section,.footer-base').forEach(e=>io.observe(e));
})();
// mobile dock: About opens a sheet with the About links
(()=>{
  const dock=document.querySelector('.mobile-dock');if(!dock)return;
  const about=dock.querySelector('[data-dock="about"]');const src=document.querySelectorAll('.nav-dropdown>div a');
  if(!about||!src.length)return;
  const sheet=document.createElement('div');sheet.className='dock-sheet';sheet.setAttribute('role','menu');
  sheet.innerHTML='<h4>About The Marvel</h4>'+[...src].map((a,i)=>'<a role="menuitem" style="--k:'+i+'" href="'+a.getAttribute('href')+'">'+a.textContent+'</a>').join('');
  document.body.appendChild(sheet);
  const close=()=>{if(!sheet.classList.contains('open'))return;sheet.classList.remove('open');about.classList.remove('on');about.setAttribute('aria-expanded','false');if(prev!=null)dock.style.setProperty('--dock-i',prev);if(!hadActive)dock.classList.remove('has-active')};
  let prev=null,hadActive=false;
  about.setAttribute('aria-haspopup','true');about.setAttribute('aria-expanded','false');
  about.addEventListener('click',e=>{e.preventDefault();
    if(sheet.classList.contains('open')){close();return}
    prev=dock.style.getPropertyValue('--dock-i')||null;hadActive=dock.classList.contains('has-active');
    const i=[...dock.querySelectorAll('a')].indexOf(about);dock.style.setProperty('--dock-i',i);dock.classList.add('has-active');about.classList.add('on');
    sheet.classList.add('open');about.setAttribute('aria-expanded','true')});
  document.addEventListener('click',e=>{if(sheet.classList.contains('open')&&!sheet.contains(e.target)&&!about.contains(e.target))close()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  sheet.addEventListener('click',e=>{if(e.target.closest('a'))close()});
})();
// mobile header: tap feedback for cart and sign-in
(()=>{
  if(!matchMedia('(max-width:650px)').matches)return;
  const cart=document.querySelector('.cart-link'),si=document.querySelector('.nav-tools .signin');
  const flash=(el,cls,ms)=>{el.classList.add(cls);setTimeout(()=>el.classList.remove(cls),ms)};
  if(cart)cart.addEventListener('touchstart',()=>flash(cart,'tapfill',900),{passive:true});
  if(si)si.addEventListener('touchstart',e=>{const b=si.getBoundingClientRect(),t=e.touches[0];si.style.setProperty('--mx',(t.clientX-b.left)+'px');flash(si,'ripple',700)},{passive:true});
})();
// mobile cards: one-shot reveal (IntersectionObserver, unobserves after use)
(()=>{
  if(!matchMedia('(max-width:650px)').matches||matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver' in window))return;
  const sel='.steps li,.why li,.product,#grid .tile,.orgs>*,.trip-features span';
  const io=new IntersectionObserver((en)=>{en.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;io.unobserve(el);
    requestAnimationFrame(()=>{el.classList.add('mc-in');setTimeout(()=>el.classList.add('mc-done'),900)})})},{threshold:.15,rootMargin:'0px 0px -5% 0px'});
  const seen=new WeakSet();
  const scan=()=>{document.querySelectorAll(sel).forEach(el=>{if(seen.has(el)||el.classList.contains('rv'))return;seen.add(el);
    // never hide anything already on screen at load (protects LCP / avoids flash)
    const r=el.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)return;
    const sib=[...el.parentElement.children].indexOf(el);el.style.setProperty('--mi',Math.min(sib,5));
    el.classList.add('mc');io.observe(el)})};
  const start=()=>{scan();new MutationObserver(()=>scan()).observe(document.getElementById('grid')||document.body,{childList:true})};
  const idle=()=>('requestIdleCallback' in window)?requestIdleCallback(start,{timeout:4000}):setTimeout(start,2500);
  if(document.readyState==='complete')idle();else addEventListener('load',()=>setTimeout(idle,800),{once:true});
})();
// light / dark theme toggle (dark default, choice remembered)
(()=>{
  const root=document.documentElement,btn=document.querySelector('.theme-toggle');if(!btn)return;
  const meta=document.querySelector('meta[name="theme-color"]');
  const apply=t=>{if(t==='light')root.setAttribute('data-theme','light');else root.removeAttribute('data-theme');
    btn.setAttribute('aria-pressed',t==='light');btn.setAttribute('aria-label',t==='light'?'Switch to dark theme':'Switch to light theme');
    if(meta)meta.setAttribute('content',t==='light'?'#f3f6fa':'#080c16')};
  apply(root.getAttribute('data-theme')==='light'?'light':'dark');
  btn.addEventListener('click',()=>{const next=root.getAttribute('data-theme')==='light'?'dark':'light';
    try{localStorage.setItem('theme',next)}catch(e){}
    const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
    if(document.startViewTransition&&!calm){
      const r=btn.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,end=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
      root.classList.add('vt');btn.classList.add('spin');
      const vt=document.startViewTransition(()=>apply(next));
      vt.ready.then(()=>root.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+end+'px at '+x+'px '+y+'px)']},{duration:750,easing:'cubic-bezier(.3,.7,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});
      vt.finished.finally(()=>{root.classList.remove('vt');btn.classList.remove('spin')});
    }else{root.classList.add('theme-anim');apply(next);setTimeout(()=>root.classList.remove('theme-anim'),500)}});
})();
// Netflix-style side arrows for the adventure rail
(()=>{
  const grid=document.getElementById('grid'),prev=document.getElementById('adventure-prev'),next=document.getElementById('adventure-next');
  if(!grid||!prev||!next)return;
  const wrap=document.createElement('div');wrap.className='rail-wrap';grid.parentNode.insertBefore(wrap,grid);wrap.append(grid,prev,next);
  const chev=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
  prev.className='rail-arrow prev';next.className='rail-arrow next';prev.innerHTML=chev('M15 4l-8 8 8 8');next.innerHTML=chev('M9 4l8 8-8 8');
  const page=dir=>()=>grid.scrollBy({left:dir*Math.max(grid.clientWidth*.85,200),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  prev.onclick=page(-1);next.onclick=page(1);
  const sync=()=>{const max=grid.scrollWidth-grid.clientWidth-2;const p=grid.scrollLeft>2,n=grid.scrollLeft<max;
    prev.disabled=!p;next.disabled=!n;wrap.classList.toggle('can-prev',p);wrap.classList.toggle('can-next',n)};
  grid.addEventListener('scroll',sync,{passive:true});new ResizeObserver(sync).observe(grid);new MutationObserver(()=>requestAnimationFrame(sync)).observe(grid,{childList:true});sync();
})();
// Partners / Certified institutions: Netflix-style auto-sliding loop with side arrows + pause option
addEventListener('DOMContentLoaded',()=>{
  const STEP_MS=3600,calm=matchMedia('(prefers-reduced-motion:reduce)');
  document.querySelectorAll('.orgs').forEach(row=>{
    const belt=row.querySelector('.org-belt');const groups=belt&&belt.querySelectorAll('.org-group');
    if(!belt||!groups||groups.length<2)return;
    row.classList.add('nf');
    const wrap=document.createElement('div');wrap.className='rail-wrap nf-wrap';row.parentNode.insertBefore(wrap,row);wrap.appendChild(row);
    const chev=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
    const mk=(cls,label,d)=>{const b=document.createElement('button');b.type='button';b.className='rail-arrow '+cls;b.setAttribute('aria-label',label);b.innerHTML=chev(d);return b};
    const prev=mk('prev','Previous','M15 4l-8 8 8 8'),next=mk('next','Next','M9 4l8 8-8 8');
    const bar=document.createElement('div');bar.className='nf-progress';bar.setAttribute('aria-hidden','true');bar.innerHTML='<i></i>';
    wrap.append(prev,next,bar);wrap.style.setProperty('--nf-ms',STEP_MS+'ms');
    const first=()=>groups[0],card=()=>row.querySelector('.org'),
      stepW=()=>{const c=card();return c.offsetWidth+parseFloat(getComputedStyle(c).marginRight||0)},
      loopW=()=>first().scrollWidth;
    const jump=v=>{row.style.scrollBehavior='auto';row.scrollLeft=v;row.style.scrollBehavior=''};
    const go=dir=>{if(dir<0&&row.scrollLeft<=2)jump(loopW());requestAnimationFrame(()=>row.scrollBy({left:dir*stepW(),behavior:calm.matches?'auto':'smooth'}))};
    row.addEventListener('scroll',()=>{if(row.scrollLeft>=loopW()-1)jump(row.scrollLeft-loopW())},{passive:true});
    prev.onclick=()=>{go(-1);restart()};next.onclick=()=>{go(1);restart()};
    let t=null,hover=false,vis=true;
    const paused=()=>row.classList.contains('strip-paused')||calm.matches;
    const active=()=>!paused()&&!hover&&vis&&!document.hidden&&!row.classList.contains('strip-keyboard');
    const sync=()=>wrap.classList.toggle('playing',active());
    const tick=()=>{if(active())go(1)};
    const restart=()=>{clearInterval(t);t=setInterval(tick,STEP_MS);sync()};
    wrap.addEventListener('mouseenter',()=>{hover=true;sync()});wrap.addEventListener('mouseleave',()=>{hover=false;restart()});
    wrap.addEventListener('touchstart',()=>{hover=true;sync()},{passive:true});wrap.addEventListener('touchend',()=>{setTimeout(()=>{hover=false;restart()},2500)},{passive:true});
    new IntersectionObserver(e=>{vis=e[0].isIntersecting;sync()}).observe(wrap);
    document.addEventListener('visibilitychange',sync);
    new MutationObserver(sync).observe(row,{attributes:true,attributeFilter:['class']});
    restart();
  });
});
// Google reviews: side arrows wired to the existing prev/next (auto-slide lives in reference.js)
addEventListener('DOMContentLoaded',()=>{
  const win=document.querySelector('.review-window'),p=document.getElementById('review-prev'),n=document.getElementById('review-next');
  if(!win||!p||!n)return;
  const wrap=document.createElement('div');wrap.className='rail-wrap rv-wrap';win.parentNode.insertBefore(wrap,win);wrap.appendChild(win);
  const chev=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
  const mk=(cls,label,d,src)=>{const b=document.createElement('button');b.type='button';b.className='rail-arrow '+cls;b.setAttribute('aria-label',label);b.innerHTML=chev(d);b.onclick=()=>{src.click();b.blur()};return b};
  wrap.append(mk('prev','Previous reviews','M15 4l-8 8 8 8',p),mk('next','Next reviews','M9 4l8 8-8 8',n));
});
