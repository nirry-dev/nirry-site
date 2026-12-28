import {data} from './data.js';
import {houses,weather} from './art.js';
import {records,last,storyOf,highlights,adjacent} from './facts.js';
import {renderMap,renderPin,fitLabels} from './map.js';
import {renderStory,renderTimeline,renderScores,renderNav} from './story.js?voices=1';
import {createVoices} from './voices.js';
import {showReport} from './report.js';
import {compare} from './sight.js';
import {selectOrders} from './orders.js';
import {inspect,changePlot} from './trajectory.js';

const $=id=>document.getElementById(id);
const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
const media=matchMedia('(prefers-reduced-motion: reduce)');
const fromHash=()=>clamp(Number(/^#r(\d+)$/.exec(location.hash)?.[1]||1),1,last);
const state={r:fromHash(),view:'replay',cut:false,playing:false,paused:false,cue:0,orders:false,speed:1,detail:false,roads:false,before:false,
  motion:!media.matches,metric:'sovereignty',zoom:1,x:0,y:0,site:null};
const now=()=>records[state.r-1];
const map=$('map'),land=$('terrain'),drawer=$('drawer');
const animate=weather($('weather'));
const actions=['view','round','layer','note','before','step','zoom','play','speed','metric','site','config','pair','house','history','unpin','close','reel','voice','channel','council'];
const voices=createVoices(state,now,{stop,go:move,fit:fitStory,report:openReport});
let timer,advance,drag,justDragged=0;
const focusToken=()=>{
  const e=document.activeElement;
  if(!e?.matches?.('button,a'))return;
  const key=actions.find(k=>k in e.dataset);
  return key?[key,e.dataset[key]]:null;
};
function restore(token){
  if(!token||drawer.open||document.activeElement!==document.body)return;
  const [k,v]=token;
  const b=document.querySelector(`button[data-${k}="${v}"]:not(:disabled)`);
  (b||document.querySelector('[data-play]'))?.focus({preventScroll:true});
}
function motion(){
  document.documentElement.classList.toggle('still',!state.motion);
  animate(state.motion&&!document.hidden);
}
media.addEventListener('change',()=>{state.motion=!media.matches;motion();renderMap(now(),state);voices.retouch()});
function camera(){
  const x=map.clientWidth*(state.zoom-1)/2,y=map.clientHeight*(state.zoom-1)/2;
  state.x=clamp(state.x,-x,x);state.y=clamp(state.y,-y,y);
  land.style.transform=`translate3d(${state.x}px,${state.y}px,0) scale(${state.zoom})`;
  land.style.setProperty('--counter',Math.pow(state.zoom,-.72));
  map.classList.toggle('magnified',state.zoom>1);
}
function zoom(step){
  state.zoom=step===0?1:clamp(Math.round((state.zoom+.35*step)*100)/100,1,2.4);
  camera();
  renderMap(now(),state);
  voices.retouch();
}
const syncTimeline=()=>renderTimeline(now(),state);
function fitStory(){
  const rail=$('rail');
  const scene=rail.querySelector('.scene');
  rail.classList.remove('snug','compact-end','paired','paired-long');
  if(!scene){
    if(window.innerWidth>=1001&&rail.scrollHeight>rail.clientHeight+1)rail.classList.add('snug');
    return;
  }
  scene.style.removeProperty('height');
  if(window.innerWidth<1001)return;
  const spill=()=>rail.scrollHeight-rail.clientHeight;
  if(spill()>($('dispatch')?18:38))rail.classList.add('snug');
  const n=spill();
  if(n>1)scene.style.height=Math.max(103,scene.offsetHeight-n-2)+'px';
  if(spill()>1&&rail.querySelector('.outcome'))rail.classList.add('compact-end');
  if($('dispatch')){
    const space=rail.querySelector('.footlinks').getBoundingClientRect().top-rail.querySelector('.account').getBoundingClientRect().bottom;
    const height=scene.offsetHeight;
    const room=space+Math.max(0,height-103);
    if(room>=33){
      const extra=room>=68?68:33;
      rail.classList.add(extra===68?'paired-long':'paired');
      if(extra>space)scene.style.height=(height+space-extra)+'px';
      if(spill()>1){
        rail.classList.remove('paired','paired-long');
        scene.style.height=height+'px';
      }
    }
  }
}
function redraw(){
  const f=now();
  renderNav(state);renderMap(f,state);renderStory(f,state);renderScores(f,state);syncTimeline();voices.refresh(f);fitStory();
  $('live').textContent=`Round ${f.r} of ${last}. ${storyOf(f).title}`;
}
// Milliseconds at 1×, measured within the current round. A pause or a
// rate change keeps the viewer on the same step of the archived march.
let anchor=0;
function remember(){
  const now=performance.now();
  if(state.playing)state.cue+=(now-anchor)*state.speed;
  anchor=now;
}
function stop(reset=false){
  clearTimeout(timer);clearTimeout(advance);
  const update=state.playing||state.paused;
  if(state.playing){remember();state.paused=true}
  if(reset){state.cue=0;state.paused=false}
  state.playing=false;
  map.classList.toggle('held',state.paused);
  $('timeline').classList.remove('playing');
  if(update)syncTimeline();
  if(update)voices.retouch();
}
function renderPhase(){
  const f=now();
  renderMap(f,state);renderScores(f,state);
  if(state.view==='forces'||(state.view==='replay'&&f.verdict)){
    renderStory(f,state);voices.refresh(f);fitStory();
  }else voices.retouch();
}
function schedule(){
  clearTimeout(timer);clearTimeout(advance);
  if(!state.playing)return;
  anchor=performance.now();
  const closing=state.r===last;
  const remaining=ms=>Math.max(0,(ms-state.cue)/state.speed);
  if(state.orders)advance=setTimeout(()=>{
    const token=focusToken();state.orders=false;renderPhase();
    if(closing)stop(true);
    restore(token);
  },remaining(4050));
  if(closing){
    if(!state.orders)stop(true);
    return;
  }
  const words=$('story').innerText.replace(document.querySelector('.other-letter')?.innerText||'','').trim().split(/\s+/).length;
  const duration=state.cut?12000:state.view==='replay'?clamp(words*222,11500,21000):14500;
  $('timeline').style.setProperty('--duration',duration/state.speed+'ms');
  $('timeline').style.setProperty('--elapsed',-state.cue/state.speed+'ms');
  $('timeline').classList.add('playing');
  timer=setTimeout(()=>{
    const token=focusToken();move(adjacent(state.r,1,state.cut),true);schedule();restore(token);
  },remaining(duration));
}
function showOrdersFirst(){
  return state.motion&&state.view==='replay'&&now().moves.length>0;
}
function move(r,auto=false,write=true){
  if(!auto)stop(true);
  state.cue=0;
  if(state.cut&&!highlights.some(a=>a.r===r))state.cut=false;
  state.r=clamp(r,1,last);state.site=null;state.before=false;state.orders=auto&&showOrdersFirst();
  if(drawer.open)drawer.close();
  if(write&&location.hash!=='#r'+state.r){
    try{history.replaceState(null,'','#r'+state.r)}catch{}
  }
  redraw();
}
function play(){
  if(state.playing){stop();return}
  if(state.r===last&&!state.paused)move(1);
  if(last===1)return;
  if(!state.paused){state.cue=0;state.orders=showOrdersFirst()}
  map.classList.remove('held');
  state.playing=true;state.paused=false;state.before=false;state.site=null;
  renderPhase();syncTimeline();schedule();
}
function openReport(kind,key){stop();showReport(kind,now(),key);voices.arrangeTimer()}
function pin(id){
  stop();state.site=state.site===id?null:id;
  for(const t of document.querySelectorAll('[data-site]')){
    const selected=t.dataset.site===state.site;
    t.setAttribute('aria-expanded',String(selected));t.classList.toggle('chosen',selected);
  }
  renderPin(now(),state);
}
function unpin(){
  if(!state.site)return;
  const old=state.site;
  pin(old);document.querySelector(`[data-site="${old}"]`)?.focus({preventScroll:true});
}
function ui(d){
  if('voice' in d||'channel' in d||'council' in d){voices.click(d);return}
  if('close' in d){drawer.close();return}
  if('study' in d){
    const index=drawer.querySelector('.reading-index');
    const back=d.study==='index';
    const target=back?index:$(d.study);
    index.open=back;
    target.scrollIntoView({block:'start',behavior:'instant'});
    target.querySelector(back?'summary':'h3').focus({preventScroll:true});
    return;
  }
  if('scan' in d){inspect(+d.scan);return}
  if('plot' in d){changePlot(d.plot);return}
  if('reel' in d){
    stop(true);state.cut=d.reel==='start';
    if(state.cut){
      state.view='replay';state.detail=false;state.roads=false;state.config=false;
      state.zoom=1;state.x=0;state.y=0;camera();move(1);play();
    }else move(state.r);
    $('app').scrollIntoView({block:'start',behavior:'instant'});
    document.querySelector('[data-play]').focus({preventScroll:true});
    return;
  }
  if(drawer.open&&('round' in d||'at' in d))state.cut=false;
  if('round' in d){move(+d.round);return}
  if('at' in d)move(+d.at);
  if('view' in d){stop(true);state.cut=false;state.view=d.view;state.site=null;state.before=false;state.orders=false;redraw();return}
  if('play' in d){play();return}
  if('step' in d){move(adjacent(state.r,Number(d.step),state.cut));return}
  if('speed' in d){remember();state.speed=state.speed===1?2:state.speed===2?4:state.speed===4?.5:1;if(state.orders)renderMap(now(),state);syncTimeline();voices.retouch();schedule();return}
  if('pair' in d){openReport('pair',d.pair);return}
  if('note' in d){openReport(d.note,d.perspective);return}
  if('reader' in d||'look' in d||'turn' in d){compare(d);return}
  if('beat' in d||'kind' in d||'shift' in d){selectOrders(d);return}
  if('house' in d&&houses.includes(d.house)){openReport('house',d.house);return}
  if('history' in d){openReport('history',d.history);return}
  if('site' in d){pin(d.site);return}
  if('unpin' in d){unpin();return}
  if('metric' in d){state.metric=({sovereignty:'land',land:'troops',troops:'sovereignty'})[state.metric];renderScores(now(),state);voices.retouch();return}
  if(state.playing)remember();
  if('config' in d){state.config=!state.config;renderMap(now(),state);voices.retouch();return}
  if('layer' in d){
    state.config=false;
    state[d.layer]=!state[d.layer];if(d.layer==='motion')motion();renderMap(now(),state);voices.retouch();return;
  }
  if('before' in d){stop(true);state.before=d.before==='1';state.orders=d.before==='2';renderPhase();return}
  if('zoom' in d){zoom(Number(d.zoom));return}
}
function tracePair(pair){
  const snapshot=state.before?now().before:now().after;
  const sites=new Set(snapshot.covenants.filter(c=>pair&&c.status==='ACTIVE'&&c.parties.every(h=>pair.split('-').includes(h))).flatMap(c=>Object.values(c.params)));
  for(const dot of document.querySelectorAll('.dot'))dot.classList.toggle('recognized',sites.has(dot.dataset.site));
  for(const el of document.querySelectorAll('[data-link],.mapbadge[data-pair],.ties,.standard')){
    const d=el.dataset;
    const select=pair&&(d.pair===pair||d.link===pair||pair.split('-').includes(d.house));
    el.classList.toggle('faded',!!pair&&!select);el.classList.toggle('traced',!!select);
  }
}
function highlight(e){
  const b=e.target.closest('[data-scan]');
  if(b&&e.type==='focusin'&&b.getAttribute('aria-pressed')!=='true')inspect(+b.dataset.scan);
  const key=e.target.closest('[data-pair]')?.dataset.pair;
  if(key&&!drawer.open)tracePair(key);
}
function reset(e){
  const pair=e.target.closest('[data-pair]');
  if(pair&&(!e.relatedTarget||!pair.contains(e.relatedTarget)))tracePair(null);
}
let scrubbing;
drawer.addEventListener('pointerdown',e=>{
  const strip=e.target.closest('.scrub');
  if(!strip||!e.isPrimary||e.button!==0)return;
  scrubbing={id:e.pointerId,strip,x:e.clientX};
});
drawer.addEventListener('pointermove',e=>{
  // Opening a dialog beneath a still pointer also fires pointerover.
  // Only real movement, focus or a click should change the chosen round.
  if(e.pointerType==='mouse'&&!e.buttons&&!scrubbing){
    const point=e.target.closest('[data-scan]');
    if(point&&point.getAttribute('aria-pressed')!=='true')inspect(+point.dataset.scan);
  }
  if(!scrubbing||scrubbing.id!==e.pointerId||!drawer.open)return;
  const {strip,x}=scrubbing;
  if(!strip.isConnected||!strip.hasPointerCapture(e.pointerId)&&Math.abs(e.clientX-x)<4)return;
  if(!strip.hasPointerCapture(e.pointerId))strip.setPointerCapture(e.pointerId);
  const a=strip.getBoundingClientRect();
  const t=clamp(((e.clientX-a.left)/a.width*452-12)/428,0,1);
  const next=Math.round(t*(strip.children.length-1));
  if(strip.children[next]?.getAttribute('aria-pressed')!=='true')inspect(next);
});
function endScan(){scrubbing=null}
window.addEventListener('pointerup',endScan);
window.addEventListener('pointercancel',endScan);
drawer.addEventListener('close',endScan);
document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')highlight(e)});
document.addEventListener('pointerout',reset);
document.addEventListener('focusin',highlight);
document.addEventListener('focusout',reset);
document.addEventListener('click',e=>{
  if(e.target===drawer){drawer.close();return}
  const t=e.target.closest('button,[data-round]');
  if(state.config&&!e.target.closest('#layers')){
    state.config=false;$('layers').querySelector('[data-config]').setAttribute('aria-expanded','false');
  }
  if(!t){if(state.site&&!e.target.closest('#pin'))pin(state.site);return}
  if(t.disabled||performance.now()-justDragged<160&&e.target.closest('#terrain'))return;
  e.preventDefault();const token=focusToken();
  ui(t.dataset);
  if(e.detail===0)restore(token);
});
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(drawer.open){
    if(e.target.matches('[data-beat]')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
      const current=+e.target.dataset.beat;
      const beat=clamp(({ArrowLeft:current-1,ArrowRight:current+1,Home:1,End:last})[e.key],1,last);
      e.preventDefault();
      selectOrders({beat});drawer.querySelector(`[data-beat="${beat}"]`).focus();
      return;
    }
    if(e.target.matches('[data-scan]')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
      const n=+document.getElementById('trajectory').dataset.through;
      const v=+e.target.dataset.scan;
      const i=clamp(({ArrowLeft:v-1,ArrowRight:v+1,Home:0,End:n})[e.key],0,n);
      e.preventDefault();document.querySelector(`[data-scan="${i}"]`).focus();inspect(i);
    }
    return;
  }
  const token=focusToken();
  if(e.key==='Escape'&&state.config){state.config=false;renderMap(now(),state);voices.retouch()}
  else if(e.key==='Escape'&&state.site)unpin();
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight')move(adjacent(state.r,e.key==='ArrowLeft'?-1:1,state.cut));
  else if(e.key==='Home'||e.key==='End')move(e.key==='Home'?1:last);
  else if(e.code==='Space'&&!e.target.closest('button,a'))play();
  else return;
  e.preventDefault();
  if(token?.[0]==='round')token[1]=String(state.r);
  restore(token);
});
land.addEventListener('pointerdown',e=>{
  if(state.zoom===1||e.button!==0||!e.isPrimary)return;
  drag={x:e.clientX,y:e.clientY,fromX:state.x,fromY:state.y,pointer:e.pointerId};
});
land.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.pointer)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<5)return;
  land.setPointerCapture(e.pointerId);drag.moved=true;
  map.classList.add('dragging');
  state.x=drag.fromX+dx;state.y=drag.fromY+dy;camera();
});
function release(e){
  if(!drag||e.pointerId!==drag.pointer)return;
  if(drag.moved)justDragged=performance.now();
  map.classList.remove('dragging');drag=null;fitLabels();
}
window.addEventListener('pointerup',release);
window.addEventListener('pointercancel',release);
window.addEventListener('resize',()=>{camera();fitLabels();fitStory()});
land.addEventListener('transitionend',()=>fitLabels());
document.fonts?.ready.then(()=>{fitLabels();fitStory()});
window.addEventListener('hashchange',()=>{
  if(/^#r\d+$/.test(location.hash))move(fromHash(),false,false);
  if(location.hash.startsWith('#council'))voices.openLink();
  if(location.hash==='#series')openReport('series');
  if(location.hash==='#rules')openReport('method');
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();motion()});
for(const node of document.querySelectorAll('a[href^="https://nirry.net/"]'))if(location.protocol==='file:')node.target='_blank';
redraw();camera();motion();
if(location.hash.startsWith('#council'))requestAnimationFrame(voices.openLink);
if(location.hash==='#series')openReport('series');
if(location.hash==='#rules')openReport('method');
