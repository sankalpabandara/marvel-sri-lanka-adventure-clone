(() => {
  const currency = document.querySelector('#currency');
  const rates = {LKR:1, USD:.00323, EUR:.00296, GBP:.00255, AUD:.00497, SGD:.00434, AED:.01186, INR:.27097, CAD:.00462, QAR:.01176};
  try {
    const saved = localStorage.getItem('marvel-preview-currency');
    if (Object.hasOwn(rates,saved)) currency.value=saved;
  } catch {}
  function showPrices(){
    const code=currency.value;
    for(const price of document.querySelectorAll('[data-price]')){
      const amount=Number(price.dataset.price)*rates[code];
      price.textContent=code==='LKR'?'Rs '+amount.toLocaleString('en-US'):
        new Intl.NumberFormat('en-US',{style:'currency',currency:code}).format(amount);
    }
  }
  currency.addEventListener('change',()=>{
    showPrices();
    try{localStorage.setItem('marvel-preview-currency',currency.value);}catch{}
  });
  showPrices();

  const menus=[...document.querySelectorAll('.nav-dropdown')];
  function closeMenus(except){for(const menu of menus)if(menu!==except)menu.open=false;}
  for(const menu of menus){
    menu.addEventListener('toggle',()=>{if(menu.open)closeMenus(menu);});
    menu.addEventListener('keydown',event=>{
      if(event.key==='Escape'){menu.open=false;menu.querySelector('summary').focus();}
    });
  }
  document.addEventListener('pointerdown',event=>{if(!event.target.closest('.nav-dropdown'))closeMenus();});

  const narrow=matchMedia('(max-width:730px)');
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');

  const glyph={
    play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
    pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 5.5h3v13h-3zM13.5 5.5h3v13h-3z" fill="currentColor"/></svg>'
  };
  function autoBrowse(region,button,label,delay,advance){
    let paused=reducedMotion.matches, visible=false, over=false, timer;
    function schedule(){
      clearTimeout(timer);
      button.innerHTML=paused?glyph.play:glyph.pause;
      button.setAttribute('aria-label',(paused?'Play ':'Pause ')+label);
      button.title=button.getAttribute('aria-label');
      if(!paused && visible && !over && !document.hidden && (!region.contains(document.activeElement)||document.activeElement===button)){
        timer=setTimeout(()=>{advance();schedule();},delay);
      }
    }
    button.addEventListener('click',()=>{
      paused=!paused;
      if(!paused)advance();
      schedule();
    });
    region.addEventListener('pointerenter',e=>{over=e.pointerType==='mouse';schedule();});
    region.addEventListener('pointerleave',()=>{over=false;schedule();});
    region.addEventListener('focusin',schedule);
    region.addEventListener('focusout',()=>requestAnimationFrame(schedule));
    document.addEventListener('visibilitychange',schedule);
    reducedMotion.addEventListener('change',()=>{paused=reducedMotion.matches;schedule();});
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();},{threshold:.15}).observe(region);
    schedule();
    return ()=>{paused=true;schedule();};
  }

  const reviewRow=document.querySelector('.review-row');
  const cards=[...reviewRow.children];
  const reviewWindow=document.createElement('div');
  reviewWindow.className='review-window';
  reviewRow.before(reviewWindow);
  reviewWindow.append(reviewRow);
  let sliding=false;
  function updateReviews(){
    const count=narrow.matches?1:3;
    [...reviewRow.children].forEach((card,i)=>card.inert=i>=count);
    const index=cards.indexOf(reviewRow.firstElementChild)+1;
    document.querySelector('#review-count').textContent=index+' / '+cards.length;
  }
  async function moveReviews(direction){
    if(sliding)return;
    sliding=true;
    const step=reviewRow.firstElementChild.getBoundingClientRect().width/(window.pageZoom||1)+parseFloat(getComputedStyle(reviewRow).gap);
    if(direction<0)reviewRow.prepend(reviewRow.lastElementChild);
    if(!reducedMotion.matches){
      const frames=direction>0?['0px',-step+'px']:[-step+'px','0px'];
      const animation=reviewRow.animate(frames.map(x=>({transform:'translateX('+x+')'})),{duration:550,easing:'cubic-bezier(.23,.75,.25,1)'});
      await animation.finished;
    }
    if(direction>0)reviewRow.append(reviewRow.firstElementChild);
    updateReviews();
    sliding=false;
  }
  document.querySelector('#review-prev').onclick=()=>moveReviews(-1);
  document.querySelector('#review-next').onclick=()=>moveReviews(1);
  narrow.addEventListener('change',updateReviews);
  autoBrowse(reviewWindow,document.querySelector('#review-play'),'automatic reviews',4800,()=>moveReviews(1));
  updateReviews();

  for(const row of document.querySelectorAll('.orgs[data-href]')){
    for(const item of row.children){
      const link=document.createElement('a');
      link.href=row.dataset.href;
      link.append(...item.childNodes);
      item.append(link);
    }
  }

  /* long reviews are clamped; a button shows the full text (the review itself is never edited) */
  for(const review of cards){
    const quote=review.querySelector('blockquote');
    const more=document.createElement('button');
    more.type='button';more.className='review-more';more.hidden=true;
    more.textContent='Read the full review';more.setAttribute('aria-expanded','false');
    quote.after(more);
    more.addEventListener('click',()=>{
      const open=review.classList.toggle('open');
      more.setAttribute('aria-expanded',String(open));
      more.textContent=open?'Show less':'Read the full review';
    });
  }
  function markLongReviews(){
    for(const review of cards){
      if(review.classList.contains('open'))continue;
      const quote=review.querySelector('blockquote');
      review.querySelector('.review-more').hidden=quote.scrollHeight<=quote.clientHeight+2;
    }
  }
  new ResizeObserver(markLongReviews).observe(reviewRow);
  document.fonts?.ready.then(markLongReviews);

  const phone=document.querySelector('#community input[type=tel]');
  phone.addEventListener('input',()=>phone.setCustomValidity(phone.value.replace(/\D/g,'').length<10?'Enter a phone number with at least 10 digits.':''));

  function initMap(){
  const offers=[
    {name:"Sri Lanka’s Highest Waterfall Rope Jump",slug:'rope-jumping',location:0},
    {name:'Waterfall Abseiling in Sri Lanka',slug:'abseiling',location:0},
    {name:'White Water Rafting in Sri Lanka',slug:'rafting',location:1},
    {name:'Jet Ski Tours in Sri Lanka',slug:'jet-ski',location:2},
    {name:'Kayaking in Sri Lanka',slug:'kayaking',location:3},
    {name:'Hiking & Camping in Sri Lanka',slug:'hiking-camping',location:4},
    {name:'Ella Rock Sunrise Adventure',slug:'ella-rock-adventure',location:5},
    {name:'Zip Lining in Sri Lanka',slug:'zipLining',location:6}
  ];
  const spots=[
    {name:'Lakshapana Waterfall',coords:[6.900,80.501],offset:[17,18]},
    {name:'Kitulgala',coords:[6.989,80.417],offset:[-15,-20]},
    {name:'Bolgoda / Port City',coords:[6.775,79.913],offset:[-10,17]},
    {name:'Rathgama',coords:[6.094,80.140],offset:[0,0]},
    {name:'Knuckles Range',coords:[7.45,80.80],offset:[10,-12]},
    {name:'Ella Rock',coords:[6.855,81.051],offset:[18,7]},
    {name:'Dolukanda',coords:[7.60,80.46],offset:[-18,-12]}
  ];
  const shell=document.querySelector('#map-shell');
  const map=L.map('island-map',{zoomControl:false,scrollWheelZoom:false,zoomSnap:.25,minZoom:5,maxZoom:15,attributionControl:true});
  map.attributionControl.setPrefix(false);
  map.createPane('coast');map.getPane('coast').style.zIndex='150';
  for(const ring of coastlines)L.polygon(ring,{pane:'coast',color:'#6b7883',weight:1,fillColor:'#46525e',fillOpacity:1,interactive:false}).addTo(map);
  const labels=L.layerGroup().addTo(map);
  for(const [name,lat,lon] of [['SRI LANKA',7.6,80.65],['Kandy',7.29,80.64],['Jaffna',9.66,80.01],['Colombo',6.93,79.84],['Galle',6.03,80.22],['Trincomalee',8.59,81.22]]){
    L.marker([lat,lon],{interactive:false,keyboard:false,icon:L.divIcon({className:'geo-label',html:name,iconSize:[70,12],iconAnchor:[25,6]})}).addTo(labels);
  }
  function fitIsland(){
    const left=narrow.matches?10:Math.min(320,map.getSize().x*.28);
    map.fitBounds([[5.87,79.62],[9.89,81.92]],{paddingTopLeft:[left,16],paddingBottomRight:[22,20],animate:false});
  }
  fitIsland();
  map.attributionControl.addAttribution('<a href="https://openfreemap.org">OpenFreeMap</a> · <a href="https://openmaptiles.org">OpenMapTiles</a> · © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>');
  // The bundled coastline keeps locations usable while vector tiles load, including offline.
  try {
    const basemap=L.maplibreGL({style:'https://tiles.openfreemap.org/styles/dark',interactive:false,attributionControl:false,pixelRatio:Math.min((devicePixelRatio||1)*(window.pageZoom||1),3)}).addTo(map);
    const gl=basemap.getMaplibreMap();
    gl.on('styleimagemissing',e=>{if(!gl.hasImage(e.id))gl.addImage(e.id,{width:1,height:1,data:new Uint8Array(4)});});
    gl.once('style.load',()=>{
      gl.setPaintProperty('background','background-color','#4b5863');
      gl.setPaintProperty('water','fill-color','#222931');
      for(const layer of gl.getStyle().layers){
        if(layer.type==='symbol' && layer.layout?.['text-field']){
          gl.setPaintProperty(layer.id,'text-color','#c0cad3');
          gl.setPaintProperty(layer.id,'text-halo-color','#36434d');
        }
      }
    });
    const reveal=()=>{
      if(!gl.isStyleLoaded()||!gl.queryRenderedFeatures().some(feature=>feature.sourceLayer==='water'))return;
      document.querySelector('#island-map').classList.add('ready');
      map.removeLayer(labels);
      gl.off('idle',reveal);
    };
    gl.on('idle',reveal);
  } catch {
    // Leaflet continues to provide pan, zoom, search and activity links without WebGL.
  }
  const markerLayer=L.layerGroup().addTo(map);
  const filters=document.querySelector('#map-filters');
  const search=document.querySelector('#map-search');
  let chosen='';
  function pin(spot){
    const offset=map.getZoom()<9?spot.offset:[0,0];
    return L.divIcon({className:'map-pin',html:'<span>'+icon('pin')+'</span>',iconSize:[34,34],iconAnchor:[17-offset[0],17-offset[1]],popupAnchor:[offset[0],offset[1]-18]});
  }
  const choices=[{name:'All',slug:''},...offers];
  const buttons=choices.map(choice=>{
    const button=document.createElement('button');
    button.type='button';button.textContent=choice.name;
    button.onclick=()=>{chosen=choice.slug;if(!chosen)search.value='';draw(true);};
    filters.append(button);return button;
  });
  function draw(focus=false){
    const term=search.value.trim().toLowerCase();
    const matches=offers.filter(o=>(o.name+' '+spots[o.location].name).toLowerCase().includes(term));
    const visible=matches.filter(o=>!chosen||o.slug===chosen);
    buttons.forEach((button,i)=>{
      button.hidden=i>0&&!matches.includes(offers[i-1]);
      button.setAttribute('aria-pressed',String(choices[i].slug===chosen));
    });
    document.querySelector('#map-count').textContent=visible.length+' offering'+(visible.length===1?'':'s');
    document.querySelector('#map-empty').hidden=visible.length>0;
    markerLayer.clearLayers();
    const active=[];
    spots.forEach((spot,i)=>{
      const items=visible.filter(o=>o.location===i);
      if(!items.length)return;
      const popup=document.createElement('div');
      const title=document.createElement('strong');title.textContent=spot.name;popup.append(title);
      for(const offer of items){
        const link=document.createElement('a');link.href='https://new.themarvelsrilanka.com/activities/'+offer.slug;link.textContent=offer.name+' ↗';popup.append(link);
      }
      const marker=L.marker(spot.coords,{icon:pin(spot),title:'Explore '+spot.name,alt:spot.name}).bindPopup(popup).addTo(markerLayer);
      marker.spot=spot;active.push(marker);
    });
    if(focus&&active.length===1){map.setView(active[0].getLatLng(),9,{animate:false});active[0].openPopup();}
    else if(focus){fitIsland();}
  }
  map.on('zoomend',()=>markerLayer.eachLayer(marker=>marker.setIcon(pin(marker.spot))));
  search.addEventListener('input',()=>{chosen='';draw(true);});
  document.querySelector('#map-plus').onclick=()=>map.zoomIn();
  document.querySelector('#map-minus').onclick=()=>map.zoomOut();
  document.querySelector('#map-reset').onclick=()=>{chosen='';search.value='';draw();fitIsland();};
  document.querySelector('#map-clear').onclick=()=>{chosen='';search.value='';draw();fitIsland();search.focus();};
  const expand=document.querySelector('#map-expand');
  function expandMap(open){
    shell.classList.toggle('map-max',open);document.body.classList.toggle('map-open',open);
    expand.setAttribute('aria-label',open?'Exit full map':'View full map');expand.title=expand.getAttribute('aria-label');
    requestAnimationFrame(()=>{map.invalidateSize();fitIsland();});
  }
  expand.onclick=()=>expandMap(!shell.classList.contains('map-max'));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&shell.classList.contains('map-max')){expandMap(false);expand.focus();}});
  new ResizeObserver(()=>{map.invalidateSize();}).observe(document.querySelector('#island-map'));
  let tourIndex=0;
  function tourNext(){
    const markers=markerLayer.getLayers();
    if(!markers.length)return;
    const marker=markers[tourIndex++%markers.length];
    map.flyTo(marker.getLatLng(),8,{animate:!reducedMotion.matches,duration:.9});
    marker.openPopup();
  }
  const stopTour=autoBrowse(shell,document.querySelector('#map-tour'),'location tour',8500,tourNext);
  search.addEventListener('input',stopTour);
  shell.addEventListener('pointerdown',event=>{if(!event.target.closest('#map-tour'))stopTour();});
  shell.addEventListener('keydown',event=>{if(event.target.id!=='map-tour'&&event.key!=='Tab')stopTour();});
  draw();
  }
  // Map libraries (~1.2 MB) load only when the map section is about to scroll into view
  let mapStarted=false;
  function loadMap(){
    if(mapStarted)return;mapStarted=true;
    for(const href of ['assets/leaflet/leaflet.css','assets/openmap/maplibre-gl.css']){const l=document.createElement('link');l.rel='stylesheet';l.href=href;document.head.appendChild(l);}
    const srcs=['assets/leaflet/leaflet.js','assets/openmap/maplibre-gl.js','assets/openmap/leaflet-maplibre-gl.js','assets/reference/coastlines.js'];
    let i=0;
    const next=()=>{if(i>=srcs.length){if(window.L&&L.map)initMap();else mapFailed();return;}const sc=document.createElement('script');sc.src=srcs[i++];sc.onload=next;sc.onerror=next;document.head.appendChild(sc);};
    next();
  }
  function mapFailed(){
    const note=document.createElement('p');note.className='map-fail';
    note.innerHTML='The map could not load on this connection. You can still <a href="https://new.themarvelsrilanka.com/activities">browse every activity</a> or pick a place below.';
    document.querySelector('#island-map').append(note);
  }
  const mapAnchor=document.querySelector('#map-shell');
  if('IntersectionObserver' in window){new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();loadMap();}},{rootMargin:'120px 0px'}).observe(mapAnchor);}else{loadMap();}
})();
