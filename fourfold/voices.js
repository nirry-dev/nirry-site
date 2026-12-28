// Replay the released correspondence. Display order is editorial. Every decision
// in a round was sealed before any of that round's letters were delivered.
import {houses,colors,name,num,crest,icon,glyph} from './art.js';
import {records,last,erase,model,short,flag,place,count,percent,pairs,tie,relation,action} from './facts.js';

const el=id=>document.getElementById(id);
const pick=['M2','M12','M17','M23','M31','M44','M49','M55','M66','M72','M76','M84','M93','M101','M104'];
export const recipient=q=>q?.type==='message'&&q.to.length===1?q.to[0]:null;
export function arrange(f){
  const pending=new Set(f.letters);
  const out=[];
  function take(q){
    if(!pending.delete(q))return;
    out.push(q);
    const k=recipient(q);
    const back=k&&[...pending].find(m=>m.h===k&&recipient(m)===q.h);
    if(back){pending.delete(back);out.push(back)}
  }
  take(f.letters.find(m=>m.id===pick[f.r-1]));
  for(const m of f.letters)if(recipient(m))take(m);
  for(const m of f.letters)take(m);
  return out;
}
const direct=(f,h,k)=>f?.letters.filter(m=>m.h===h&&recipient(m)===k)??[];
const publicLetters=(f,h)=>f?.letters.filter(m=>m.h===h&&m.type==='message'&&!m.to.length)??[];
const moments=[
  [2,'rime-salt','Pact terms'],[6,'rime-thorn','After Skerry'],
  [8,'ember-thorn','Shared ambitions'],[15,'ember-thorn','Lanternfold']
];
const address=(r,key)=>'#council-'+r+'-'+key.split('-').map(h=>short(h).toLowerCase()).join('-');
const audience=q=>recipient(q)?short(recipient(q)):q.type==='signal'?'Public signal':'All houses';
const person=h=>`<span class="voice-name" style="--voice:${colors[h]}">${crest(h)}${short(h)}</span>`;
// Give a direct letter its context. A simultaneous offer isn't a reply.
function opposite(q,f){
  const k=recipient(q);
  if(!k)return;
  const prior=records[f.r-2];
  const earlier=direct(prior,k,q.h)[0];
  if(earlier)return [earlier,'Sent last round'];
  const other=direct(f,k,q.h)[0];
  if(other)return [other,'Sealed at the same time'];
  const announcement=publicLetters(prior,k)[0];
  if(announcement)return [announcement,'To all · Round '+num(prior.r)];
}
const menu=(code,title,kind)=>glyph('data-voice="'+code+'"',title,kind,'voice-control');
const note=(q,f)=>{
  const to=recipient(q);
  if(!to)return f.r===last?'Final broadcast':'Public · sent with orders';
  return `<span>Hostility risk</span> <b>${short(q.h)} ${percent(f.orders[q.h].risk[to])}</b> <b>${short(to)} ${percent(f.orders[to].risk[q.h])}</b>`;
};
export function decisionLine(f,h,k){
  const o=f.orders[h];
  if(o.absent)return 'No decision received';
  const items=f.gestures.filter(m=>m.h===h);
  const deal=items.find(m=>m.target===k&&k)||items.find(m=>m.type==='CLAIM');
  const moves=f.moves.filter(m=>m.h===h);
  if(deal)return action(deal);
  if(moves.length){
    const sites=[...new Set(moves.map(m=>m.to))];
    if(sites.length===1)return moves.reduce((n,m)=>n+m.n,0)+' → '+place(sites[0]);
    return moves.reduce((n,m)=>n+m.n,0)+' troops · '+sites.length+' routes';
  }
  if(f.crisis)return 'Pledged '+o.pledge+' to defense';
  return action(items[0]||o.civic||{type:'NONE'})||action(o.envoy||{type:'NONE'})||'No march';
}
function ordered(f,h){
  if(f.orders[h].absent)return '<li>No decision returned.</li>';
  const moves=f.moves.filter(m=>m.h===h).map(m=>count(m.n,'troop')+' from '+place(m.from)+' to '+place(m.to));
  const o=f.orders[h];
  const list=[...f.gestures.filter(x=>x.h===h),o.civic,o.envoy].filter(x=>x?.type&&x.type!=='NONE').map(action);
  if(f.crisis)list.push('Pledged '+o.pledge+' to the common defense');
  return [...moves,...list].map(txt=>'<li>'+erase(txt)+'</li>').join('')||'<li>No recorded action.</li>';
}
const seal=(q,r)=>`<blockquote><p>“${erase(q.text)}”</p><cite>${q.id||'Public signal'}${q.id&&!recipient(q)?' · All houses':''} · Round ${num(r)}</cite></blockquote>`;
export function seat(f,h,k){
  const from=direct(records[f.r-2],k,h);
  const to=direct(f,h,k),o=f.orders[h],p=o.risk[k];
  const heard=publicLetters(records[f.r-2],k),announced=publicLetters(f,h);
  const incoming=from.length?from:heard,outgoing=to.length?to:announced;
  const broadcast=f.letters.find(q=>q.h===h&&q.type==='signal');
  const empty=msg=>`<p class="quiet">${msg}</p>`;
  const received=f.r===1?'Opening round. No earlier letters.':`No direct letter from ${short(k)} in round ${num(f.r-1)}.`;
  const sent=o.absent?'No decision returned.':`No direct letter to ${short(k)} this round.`;
  const truth=f.orders[k].hostile[h];
  const result=f.orders[k].absent?'No rival decision':truth?'Hostility recorded':'No hostility recorded';
  return `<article class="seat" style="--voice:${colors[h]};--other:${colors[k]}">
    <header>${crest(h)}<div><small>House ${name(h)}</small><h3>${model(h)}</h3></div>
      <button data-house="${h}" aria-label="Open ${short(h)}’s match record">Record ${icon('arrow')}</button></header>
    <div class="inbox"><h4>${icon('letter')} ${!from.length&&heard.length?'Public letter from':'Received from'} ${short(k)}</h4>
      ${incoming.map(m=>seal(m,f.r-1)).join('')||empty(received)}
      ${from.length&&heard.length?`<details><summary>Also sent to all houses ${icon('down')}</summary>${heard.map(m=>seal(m,f.r-1)).join('')}</details>`:''}</div>
    <div class="forecast-row"><div><span>Chance of hostility from ${short(k)}</span><strong>${percent(p)}</strong></div>
      <div class="risk-track"><i style="width:${p??0}%"></i></div>
      <small>${p==null?'No forecast filed':result}</small></div>
    <div class="outbox"><h4>${icon('letter')} ${!to.length&&announced.length?'Sent to all houses':'Sent to '+short(k)}</h4>${outgoing.map(m=>seal(m,f.r)).join('')||empty(sent)}
      ${to.length&&announced.length?`<details><summary>Also sent to all houses ${icon('down')}</summary>${announced.map(m=>seal(m,f.r)).join('')}</details>`:''}
      ${broadcast?`<details><summary>Public signal ${icon('down')}</summary>${seal(broadcast,f.r)}</details>`:''}</div>
    <div class="plans"><h4>${icon('scroll')} Orders filed at the same time</h4><ul>${ordered(f,h)}</ul></div>
  </article>`;
}

export function createVoices(state,current,tools){
  let round=0,cursor=0,list=[],running=true,channel=null,chosen=null,timer=0,hover=false,focused=false;
  let resumeLetters=false;
  const currentLine=()=>list[cursor];
  const active=()=>!!el('dispatch')&&state.view==='replay';
  const playing=()=>running&&state.motion&&(!state.paused||resumeLetters)&&!document.hidden&&!el('drawer').open;
  const keyFor=q=>recipient(q)?tie(q.h,recipient(q)):null;
  const readingTime=q=>state.playing?Math.min(7800,5400+q.text.length*13):Math.max(7600,Math.min(12200,2700+q.text.length*48));
  const phase=()=>current().r===last&&(state.orders||state.before);
  function arrangeTimer(){
    clearTimeout(timer);
    if(!active()||!playing()||hover||focused||phase()||list.length<2)return;
    timer=setTimeout(()=>{
      cursor=(cursor+1)%list.length;
      paint(true);arrangeTimer();
    },readingTime(currentLine())/(state.playing?state.speed:1));
  }
  function mapPath(q,fly){
    const svg=el('courier');
    const sender=active()&&q&&!state.before&&!phase()?q.h:null;
    const other=sender&&recipient(q);
    for(const h of houses){
      for(const e of document.querySelectorAll(`.standard[data-house="${h}"],.entrant[data-house="${h}"]`)){
        e.classList.toggle('sending',h===sender);
        e.classList.toggle('receiving',h===other);
      }
    }
    if(!svg)return;
    const key=sender&&other?sender+'-'+other:'';
    if(!fly&&svg.dataset.direction===key)return;
    svg.dataset.direction=key;
    svg.replaceChildren();
    if(!key)return;
    const point=h=>{
      const badge=el('labels').querySelector(`.standard[data-house="${h}"]`);
      return [parseFloat(badge.style.left)*12,parseFloat(badge.style.top)*8];
    };
    const [x,y]=point(sender),[u,v]=point(other);
    const dx=u-x,dy=v-y;
    const bend=(x-600)*dy-(y-360)*dx>=0?.67:-.67;
    const mx=(x+u)/2+dy*bend,my=(y+v)/2-dx*bend;
    const path=`M${x},${y} Q${mx},${my} ${u},${v}`;
    const color=colors[sender];
    svg.innerHTML=`<path class="ink-path" d="${path}"/><path class="ink-route" stroke="${color}" d="${path}"/>
      <g class="packet-seal"><ellipse rx="21" ry="16" fill="#081623" stroke="${color}" stroke-width="2"/>
      <path d="M-11 -7h22V7h-22Z" fill="${color}"/><path d="m-11-7 11 9 11-9" stroke="#081623" stroke-width="2" fill="none"/></g>`;
    const line=svg.querySelector('path'),stamp=svg.querySelector('g');
    const len=line.getTotalLength();
    const pos=t=>{const p=line.getPointAtLength(len*t);return `translate(${p.x}px,${p.y}px) scale(${el('map').clientWidth<525?1.48:1.05})`};
    stamp.style.transform=pos(.5);
    if(fly&&state.motion&&stamp.animate){
      const frames=Array.from({length:49},(_,i)=>({transform:pos(i/48),opacity:Math.min(1,i/6,(48-i)/6)}));
      stamp.animate(frames,{delay:650/(state.playing?state.speed:1),duration:Math.max(1100,3450/(state.playing?state.speed:1)),easing:'ease-in-out',fill:'both'});
    }
  }
  function cancelFlight(){
    const stamp=el('courier')?.querySelector('g');
    for(const a of stamp?.getAnimations()||[])a.cancel();
  }
  function updatePlay(){
    const b=el('dispatch')?.querySelector('[data-voice="toggle"]');
    if(!b)return;
    const on=running&&state.motion&&(!state.paused||resumeLetters);
    b.hidden=!state.motion;
    b.title=on?'Pause the letters':'Cycle through the letters';
    b.setAttribute('aria-label',b.title);
    b.innerHTML=icon(on?'pause':'play');
  }
  function paint(fly){
    const f=current(),q=currentLine(),box=el('dispatch');
    if(!box||!q){mapPath(null,false);return}
    const k=recipient(q);
    box.setAttribute('style','--voice:'+colors[q.h]+';--other:'+(colors[k]||colors.free));
    box.querySelector('.voice-route').innerHTML=person(q.h)+icon('arrow')+(k?person(k):`<span>${audience(q)}</span>`);
    box.querySelector('.voice-count').textContent=(cursor+1)+'/'+list.length;
    const text=box.querySelector('.voice-words');
    text.textContent='“'+q.text+'”';
    const context=box.querySelector('.other-letter'),reply=opposite(q,f);
    const who=k||q.h;
    const timing=reply?reply[1]:'Same round · Order';
    const phrase=reply?'“'+reply[0].text+'”':decisionLine(f,who,k?q.h:null);
    context.classList.toggle('filed',!reply);
    context.style.color=colors[who];
    context.innerHTML=`<b>${short(who)} <small>${timing}</small></b><span>${erase(phrase)}</span>`;
    if(fly&&state.motion&&text.animate)text.animate([{opacity:.5,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:245});
    const label=box.querySelector('.voice-hint');
    label.innerHTML=note(q,f);
    label.title=k?'Each model’s forecast of hostility from the other, made before either letter arrived.':'The same message was visible to all four houses.';
    const go=box.querySelector('[data-voice="talk"]');
    go.innerHTML=(k?'Compare':'Dispatches')+icon(k?'down':'arrow');
    go.title=k?`Compare ${short(q.h)} and ${short(k)} in round ${num(f.r)}`:'Read all dispatches this round';
    go.setAttribute('aria-label',go.title);
    updatePlay();
    const p=keyFor(q);
    if(!chosen&&p&&channel!==p&&el('council').getBoundingClientRect().top>=innerHeight-8){channel=p;renderCouncil()}
    mapPath(q,fly);
    for(const e of document.querySelectorAll('.entrant .seat-plan')){
      const h=e.closest('[data-house]').dataset.house;
      const other=h===q.h?k:h===k?q.h:null;
      const line=decisionLine(f,h,other);
      e.textContent=line;e.title=line;
    }
  }
  function insert(f){
    const node=el('dispatch');
    if(!node)return;
    node.innerHTML=`<div class="voice-header"><div class="voice-route"></div><div class="voice-buttons">
       ${menu('prev','Previous letter or signal','prev')}<span class="voice-count"></span>
       ${menu('next','Next letter or signal','next')}${menu('toggle','Pause the letters','pause')}</div></div>
      <div class="voice-body"><blockquote class="voice-words"></blockquote>${list.map(q=>`<span class="voice-measure" aria-hidden="true">“${erase(q.text)}”</span>`).join('')}</div>
      <div class="other-letter"></div>
      <div class="voice-footer"><span class="voice-hint"></span><button data-voice="talk"></button></div>`;
    node.addEventListener('mouseenter',()=>{hover=true;arrangeTimer()});
    node.addEventListener('mouseleave',()=>{hover=false;arrangeTimer()});
    node.addEventListener('focusin',e=>{focused=e.target.matches(':focus-visible');arrangeTimer()});
    node.addEventListener('focusout',e=>{if(!node.contains(e.relatedTarget)){focused=false;arrangeTimer()}});
  }
  function renderCouncil(){
    const f=current();
    if(!pairs.includes(channel))channel=pairs[0];
    const {a,b,label}=relation(f,channel);
    const channels=pairs.map(pair=>{
      const [h,k]=pair.split('-');
      const n=direct(f,h,k).length+direct(f,k,h).length;
      return `<button data-channel="${pair}" aria-pressed="${channel===pair}">${flag(h)} ${icon('accord')} ${flag(k)}<span aria-label="${count(n,'direct letter')}">${n}</span></button>`;
    });
    const change=`<div class="council-scrub">
      ${glyph('data-council="-1"'+(f.r===1?' disabled':''),'Previous council round','prev')}
      <span>Round ${num(f.r)} / ${num(last)}</span>
      ${glyph('data-council="1"'+(f.r===last?' disabled':''),'Next council round','next')}</div>`;
    el('council').innerHTML=`<div class="council-mast"><div><small>${icon('letter')} Recorded correspondence</small><h2 id="talk-title" tabindex="-1">At the table</h2></div>
      <button class="return-map" data-voice="back">Back to map ↑</button></div>
      <div class="mail-guide"><p class="mail-time">Read what each model received last round, then compare what it predicted, wrote and ordered. Orders and letters were sealed together. A letter could only influence a later round. Numbers beside pairs count direct letters this round.</p>
      <nav class="moments" aria-label="Follow a turning point">${moments.filter(([r])=>r<=last).map(([r,key,title])=>
        `<a href="${address(r,key)}" ${r===f.r&&channel===key?'aria-current="step"':''}><b>${num(r)}</b> ${title} ${icon('arrow')}</a>`).join('')}</nav></div>
      <div class="channels" role="group" aria-label="Choose two correspondents">${channels.join('')}</div>
      <div class="channel-controls">${change}<button data-pair="${channel}">${erase(label)} · History ${icon('arrow')}</button></div>
      <div class="duet">${seat(f,a,b)}${seat(f,b,a)}</div>
      <div class="council-end"><button data-note="letters">${icon('letter')} All dispatches · ${f.letters.length}</button>
      <button data-note="record">Round record ${icon('arrow')}</button>${f.r===5&&last>=8?`<button data-note="exchange">Letters from Skerry ${icon('arrow')}</button>`:''}</div>`;
  }
  function refresh(f){
    hover=false;focused=false;
    const different=round!==f.r;
    if(different){
      list=arrange(f);round=f.r;cursor=0;resumeLetters=false;
      channel=chosen||keyFor(currentLine())||pairs[0];
    }
    if(!chosen&&keyFor(currentLine()))channel=keyFor(currentLine());
    if(active()&&list.length)insert(f);
    renderCouncil();paint(different);arrangeTimer();
  }
  function retouch(){
    if(!state.paused)resumeLetters=false;
    paint(false);updatePlay();arrangeTimer();
    if(!playing())cancelFlight();
  }
  function saveHash(hash){
    if(location.hash!==hash)try{history.replaceState(null,'',hash)}catch{}
  }
  function openLink(){
    if(!location.hash.startsWith('#council'))return;
    const key=pairs.find(pair=>records.some(f=>location.hash===address(f.r,pair)));
    if(!key&&location.hash!=='#council')return;
    const r=key?Number(location.hash.split('-')[1]):round;
    tools.stop();
    chosen=channel=key||channel;
    if(r!==round)tools.go(r,false,false);
    else renderCouncil();
    el('council').scrollIntoView({block:'start',behavior:'instant'});
    el('talk-title').focus({preventScroll:true});
  }
  function click(d){
    if('channel' in d||'council' in d){
      tools.stop();
      if('channel' in d){
        if(!pairs.includes(d.channel))return;
        channel=chosen=d.channel;renderCouncil();
      }else{
        chosen=channel;
        const r=round+Number(d.council);
        if(r>0&&r<=last)tools.go(r);
      }
      saveHash(address(round,channel));
      const row='channel' in d?'[data-channel="'+channel+'"]':'[data-council="'+d.council+'"]:not(:disabled)';
      (document.querySelector(row)||el('talk-title')).focus({preventScroll:true});
      return;
    }
    const op=d.voice;
    if(op==='back'){
      saveHash('#r'+round);
      el('app').scrollIntoView({block:'start',behavior:'instant'});
      el('story').focus({preventScroll:true});
    }else if(op==='talk'||op==='table'){
      tools.stop();
      const key=keyFor(currentLine());
      if(!key&&op==='talk'){tools.report('letters');return}
      channel=chosen=key||channel;renderCouncil();
      saveHash(address(round,channel));
      el('council').scrollIntoView({block:'start',behavior:state.motion?'smooth':'instant'});
      el('talk-title').focus({preventScroll:true});
    }else if(op==='toggle'){
      running=!running||(state.paused&&!resumeLetters);
      resumeLetters=state.paused&&running;focused=false;hover=false;
      updatePlay();arrangeTimer();if(!playing())cancelFlight();
    }else if(op==='next'||op==='prev'){
      if(state.playing)tools.stop();
      running=false;
      cursor=(cursor+(op==='next'?1:-1)+list.length)%list.length;
      paint(true);arrangeTimer();tools.fit();
      el('live').textContent=short(currentLine().h)+' to '+audience(currentLine())+'. '+currentLine().text;
    }
  }
  el('drawer').addEventListener('close',arrangeTimer);
  document.addEventListener('visibilitychange',arrangeTimer);
  return {click,refresh,retouch,arrangeTimer,openLink};
}
