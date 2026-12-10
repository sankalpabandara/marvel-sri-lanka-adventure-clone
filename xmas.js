(function(){
  var root=document.documentElement;root.classList.add('xmas');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Santa hat on the right-hand L of the logo */
  var wm=document.querySelector('.hero .wordmark');
  if(wm){
    var d=document.createElement('div');d.className='xmas-hat';d.setAttribute('aria-hidden','true');
    d.innerHTML='<svg viewBox="0 0 200 170"><path d="M14 132C20 60 66 16 124 20c34 3 56 28 62 62-26-18-52-14-70 8-14 18-44 36-102 42z" fill="#d62a2f"/><path d="M14 132C20 60 66 16 124 20c-30 16-54 44-60 80-8 14-24 24-50 32z" fill="#f04a4a" opacity=".55"/><path d="M186 82c-26-18-52-14-70 8" fill="none" stroke="#9c1a22" stroke-width="3" opacity=".5"/><rect x="2" y="112" width="176" height="36" rx="18" fill="#fff"/><rect x="2" y="136" width="176" height="12" rx="6" fill="#dfe8f2" opacity=".7"/><circle cx="188" cy="82" r="19" fill="#fff"/><circle cx="182" cy="76" r="9" fill="#fff" opacity=".9"/><circle cx="192" cy="90" r="10" fill="#dfe8f2" opacity=".6"/></svg>';
    wm.appendChild(d);
  }
  /* twinkling lights under the header */
  var hd=document.querySelector('header');
  if(hd){
    var l=document.createElement('div');l.className='xmas-lights';l.setAttribute('aria-hidden','true');
    var cols=['#ff4d4d','#ffd34d','#4dd2ff','#6bff8a'];
    var n=Math.ceil(innerWidth/44)+1;
    for(var i=0;i<n;i++){var b=document.createElement('i');b.style.left=(i*44+7)+'px';b.style.background=cols[i%4];b.style.boxShadow='0 0 8px 2px '+cols[i%4];b.style.animationDelay=(i%5)*.3+'s';l.appendChild(b);}
    l.style.background='none';
    if(getComputedStyle(hd).position==='static')hd.style.position='relative';
    hd.appendChild(l);
  }
  /* snowfall */
  if(reduce)return;
  var c=document.createElement('canvas');c.className='xmas-snow';c.setAttribute('aria-hidden','true');document.body.appendChild(c);
  var x=c.getContext('2d'),W=0,H=0,dpr=Math.min(devicePixelRatio||1,2),fl=[];
  function size(){W=innerWidth;H=innerHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);}
  size();addEventListener('resize',size);
  var N=W<700?40:80;
  for(var k=0;k<N;k++)fl.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2.4+.8,s:Math.random()*.8+.4,p:Math.random()*6.28,a:Math.random()*.5+.4});
  var run=true;
  document.addEventListener('visibilitychange',function(){run=!document.hidden;if(run)loop();});
  function loop(){
    if(!run)return;
    x.clearRect(0,0,W,H);x.fillStyle='#fff';
    for(var i=0;i<fl.length;i++){var f=fl[i];f.y+=f.s;f.p+=.012;f.x+=Math.sin(f.p)*.4;
      if(f.y>H+5){f.y=-5;f.x=Math.random()*W;}
      x.globalAlpha=f.a;x.beginPath();x.arc(f.x,f.y,f.r,0,6.283);x.fill();}
    requestAnimationFrame(loop);
  }
  loop();
})();
