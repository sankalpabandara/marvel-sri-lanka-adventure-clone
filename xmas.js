(function(){
/* injected by the head loader as a dynamic script, so it can run before the body is parsed: wait for the DOM */
function init(){
  var root=document.documentElement;root.classList.add('xmas');
  var V='?v=10'; /* keep in step with the preload links in index.html and the mask URLs in xmas.css */
  var rm=matchMedia('(prefers-reduced-motion: reduce)'),reduce=rm.matches;
  var hero=document.querySelector('.hero');

  /* ---- Christmas logo: letters + detachable cap + the part of the L that sits in front of the fur ---- */
  var wm=document.querySelector('.hero .wordmark');
  if(wm&&!wm.querySelector('.wm-x')){
    var CW=1620,CH=810,OX=45,OY=30;
    // cap outline measured on the 1672x941 source (2x zoom grid, origin 1072,0)
    var P=[[190,596],[140,560],[148,495],[195,420],[255,385],[300,365],[395,280],[515,160],[620,95],[725,68],[810,100],[895,195],[975,295],[1055,395],[1105,515],[1115,640],[1165,700],[1190,780],[1175,870],[1120,930],[1040,955],[955,950],[885,890],[862,845],[845,885],[790,895],[690,880],[600,835],[525,755],[430,665],[385,632]]
      .map(function(p){return[(1072+p[0]/2-OX)/CW,(p[1]/2-OY)/CH];});
    wm.setAttribute('aria-label','The Marvel Sri Lanka — Adventures & Expeditions');
    var img=function(c,f){return '<img class="'+c+'" src="assets/'+f+V+'" alt="" aria-hidden="true" decoding="async">';};
    var box=document.createElement('div');box.className='wm-x';box.setAttribute('aria-hidden','true');
    box.innerHTML=img('wm-base','wordmark-xmas-base.webp')+
      '<div class="wm-shine"><i></i></div>'+
      img('wm-cap','wordmark-xmas-cap.webp')+
      img('wm-front','wordmark-xmas-front.webp')+
      '<div class="wm-shine wm-shine-front"><i></i></div>';
    wm.appendChild(box);
    var cap=box.querySelector('.wm-cap'),glows=box.querySelectorAll('.wm-shine>i');
    var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
    if(!fine)box.classList.add('auto');

    function inCap(x,y){var r=false;for(var i=0,j=P.length-1;i<P.length;j=i++){var xi=P[i][0],yi=P[i][1],xj=P[j][0],yj=P[j][1];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))r=!r;}return r;}

    /* Cap lift-and-drop: 500ms in total, transform-only (compositor), offsets in % of the logo so it
       needs no layout reads and stays correct if the logo resizes mid-animation. One run at a time. */
    var DUR=500,anim=null,was=false;
    // x/y in fractions of the logo width (the box is 2:1, so y is doubled to get % of its height)
    var k=function(x,y,r,s){return 'translate('+(x*100).toFixed(2)+'%,'+(y*200).toFixed(2)+'%) rotate('+r+'deg) scale('+s+')';};
    var FRAMES=[
      {transform:k(0,0,0,1),offset:0,easing:'cubic-bezier(.25,.9,.35,1)'},       // quick lift
      {transform:k(.017,-.056,10,1.025),offset:.36,easing:'ease-in-out'},
      {transform:k(.019,-.06,11,1.025),offset:.46,easing:'cubic-bezier(.55,0,.8,.4)'},  // brief hang, then fall
      {transform:k(0,.003,-1.2,.995),offset:.84,easing:'cubic-bezier(.3,.6,.4,1)'},    // soft landing
      {transform:k(0,0,0,1),offset:1}
    ];
    function pop(){
      if(reduce||!cap.animate||(anim&&anim.playState==='running'))return;
      anim=cap.animate(FRAMES,{duration:DUR,fill:'none'});
      var done=function(){anim=null;};
      anim.onfinish=done;anim.oncancel=done;
    }
    rm.addEventListener&&rm.addEventListener('change',function(e){reduce=e.matches;if(reduce&&anim)anim.cancel();});

    var lit=false,raf=0,ev=null;
    function aim(){raf=0;if(!ev)return;var r=box.getBoundingClientRect();if(!r.width)return;
      var x=(ev.clientX-r.left)/r.width,y=(ev.clientY-r.top)/r.height;
      // the glow element is 52% x 104% of the logo, centred on the pointer
      var t='translate('+((x-.26)/.52*100).toFixed(2)+'%,'+((y-.52)/1.04*100).toFixed(2)+'%)';
      for(var i=0;i<glows.length;i++)glows[i].style.transform=t;
      var now=inCap(x,y);if(now&&!was)pop();was=now;
    }
    box.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;ev=e;if(!raf)raf=requestAnimationFrame(aim);});
    box.addEventListener('pointerenter',function(e){if(fine&&e.pointerType==='mouse'){ev=e;aim();box.classList.add('lit');}});
    box.addEventListener('pointerleave',function(){box.classList.remove('lit');was=false;});
    box.addEventListener('pointerdown',function(e){var r=box.getBoundingClientRect();if(inCap((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height))pop();});
  }

  /* season's greeting in the footer */
  var fb=document.querySelector('.footer-base>span');
  if(fb&&!fb.querySelector('.xmas-greet')){var gr=document.createElement('span');gr.className='xmas-greet';gr.textContent='❄ Season’s greetings from all of us at The Marvel. See you on the next adventure.';fb.appendChild(gr);}

  /* ---- snowfall over the whole page ----
     One fixed full-viewport canvas (z-index 40: over content, under the sticky header at 1100; pointer-events:none).
     Three depth layers (far/mid/near) with their own size, speed and opacity; each flake has its own sway.
     Time-based motion at the display's frame rate (60fps where possible), soft pre-rendered sprites,
     density from screen area, trimmed automatically on slow devices, thinner over reading-heavy blocks.
     Pauses in hidden tabs; off with prefers-reduced-motion; only one instance ever runs. */
  if(reduce||document.querySelector('.xmas-snow'))return;
  var c=document.createElement('canvas');c.className='xmas-snow';c.setAttribute('aria-hidden','true');
  var x=c.getContext('2d',{alpha:true});if(!x)return;
  document.body.appendChild(c);
  // soft round flake sprite, drawn once
  var SP=document.createElement('canvas');SP.width=SP.height=32;
  (function(){var g=SP.getContext('2d'),rg=g.createRadialGradient(16,16,0,16,16,16);rg.addColorStop(0,'rgba(255,255,255,1)');rg.addColorStop(.45,'rgba(255,255,255,.85)');rg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=rg;g.fillRect(0,0,32,32);})();
  // depth layers: radius (layout px), fall speed (px/s), opacity, share of the flakes, sway amplitude (px)
  var LAYERS=[
    {r:[.7,1.3],v:[38,62],a:[.25,.45],share:.45,sw:[6,14]},   // far
    {r:[1.3,2.2],v:[70,105],a:[.45,.7],share:.35,sw:[10,22]},  // mid
    {r:[2.2,3.4],v:[115,165],a:[.6,.9],share:.20,sw:[14,30]}   // near
  ];
  var rnd=function(m){return m[0]+Math.random()*(m[1]-m[0]);};
  var W=0,H=0,dpr=1,fl=[],target=0,quality=1,run=false,last=0,zones=[],zt=0;
  function spawn(f,top){var L=LAYERS[f.l];f.r=rnd(L.r);f.v=rnd(L.v);f.a=rnd(L.a);f.sw=rnd(L.sw);f.fq=.35+Math.random()*.6;f.ph=Math.random()*6.283;
    f.bx=Math.random()*W;f.y=top?-f.r*2-Math.random()*H*.15:Math.random()*H;return f;}
  function make(i){var u=Math.random(),l=u<LAYERS[0].share?0:u<LAYERS[0].share+LAYERS[1].share?1:2;return spawn({l:l},false);}
  function density(){ // flakes per screen: ~1 per 14k screen px² (40..180; phones up to 80)
    var z=window.pageZoom||1,n=Math.round(W*H*z*z/14000*quality);return Math.max(40,Math.min(W<700?80:180,n));}
  function size(){
    var z=window.pageZoom||1,nw=c.clientWidth||innerWidth,nh=c.clientHeight||innerHeight;
    dpr=Math.min((devicePixelRatio||1)*z,2.5);
    if(W&&H){for(var i=0;i<fl.length;i++){fl[i].bx*=nw/W;fl[i].y*=nh/H;}} // keep flakes in place on resize
    W=nw;H=nh;c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);x.setTransform(dpr,0,0,dpr,0,0);
    target=density();while(fl.length<target)fl.push(make());if(fl.length>target)fl.length=target;
    measure();
  }
  // reading-heavy blocks: snow is drawn fainter over them (and the near layer is skipped there)
  var ZSEL='.review-window,.map-filter,.steps,.why,.products,.ref-footer,#community,.section-title,.cinema-header';
  function measure(){zones=[];var z=window.pageZoom||1,els=document.querySelectorAll(ZSEL);
    for(var i=0;i<els.length;i++){var r=els[i].getBoundingClientRect();if(r.width&&r.bottom>-50&&r.top<innerHeight+50)zones.push([r.left/z,r.top/z,r.right/z,r.bottom/z]);}}
  addEventListener('scroll',function(){zt=0;},{passive:true}); // re-measure on the next frame after a scroll
  function inZone(px,py){for(var i=0;i<zones.length;i++){var q=zones[i];if(px>q[0]&&px<q[2]&&py>q[1]&&py<q[3])return true;}return false;}
  var slow=0,fast=0,wind=0,wt=0;
  function loop(t){
    if(document.hidden||reduce){run=false;x.clearRect(0,0,W,H);return;}
    requestAnimationFrame(loop);
    var dt=last?Math.min((t-last)/1000,.05):0;last=t;
    // adaptive density: sustained slow frames trim the flake count, sustained fast frames restore it
    if(dt>.026){if(++slow>45){slow=0;fast=0;if(quality>.4){quality-=.15;target=density();fl.length=Math.min(fl.length,target);}}}
    else if(dt&&dt<.018){if(++fast>240){fast=0;if(quality<1){quality=Math.min(1,quality+.1);target=density();while(fl.length<target)fl.push(spawn(make(),true));}}}
    if((zt-=dt)<=0){zt=.5;measure();}
    wt+=dt;wind=Math.sin(wt*.13)*10+Math.sin(wt*.041)*6; // slow, gentle gusts (px/s)
    x.clearRect(0,0,W,H);
    for(var i=0;i<fl.length;i++){var f=fl[i];
      f.y+=f.v*dt;f.ph+=f.fq*dt;f.bx+=wind*dt*(.4+f.l*.3);
      var px=f.bx+Math.sin(f.ph)*f.sw;
      if(f.y-f.r>H){spawn(f,true);continue;}
      if(px<-10){f.bx+=W+20;}else if(px>W+10){f.bx-=W+20;}
      var al=f.a;if(zones.length&&inZone(px,f.y)){if(f.l===2)continue;al*=.35;}
      var d=f.r*2.6;x.globalAlpha=al;x.drawImage(SP,px-d/2,f.y-d/2,d,d);}
  }
  function start(){if(!run&&!document.hidden&&!reduce){run=true;last=0;requestAnimationFrame(loop);}}
  size();
  var rz=0;addEventListener('resize',function(){if(!rz)rz=requestAnimationFrame(function(){rz=0;size();});});
  document.addEventListener('visibilitychange',start);
  rm.addEventListener&&rm.addEventListener('change',function(e){if(!e.matches)start();else x.clearRect(0,0,W,H);});
  start();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
