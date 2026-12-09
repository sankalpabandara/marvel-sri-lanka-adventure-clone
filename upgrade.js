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
