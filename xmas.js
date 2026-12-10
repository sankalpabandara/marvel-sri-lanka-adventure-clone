(function(){
  var root=document.documentElement;root.classList.add('xmas');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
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
