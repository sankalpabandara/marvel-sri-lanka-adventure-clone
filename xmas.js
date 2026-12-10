(function(){
  var root=document.documentElement;root.classList.add('xmas');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Christmas logo: shine + detachable cap ---- */
  var wm=document.querySelector('.hero .wordmark');
  if(wm){
    var SRC='assets/wordmark-xmas.webp',CW=1620,CH=810,OX=45,OY=30;
    // cap outline measured on the 1672x941 source (2x zoom grid, origin 1072,0)
    var P=[[190,596],[140,560],[148,495],[195,420],[255,385],[300,365],[395,280],[515,160],[620,95],[725,68],[810,100],[895,195],[975,295],[1055,395],[1105,515],[1115,640],[1165,700],[1190,780],[1175,870],[1120,930],[1040,955],[955,950],[885,890],[862,845],[845,885],[790,895],[690,880],[600,835],[525,755],[430,665],[385,632]]
      .map(function(p){return[(1072+p[0]/2-OX)/CW,(p[1]/2-OY)/CH];});
    var poly=P.map(function(p,i){return(i?'L':'M')+p[0].toFixed(4)+' '+p[1].toFixed(4);}).join(' ')+'Z';
    var NS='http://www.w3.org/2000/svg';
    wm.setAttribute('aria-label','The Marvel Sri Lanka — Adventures & Expeditions');
    var box=document.createElement('div');box.className='wm-x';
    box.innerHTML='<svg class="wm-defs" aria-hidden="true" width="0" height="0"><defs>'+
      '<clipPath id="xmBase" clipPathUnits="objectBoundingBox"><path clip-rule="evenodd" d="M0 0H1V1H0Z '+poly+'"/></clipPath>'+
      '<clipPath id="xmCap" clipPathUnits="objectBoundingBox"><path d="'+poly+'"/></clipPath></defs></svg>'+
      '<div class="wm-fill"></div>'+
      '<img class="wm-base" src="'+SRC+'" alt="" aria-hidden="true">'+
      '<div class="wm-shine" aria-hidden="true"></div>'+
      '<img class="wm-cap" src="'+SRC+'" alt="" aria-hidden="true">';
    wm.appendChild(box);
    var cap=box.querySelector('.wm-cap');
    var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
    if(!fine)box.classList.add('auto');

    function inCap(x,y){var r=false;for(var i=0,j=P.length-1;i<P.length;j=i++){var xi=P[i][0],yi=P[i][1],xj=P[j][0],yj=P[j][1];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))r=!r;}return r;}
    var busy=false,was=false;
    function pop(){
      if(busy||reduce)return;busy=true;
      var w=box.offsetWidth;
      var k=function(x,y,r,s){return{transform:'translate('+(x*w).toFixed(1)+'px,'+(y*w).toFixed(1)+'px) rotate('+r+'deg) scale('+(s||1)+')'};};
      var a=cap.animate([
        Object.assign(k(0,0,0),{offset:0,easing:'cubic-bezier(.2,.9,.3,1.4)'}),
        Object.assign(k(.012,-.045,9,1.03),{offset:.22,easing:'ease-in-out'}),
        Object.assign(k(.02,-.06,13,1.04),{offset:.5,easing:'ease-in-out'}),
        Object.assign(k(.01,-.035,5,1.02),{offset:.76,easing:'ease-in'}),
        Object.assign(k(0,-.004,-1.5,1),{offset:.92,easing:'ease-out'}),
        Object.assign(k(0,0,0),{offset:1})
      ],{duration:1500,fill:'none'});
      a.onfinish=a.oncancel=function(){busy=false;};
    }
    function pos(e){var r=box.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];}
    box.addEventListener('pointermove',function(e){
      var p=pos(e);
      box.style.setProperty('--sx',(p[0]*100).toFixed(1)+'%');box.style.setProperty('--sy',(p[1]*100).toFixed(1)+'%');
      var now=inCap(p[0],p[1]);if(now&&!was)pop();was=now;
    });
    box.addEventListener('pointerenter',function(){if(fine)box.classList.add('lit');});
    box.addEventListener('pointerleave',function(){box.classList.remove('lit');was=false;});
    box.addEventListener('pointerdown',function(e){var p=pos(e);if(inCap(p[0],p[1]))pop();});
  }

  /* ---- snowfall ---- */
  if(reduce)return;
  var c=document.createElement('canvas');c.className='xmas-snow';c.setAttribute('aria-hidden','true');document.body.appendChild(c);
  var x=c.getContext('2d'),W=0,H=0,dpr=Math.min(devicePixelRatio||1,2),fl=[];
  function size(){W=innerWidth;H=innerHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);}
  size();addEventListener('resize',size);
  var N=W<700?24:44;
  for(var k2=0;k2<N;k2++)fl.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2.4+.8,s:Math.random()*.8+.4,p:Math.random()*6.28,a:Math.random()*.5+.4});
  var run=true;
  document.addEventListener('visibilitychange',function(){run=!document.hidden;if(run)requestAnimationFrame(loop);});
  var last=0;
  function loop(t){
    if(!run)return;
    if(t-last<33){requestAnimationFrame(loop);return;}last=t;
    x.clearRect(0,0,W,H);x.fillStyle='#fff';
    for(var i=0;i<fl.length;i++){var f=fl[i];f.y+=f.s;f.p+=.012;f.x+=Math.sin(f.p)*.4;
      if(f.y>H+5){f.y=-5;f.x=Math.random()*W;}
      x.globalAlpha=f.a;x.beginPath();x.arc(f.x,f.y,f.r,0,6.283);x.fill();}
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
