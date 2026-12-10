const site = "https://new.themarvelsrilanka.com/activities/";
const adventures = [
  {name:"Waterfall Abseiling", place:"Bambarakanda Falls", slug:"abseiling", img:"abseil", icon:"rope", pos:"50% 40%"},
  {name:"Rope Jumping", place:"Lakshapana Falls", slug:"rope-jumping", img:"jump", icon:"jump", pos:"50% 55%"},
  {name:"Jet Ski Tours", place:"Bolgoda", slug:"jet-ski", img:"jet", icon:"jetski", pos:"50% 54%"},
  {name:"White Water Rafting", place:"Kitulgala", slug:"rafting", img:"raft", icon:"waves", pos:"55% 50%"},
  {name:"Kayaking", place:"Rathgama", slug:"kayaking", img:"kayak", icon:"paddle", pos:"46% 52%"},
  {name:"Hiking & Camping", place:"Knuckles Range", slug:"hiking-camping", img:"hike", icon:"mountain", pos:"50% 48%"},
  {name:'Ella Rock Sunrise Hike',place:'Ella',slug:'ella-rock-adventure',img:'hiking',icon:'mountain',pos:'50% 42%'},
  {name:'Ella Falls Abseiling',place:'Bomburu Ella',slug:'abseiling',img:'zipline-card',icon:'rope',pos:'50% 62%'}
];
const groups = [
  {name:'Extreme adventures', cards:adventures.slice(0,3)},
  {name:'River & trail adventures', cards:adventures.slice(3,6)},
  {name:'Highland adventures', cards:[adventures[6],adventures[7],adventures[0]]}
];
const paths = {
  ticket:'<g transform="rotate(-12 12 12)"><path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4Z"/><path d="M15 7v2m0 2v2m0 2v2"/></g>',
  bag:'<path d="M4 8h16l1 13H3L4 8Z M8 10V6a4 4 0 0 1 8 0v4"/>',
  basket:'<path d="M2 4h3l2.5 12h11l3-8H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
  pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  mountain:'<path d="m2 20 8-16 5 9 2-4 5 11H2Z M7 10l3 2 2-4"/>',
  people:'<circle cx="9" cy="8" r="3.5"/><path d="M2 21v-2a7 7 0 0 1 14 0v2M16 5a3.5 3.5 0 0 1 0 7m2 3q4 1 4 6"/>',
  shield:'<path d="m12 2 8 3v6c0 6-5 9-8 11-3-2-8-5-8-11V5Z M8 12l3 3 5-6"/>',
  flag:'<path d="M5 22V3m0 1q4-3 8 0t8 0v10q-4 3-8 0t-8 0"/>',
  jump:'<path d="M3 4c5 1 8 2 10 6l2 4m-4-2 4 2 5-2m-5 2 2 3 4 1M2 20l4-4 2 1"/><circle cx="16.5" cy="9.5" r="1.6"/><path d="m3 4 2 3" stroke="#ffca46"/>',
  waves:'<path d="M2 7q3 3 5 0t5 0 5 0 5 0M2 12q3 3 5 0t5 0 5 0 5 0M2 17q3 3 5 0t5 0 5 0 5 0"/>',
  paddle:'<path d="m3 21 5-2 2-4-1-1-4 2-2 5Zm6-7 6-6m0 0 1-4 5-2-2 5-4 2Z"/>',
  jetski:'<path d="M2 15h13l6-4-2 6-3 2H6l-4-4Zm3 0 3-4h4l3 4m-4-4 2-4h3"/><path d="m2 10 3 1m-3 1 2 1m4 8c2 1 4 1 6 0s4-1 6 0" stroke="#ffca46"/>',
  rope:'<path d="M15 2v6l-4 6-3 7M10 3c3 3 1 5-1 7s-2 4 0 6"/><g transform="rotate(30 14 14)"><rect x="11" y="8" width="6" height="11" rx="3"/><path d="M16 11v4" stroke="#ffca46"/></g>',
  pause:'<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/>',
  play:'<path d="m7 4 13 8-13 8Z" fill="currentColor" stroke="none"/>',
  next:'<path d="M3 12h16m-6-6 6 6-6 6" stroke-width="2"/>' 
};
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>';}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const track=document.querySelector('#track'), grid=document.querySelector('#grid');
function makeCard(card,featured){
  const link=document.createElement('a');
  link.href=site+card.slug;
  link.className=featured?'panel':'tile';
  // accessible name comes from the visible card text
  link.style.setProperty('--pos',card.pos);
  link.innerHTML='<span class="shot"><img alt="" draggable="false" src="assets/'+card.img+'.webp?v=7"></span><div class="card-info"><span class="activity-icon">'+icon(card.icon)+'</span><strong>'+card.name+'</strong><small>'+card.place+'</small><b class="visit">View adventure</b></div>';
  if(!featured)link.querySelector('.visit').textContent='Dates and booking';
  return link;
}
groups.forEach((g,i)=>{
  const slide=document.createElement('div');
  slide.className='slide';slide.inert=i!==0;slide.hidden=i!==0;
  g.cards.forEach(c=>slide.append(makeCard(c,true)));
  track.append(slide);
});
const activityTypes = new Map([
  ['All', adventures],
  ['Abseiling', [adventures[0],adventures[7]]], ['Rope jumping', [adventures[1]]],
  ['Jet ski tours', [adventures[2]]], ['Rafting', [adventures[3]]],
  ['Kayaking', [adventures[4]]], ['Hiking', [adventures[5],adventures[6]]]
]);
const filters = document.querySelector('#terrain');
const previousAdventure = document.querySelector('#adventure-prev');
const nextAdventure = document.querySelector('#adventure-next');
function syncAdventureControls(){
  const max=grid.scrollWidth-grid.clientWidth;
  document.querySelector('#adventure-controls').hidden=max<2;
  previousAdventure.disabled=grid.scrollLeft<2;
  nextAdventure.disabled=grid.scrollLeft>=max-2;
}
function showActivityType(name){
  grid.replaceChildren(...activityTypes.get(name).map(card=>makeCard(card,false)));
  grid.scrollTo({left:0,behavior:'instant'});
  for(const button of filters.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.name===name));
  syncAdventureControls();
}
function countLabel(n,noun){return '<span class="count"><span class="sr-only"> (</span>'+n+'<span class="sr-only"> '+noun+(n===1?'':'s')+')</span></span>';}
for(const [name,list] of activityTypes){
  const button=document.createElement('button');
  button.type='button';button.dataset.name=name;
  button.innerHTML='<span class="label">'+name+'</span>'+countLabel(list.length,'adventure');
  button.onclick=()=>showActivityType(name);
  filters.append(button);
}
function browseAdventures(direction){
  const step=grid.firstElementChild.offsetWidth+parseFloat(getComputedStyle(grid).columnGap);
  grid.scrollBy({left:direction*step,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
previousAdventure.onclick=()=>browseAdventures(-1);
nextAdventure.onclick=()=>browseAdventures(1);
grid.addEventListener('scroll',syncAdventureControls,{passive:true});
new ResizeObserver(syncAdventureControls).observe(grid);
showActivityType('All');
const destination=document.querySelector('#destination');
const destinationCard=document.querySelector('#destination-card');
// options are keyed by index: two adventures share the "abseiling" slug
adventures.forEach((card,i)=>destination.add(new Option(card.place,String(i))));
function showDestination(){
  const card=adventures[Number(destination.value)]||adventures[0];
  destinationCard.href=site+card.slug;
  document.querySelector('#destination-photo').src='assets/'+card.img+'.webp';
  document.querySelector('#place-name').textContent=card.place;
  document.querySelector('#place-activity').textContent=card.name;
}
destination.addEventListener('change',showDestination);
showDestination();
let current=0,timer,selected=null,touch=false;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const film = document.querySelector('#hero-film');
const indicators = document.querySelectorAll('.collection-marks i');
const slideDelay = 4000;
let moving = false;
let heroVisible = true;
function schedule(){
  clearTimeout(timer);
  if(heroVisible && !document.hidden)timer=setTimeout(advance,slideDelay);
}
function clearSelection(){ if(selected){selected.classList.remove('selected');selected=null;}track.classList.remove('picking'); }
async function advance(){
  if(moving)return;
  moving=true;
  schedule();
  clearSelection();
  const outgoing=track.children[current];
  const incoming=track.children[(current+1)%groups.length];
  incoming.hidden=false;
  incoming.classList.add('revealing');
  const focusedPanel=[...outgoing.children].indexOf(document.activeElement);
  incoming.inert=false;
  if(focusedPanel>=0)incoming.children[focusedPanel].focus({preventScroll:true});
  outgoing.inert=true;
  current=(current+1)%groups.length;
  document.querySelector('#group-title').textContent=groups[current].name;
  indicators.forEach((mark,i)=>mark.classList.toggle('active',i===current));
  if(!motion.matches){
    const animations=[];
    for(const [index,panel] of [...incoming.children].entries()){
      const timing={duration:790,delay:index*100,easing:'cubic-bezier(.55,.03,.18,1)',fill:'both'};
      const edge=index===incoming.children.length-1?'100%':'calc(100% - var(--slant))';
      const closed='polygon(100% 0,100% 0,'+edge+' 100%,'+edge+' 100%)';
      const transitions = [
        {panel:[{opacity:0},{opacity:1}], shot:'scale(1.18)'},
        {panel:[{clipPath:closed},{clipPath:getComputedStyle(panel).clipPath}], shot:'translateX(7%) scale(1.22)'},
        {panel:[{translate:'0 100%'},{translate:'0 0'}], shot:'translateY(-10%) scale(1.22)'}
      ];
      const transition=transitions[current];
      animations.push(panel.animate(transition.panel,timing));
      animations.push(panel.querySelector('.shot').animate(
        [{transform:transition.shot},{transform:'none'}],timing));
      animations.push(outgoing.children[index].querySelector('.shot').animate(
        [{transform:'none'},{transform:'translateX(-6%) scale(1.15)'}],timing));
      animations.push(panel.querySelector('.card-info').animate(
        [{opacity:0,translate:'17px 6px'},{opacity:1,translate:'0 0'}],
        {duration:480,delay:330+index*100,easing:'ease-out',fill:'both'}));
    }
    await Promise.all(animations.map(animation=>animation.finished));
    outgoing.hidden=true;
    animations.forEach(animation=>animation.cancel());
  }else{
    outgoing.hidden=true;
  }
  incoming.classList.remove('revealing');
  moving=false;
}
function syncFilm(){
  if(!heroVisible||document.hidden)film.pause();
  else film.play().catch(()=>{ /* Browsers that restrict autoplay keep the poster. */ });
}
film.muted=true;film.defaultMuted=true;film.addEventListener('canplay',syncFilm);film.addEventListener('pause',()=>{if(heroVisible&&!document.hidden)setTimeout(syncFilm,200)});
['pointerdown','touchstart','keydown','scroll'].forEach(ev=>addEventListener(ev,()=>{if(film.paused&&heroVisible&&!document.hidden)syncFilm()},{passive:true}));
document.querySelector('#next').onclick=advance;
motion.addEventListener('change',syncFilm);
document.addEventListener('pointerdown',e=>{
  touch=e.pointerType==='touch'||e.pointerType==='pen';
  if(!e.target.closest('.panel'))clearSelection();
});
track.addEventListener('click',e=>{
  const card=e.target.closest('.panel');
  if(!card||!touch||e.detail===0||card===selected)return;
  e.preventDefault();clearSelection();selected=card;card.classList.add('selected');track.classList.add('picking');
});
track.addEventListener('keydown',e=>{touch=false;if(e.key==='Escape')clearSelection();});
document.addEventListener('visibilitychange',()=>{syncFilm();schedule();});
const player=document.querySelector('#watch-player');
const filmSection=document.querySelector('#adventure-film');
const filmPlay = document.querySelector('#film-play');
filmPlay.hidden = false;
function playIslandFilm(){
  filmPlay.hidden = true;
  player.focus({preventScroll:true});
  player.play().catch(()=>{filmPlay.hidden = false;});
}
filmPlay.addEventListener('click',playIslandFilm);
player.addEventListener('play',()=>{filmPlay.hidden=true;});
player.addEventListener('ended',()=>{filmPlay.hidden=false;});
document.querySelector('.hero-actions .watch-link')?.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  if(location.hash!=='#adventure-film')history.pushState(null,'','#adventure-film');
  filmSection.scrollIntoView({behavior:'instant',block:'start'});
  playIslandFilm();
});
const stats=document.querySelector('.stats');
const revealStats=new IntersectionObserver(([entry],observer)=>{
  if(!entry.isIntersecting)return;
  stats.classList.add('in-view');
  observer.disconnect();
},{threshold:.2});
revealStats.observe(stats);
new IntersectionObserver(entries=>{
  heroVisible=entries[0].isIntersecting;
  syncFilm();
  schedule();
}).observe(document.querySelector('.hero'));
const wordmark=document.querySelector('.wordmark');
wordmark.addEventListener('pointermove',event=>{
  if(event.pointerType!=='mouse')return;
  const bounds=wordmark.getBoundingClientRect();
  wordmark.style.setProperty('--light-x',100*(event.clientX-bounds.left)/bounds.width+'%');
  wordmark.style.setProperty('--light-y',100*(event.clientY-bounds.top)/bounds.height+'%');
});
syncFilm();
schedule();

const phoneLayout = matchMedia('(max-width: 650px)');
const gearFilters = document.querySelector('.gear-filters');
const products = document.querySelectorAll('#gear .product');
for (const button of gearFilters.querySelectorAll('button')) {
  const name = button.textContent.trim();
  const n = name === 'All gear' ? products.length : [...products].filter(p => p.querySelector('small').textContent === name).length;
  button.dataset.name = name;
  button.innerHTML = '<span class="label">' + name + '</span>' + countLabel(n, 'item');
}
function filterGear(category) {
  for (const button of gearFilters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.name === category));
  }
  for (const product of products) {
    product.hidden = category !== 'All gear' && product.querySelector('small').textContent !== category;
  }
}
gearFilters.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) filterGear(button.dataset.name);
});
phoneLayout.addEventListener('change', () => filterGear('All gear'));
