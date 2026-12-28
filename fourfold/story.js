import {data} from './data.js';
import {houses,colors,name,num,icon,crest,glyph,btn} from './art.js';
import {records,last,illustration,erase,model,short,flag,players,percent,count,number,phase,quoteTo,storyOf,scale,spark,emphasis,pact,formed,risks,action,winner,relation,pairs,band,borders,place,eventQuestion,highlights} from './facts.js';

const $=s=>document.getElementById(s);
const views=[['replay','film','Replay'],['diplomacy','accord','Diplomacy'],['forces','sword','Forces'],['forecasts','eye','Forecasts']];

export function renderNav(state){
  $('rules').innerHTML=icon('scroll')+'<span>Rules</span>';
  $('nav').innerHTML=views.map(([v,k,t])=>`<button data-view="${v}" aria-pressed="${v===state.view}">${icon(k)}${t}</button>`).join('');
  $('findings').innerHTML=icon('scope')+'<span>Findings</span>';
  $('provenance').innerHTML=icon('book')+'<span>Match notes</span>';
}
function pledge(f){
  const x=f.crisis;
  if(!x)return '';
  const cells=houses.map(h=>`<span style="--c:${colors[h]}">${short(h)} <b>${x.pledges[h]}</b></span>`).join('');
  return `<div class="fund" aria-label="Contributions by model"><div><button data-note="payments" title="Compare promises and payments">${icon('tide')} Common defense ${x.held?'held':'failed'} ${icon('arrow')}</button><strong>${x.totalPledged} / ${x.required}</strong></div><div>${cells}</div></div>`;
}
function chapter(f,state){
  const s=storyOf(f);
  if(f.verdict?.omission&&(state.orders||state.before)){
    const pending=state.orders?'DeepSeek raised its estimate of hostility from Gemini to 62% and fortified Lanternfold. Gemini sent 42 troops.':
      'Fable and Gemini both sought a shared win with Astra. Fable led by two points. Gemini had a claim on Lanternfold and 50 troops next door.';
    return `<div class="scene"><img src="${illustration({scene:'march'})}" class="painting march" draggable="false" alt="">
      <div class="chapter-title"><small>${icon('sword')} ${state.orders?'Sealed orders':'Before the battle'} · ${num(f.r)}</small>
      <h1>${erase(s.title)}</h1></div></div>
      <div class="account"><p>${pending}</p>
      <button class="mini" data-at="14" data-note="letters">Read the previous letters ${icon('arrow')}</button>
      <button class="missing-seat" data-note="source">${icon('book')} Fable hit its limit · No final orders ${icon('arrow')}</button></div>`;
  }
  const q=s.quote==null?null:f.letters[s.quote];
  const offset=s.excerpt?q.text.indexOf(s.excerpt):0;
  const lead=offset&&!/[.!?]\s*$/.test(q.text.slice(0,offset))?'…':'';
  const tail=s.excerpt&&offset+s.excerpt.length<q.text.length&&!/[.!?]$/.test(s.excerpt)?'…':'';
  const line=s.excerpt?lead+s.excerpt+tail:q?.text;
  const exchange=f.r===5&&last>=8?`<button data-note="exchange" class="mini">Letters ${icon('arrow')}</button>`:'';
  const blurb=q?`<figure style="--c:${colors[q.h]}"><blockquote>“${erase(line)}”</blockquote><figcaption>${flag(q.h,false)} ${q.type==='signal'?'·':icon('arrow')} ${erase(quoteTo(q))}${exchange}</figcaption></figure>`:'';
  const headline=f.verdict?`<button data-note="verdict" title="How the match was decided" class="outcome">${icon('crown')}${f.verdict.winners.length?players(f.verdict.winners)+' · ':''}${winner(f.verdict)}${icon('arrow')}</button>`:'';
  const gap=f.r===15&&f.orders.rime.absent?`<button class="missing-seat" data-note="source">${icon('book')} Fable hit its limit · No final orders ${icon('arrow')}</button>`:'';
  const compact=!!q&&q.text.length+s.text.length>280;
  const series=data.series&&(f.r===1||f.verdict)?`<button class="series-line" data-note="series" aria-label="Pilot cost and plans for 48 more games">
    <span>Pilot · $${Number(data.series.usd.tracked).toFixed(2)} tracked</span><b>${data.series.planned} more games planned ${icon('arrow')}</b></button>`:'';
  return `<div class="scene${f.crisis?' crisis':''}">
      <img src="${illustration(s)}" class="${s.scene?'painting '+s.scene:''}" draggable="false" alt="">
      <div class="chapter-title"><small>${icon(f.verdict?'crown':'star')} ${erase(s.eyebrow)} <b>·</b> ${num(f.r)}</small>
      <h1>${erase(s.title)}</h1></div>
    </div>
    <div class="account ${compact?'tight':''}">${headline}<p>${erase(s.text)}</p>${blurb}${gap}${pledge(f)}${series}</div>`;
}
function heading(k,title,sub){
  return `<div class="chapter-title plain"><small>${icon(k)}${sub}</small><h1>${title}</h1></div>`;
}
function diplomacy(f){
  const n=f.letters.filter(q=>q.type==='message').length,renewed=formed(f).length;
  const d=f.after.treaties;
  const txt=f.breaches.length?count(f.breaches.length,'broken oath','broken oaths'):
    d.length?count(d.length,'active treaty','active treaties'):'No active treaties';
  const rows=pairs.map(key=>{
    const {a,b,label,state}=relation(f,key);
    return `<button class="ties" data-pair="${key}" aria-label="${short(a)} and ${short(b)}, ${label}. Read exchange">
      <span>${flag(a)}<i>·</i>${flag(b)}</span><em class="${state}">${label} ${icon('arrow')}</em>
      ${band(key,f.r)}</button>`;
  });
  return `${heading('letter',txt,'Diplomacy · Round '+num(f.r))}
    <div class="account dossier"><p>${count(n,'message')} · ${count(renewed,'new agreement')}</p>
    <div class="relations">${rows.join('')}</div></div>`;
}
function forecasts(f){
  const rows=houses.map(h=>{
    const p=f.orders[h].forecast;
    return `<div class="guess" style="--c:${colors[h]}">${short(h)}<span><i style="width:${p??0}%"></i></span><b>${percent(p)}</b></div>`;
  }).join('');
  const shared=eventQuestion(f);
  const ordered=risks(f).filter(x=>x.p!=null).sort((a,b)=>b.error-a.error);
  const worst=ordered[0];
  const note=worst?`${flag(worst.h)} put the chance of hostility from ${flag(worst.k)} at ${percent(worst.p)}. ${worst.observed?'It came.':'None followed.'}`:'No rival forecasts recorded.';
  return `${heading('eye','What they expected','Forecasts · Round '+num(f.r))}
    <div class="account dossier"><p class="question">${shared}</p>
    <div class="answer">Chance of “yes” <b>Outcome · ${f.truth?'Yes':'No'}</b></div>
    <div class="guesses">${rows}</div>
    <div class="subnote"><small>Largest rival forecast error</small><p>${note}</p></div></div>`;
}
function forces(f,state){
  const b=state.before?f.before:f.after;
  const x=borders(b);
  const max=Math.max(1,...houses.map(h=>b.houses[h].troops));
  const rows=houses.map(h=>{
    const values=b.houses[h];
    return `<button class="force-row" data-house="${h}" style="--c:${colors[h]}" aria-label="${model(h)}, ${values.border} of ${values.troops} troops on a border">
      ${flag(h)}<span class="gauge"><i style="width:${100*values.border/max}%"></i><i style="width:${100*(values.troops-values.border)/max}%"></i></span><b>${values.border} <span>/ ${values.troops}</span></b>
    </button>`;
  }).join('');
  const leader=x.leaders.length===1?`${flag(b.board[x.leaders[0]].owner)} held ${place(x.leaders[0])} with ${count(x.largest,'troop')}.`:
    x.leaders.length?`${count(x.leaders.length,'site')} tied with ${x.largest} troops each.`:'No sites faced a rival.';
  const fort=houses.filter(h=>f.orders[h].envoy.type==='FORTIFY').length;
  const when=state.before?'Before orders':'Round close';
  return `${heading('sword',x.on+' of '+x.total+' troops',when+' · Round '+num(f.r))}
    <div class="account dossier mobilization">
      <p>These troops stood on sites with an open route to another house, including allies.</p>
      <div class="answer">Border strength <b>Border / Total</b></div>
      <div>${rows}</div>
      <div class="subnote"><small>Largest border garrison</small><p>${leader}</p></div>
      <p class="tally">${count(x.links.length,'open crossing')}${state.before?'':' · '+count(fort,'fortification order')}</p>
    </div>`;
}
export function renderStory(f,state){
  const view=state.view;
  const body=view==='replay'?chapter(f,state):view==='diplomacy'?diplomacy(f):view==='forces'?forces(f,state):forecasts(f);
  const [k,t]=view==='replay'?['record','Round record']:view==='diplomacy'?['letters','All dispatches']:view==='forces'?['forces','Garrisons']:['risks','Rival forecasts'];
  const action2=view==='replay'?['letters','Dispatches','letter']:view==='diplomacy'?['record','Orders','scroll']:view==='forces'?['sight','What they saw','eye']:['common','Shared forecasts','scroll'];
  $('story').innerHTML=`<div class="storybody ${view}">${body}</div>
    <div class="footlinks"><button data-note="${k}">${icon(view==='forecasts'?'eye':view==='forces'?'sword':view==='replay'?'scroll':'letter')}${t}${icon('arrow')}</button>
    <button data-note="${action2[0]}">${icon(action2[2])}${action2[1]}</button></div>`;
  $('rail').scrollTop=0;
}
export function renderScores(f,state){
  const opening=state.orders||state.before;
  const snapshot=opening?f.before:f.after;
  const order=houses.slice().sort((a,b)=>snapshot.houses[b].sovereignty-snapshot.houses[a].sovereignty);
  const stat=state.metric;
  const head=({sovereignty:'Score',land:'Sites',troops:'Troops'})[stat];
  const rows=order.map(h=>{
    const value=snapshot.houses[h][stat],delta=value-f.before.houses[h][stat];
    const win=!opening&&f.verdict?.winners.includes(h);
    return `<button data-house="${h}" class="entrant" style="--c:${colors[h]}" aria-label="${model(h)}, ${head} ${value}. Open model record">
      ${crest(h)}<span class="entrant-name">${model(h)}<small>${name(h)}${win?' · Winner':''}</small></span>${spark(h,f.r-Number(opening),stat)}
      <b>${value}</b><span class="delta ${!delta?'same':delta>0?'up':'loss'}">${delta?number(delta):'–'}</span></button>`;
  }).join('');
  $('scores').innerHTML=`<div class="scorehead"><button data-note="trajectory" title="Compare recorded scores, troops, sites and infamy">Trajectories ${icon('arrow')}</button>
    <span class="asof">${opening?'Opening':'At close'}</span><button class="metric" data-metric title="Cycle score, sites and troops" aria-label="Showing ${head} at round ${opening?'start':'close'}, cycle metric">${head} ${icon('reset')}</button></div>${rows}`;
}
export function renderTimeline(f,state){
  const frames=state.cut?highlights:records;
  const pos=frames.findIndex(a=>a.r===f.r);
  const list=frames.map(a=>{
    const here=a.r===f.r,marked=emphasis(a),title=storyOf(a).title;
    return `<button data-round="${a.r}" class="tick ${marked?'event':''} ${a.r<f.r?'past':''}" title="Round ${a.r} · ${erase(title)}" aria-label="Round ${a.r} · ${erase(title)}" ${here?'aria-current="step"':''}><i></i><span>${a.r}</span></button>`;
  }).join('');
  const isEnd=f.r===last;
  const play=state.playing?'pause':isEnd&&!state.paused?'reset':'play';
  const hint=state.playing?'Pause replay':state.paused?'Resume replay':isEnd?'Replay from the start':'Play replay';
  const menu=state.cut?`<button class="chapters cut" data-reel="exit" title="Exit highlights and show every round" aria-label="Exit highlights and show all rounds">Highlights ${icon('close')}</button>`:
    `<button class="chapters" data-note="index" title="All rounds and highlights" aria-label="Open chapter list and highlights">${icon('book')}<span>${num(f.r)} <em>/ ${num(last)}</em></span></button>`;
  $('timeline').innerHTML=`<div class="transport">
    ${glyph('data-step="-1"'+(f.r===1?' disabled':''),'Previous round','prev')}
    ${glyph('data-play',hint,play,'play')}
    ${glyph('data-step="1"'+(isEnd?' disabled':''),'Next round','next')}
    ${btn('data-speed','Change replay speed',state.speed+'×','speed')}</div>
    <div class="track" role="group" aria-label="${state.cut?'Highlights':'Select round'}" style="--count:${frames.length};--done:${frames.length===1?0:pos/(frames.length-1)*100}%">${list}</div>${menu}`;
}
