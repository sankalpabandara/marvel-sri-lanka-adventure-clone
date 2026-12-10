(function(){
/* injected by the head loader as a dynamic script, so it can run before the body is parsed: wait for the DOM */
function init(){
  var root=document.documentElement;root.classList.add('xmas');
  var V='?v=9'; /* keep in step with the preload links in index.html and the mask URLs in xmas.css */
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

  /* ---- light snowfall over the whole page: fixed full-viewport canvas, under the sticky header (z 1100),
     never blocks clicks; pauses in hidden tabs; off with reduced motion ---- */
  if(reduce||document.querySelector('.xmas-snow'))return;
  var c=document.createElement('canvas');c.className='xmas-snow';c.setAttribute('aria-hidden','true');
  document.body.appendChild(c);
  var x=c.getContext('2d');if(!x)return;
  var W=0,H=0,fl=[],run=false;
  function size(){
    // the canvas is sized in layout px (page zoom applies on top), so match the backing store to screen pixels
    var z=window.pageZoom||1,dpr=Math.min((devicePixelRatio||1)*z,3);W=c.clientWidth||innerWidth;H=c.clientHeight||innerHeight;
    c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);x.setTransform(dpr,0,0,dpr,0,0);
    var n=W<700?22:38;while(fl.length<n)fl.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2.2+.8,s:Math.random()*.7+.35,p:Math.random()*6.28,a:Math.random()*.45+.35});fl.length=n;
  }
  size();addEventListener('resize',size);
  var last=0;
  function loop(t){
    if(document.hidden||reduce){run=false;x.clearRect(0,0,W,H);return;}
    requestAnimationFrame(loop);
    if(t-last<33)return;last=t; // ~30fps is plenty for slow flakes
    x.clearRect(0,0,W,H);x.fillStyle='#fff';
    for(var i=0;i<fl.length;i++){var f=fl[i];f.y+=f.s;f.p+=.012;f.x+=Math.sin(f.p)*.35;
      if(f.y>H+5){f.y=-5;f.x=Math.random()*W;}
      x.globalAlpha=f.a;x.beginPath();x.arc(f.x,f.y,f.r,0,6.283);x.fill();}
  }
  function start(){if(!run&&!document.hidden&&!reduce){run=true;requestAnimationFrame(loop);}}
  document.addEventListener('visibilitychange',start);
  rm.addEventListener&&rm.addEventListener('change',function(e){if(!e.matches)start();});
  start();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
