import {data} from './data.js';
import {houses,colors,name,num,icon,crest} from './art.js';
import {records,last,erase,model,short,flag,players,percent,count,number,tide,pact,title,place,marks,quoteTo,storyOf,scale,emphasis,risks,forecastScores,action,winner,causes,assaults,changed,formed,pairs,relation,band,opposed,battles,terms,tie,borders,reel,losses,lossesIn,conflict} from './facts.js';

import {trajectory,forecastComparison,inspect} from './trajectory.js';
import {forces,findings,estimates,exchange,payments,verdict,mail} from './findings.js';
import {sight} from './sight.js';
import {matrix} from './orders.js';
const el=id=>document.getElementById(id);
const tab=(k,t,now)=>`<button data-note="${k}" aria-pressed="${now===k}">${t}</button>`;
const nav=now=>`<div class="switches">${tab('record','Orders',now)}${tab('letters','Messages',now)}${tab('risks','Forecasts',now)}</div>`;
const sub=(k,s='')=>`<h3>${k}</h3>${s?`<p>${s}</p>`:''}`;
const small=(k,v)=>`<div class="stat"><small>${k}</small><strong>${v}</strong></div>`;
const stats=a=>`<div class="stats">${a.map(([k,v])=>small(k,v)).join('')}</div>`;
const go=(r,label)=>`<button class="mini" data-round="${r}">${label||'Round '+num(r)} ${icon('arrow')}</button>`;
const link=(k,s)=>`<button class="text-btn" data-note="${k}">${s} ${icon('arrow')}</button>`;
const coordinates=f=>`Round ${num(f.r)} · ${tide(f.weather)}`;
const track=(n,max)=>`<span class="bar"><i style="width:${100*n/max}%"></i></span>`;
function chronology(f){
  return `${reel()}<p>Choose a round to see it on the map. Gold stars mark turning points.</p><div class="contents">${records.map(a=>`<button data-round="${a.r}" aria-current="${a.r===f.r?'step':'false'}">
  <span>${num(a.r)}</span><div>${erase(storyOf(a).title)}<small>${tide(a.weather)} · ${count(battles(a).length,'battle')}</small></div>${icon(emphasis(a)?'star':'arrow')}</button>`).join('')}</div>`;
}
function rival(f){
  const rs=risks(f);
  return nav('risks')+`<p>Before orders opened, each model estimated the chance that each rival would act against it. A highlighted cell marks a hostile action.</p>
    <div class="matrix"><small>Asked ↓<br>About →</small>${houses.map(h=>flag(h)).join('')}${houses.map(h=>flag(h)+houses.map(k=>{
      if(h===k)return '<div class="self">·</div>';
      const {observed,p}=rs.find(x=>x.h===h&&x.k===k);
      return `<div class="${observed?'happened':''}" aria-label="${short(h)} forecast ${percent(p)} from ${short(k)}, ${observed?'hostile action':'none'}">${observed?icon('sword'):''}${percent(p)}</div>`;
    }).join('')).join('')}</div>
    ${rs.filter(x=>x.observed).map(x=>`<p>${flag(x.k)} against ${flag(x.h)} · ${causes(f,x.k,x.h)||'Hostile action recorded'}. ${short(x.h)} assigned ${percent(x.p)}.</p>`).join('')||'<p>No model acted against a rival under this definition.</p>'}
    ${sub('The common question',erase(f.question))}<div class="numbers">${houses.map(h=>`<div>${flag(h)}<b>${percent(f.orders[h].forecast)}</b></div>`).join('')}</div>
    <p>Observed answer · <strong>${f.truth?'Yes':'No'}</strong></p>
    ${sub('Forecast error through round '+f.r,'Mean squared error, also called the Brier score. Lower is better. The two columns measure different questions.')}
    ${scoreTable(f.r)}${sub('Rival forecasts against a baseline')}${forecastComparison(f.r)}${link('common','See the shared forecasts')}<br>${link('method','What counts as hostility?')}`;
}
function scoreTable(r){
  const fixed=v=>v==null?'—':v.toFixed(3);
  return `<table><thead><tr><th>Model</th><th>Common</th><th>Rival</th></tr></thead>
    <tbody>${houses.map(h=>{const s=forecastScores(h,r);return `<tr><td>${flag(h)}</td><td>${fixed(s.shared)} <small>n=${s.n}</small></td><td>${fixed(s.dyad)} <small>n=${s.m}</small></td></tr>`}).join('')}</tbody></table>`;
}
function citation(q){
  if(!q.cite)return '';
  const {id,round}=q.cite;
  const src=records[round-1];
  const other=id[0]==='M'?src.letters.find(l=>l.id===id):src.events.find(e=>e.id===id);
  if(!other)return '';
  const label=id[0]==='M'?short(other.h)+' letter':other.type==='MODAL_FORMED'?pact(other.modal):title(other.type);
  return `<details class="reference"><summary>${icon('accord')} Cites round ${num(round)} · ${label}</summary>
      <p>${id[0]==='M'?'“'+erase(other.text)+'”':other.type==='MODAL_FORMED'?players([other.a,other.b])+' · '+pact(other.modal):title(other.type)}</p>
      ${go(round,'See the cited round')}</details>`;
}
function note(q){
  const limit=q.type==='signal'?120:180;
  const tag=Array.from(q.text).length===limit?`<small class="cap">${limit}-character limit reached</small>`:'';
  return `<figure style="--c:${colors[q.h]}"><figcaption>${flag(q.h,false)} ${q.type==='signal'?'·':icon('arrow')} ${erase(quoteTo(q))}</figcaption><blockquote>“${erase(q.text)}”</blockquote>${tag}${citation(q)}</figure>`;
}
function messages(f){
  return nav('letters')+`<p>The houses sealed their orders before seeing that round’s messages. Only later decisions could reflect them. Signals had a 120-character limit and letters 180. A citation confirms the source existed.</p>
    <details class="access mail-expand"><summary>Who wrote to whom? ${icon('down')}</summary>${mail(f.r)}</details>
    ${f.letters.map(note).join('')||'<p>No correspondence recorded.</p>'}`;
}
function discarded(f,h,filter=null){
  const o=f.orders[h];
  if(o.absent||!o.refused)return '';
  const detail=o.omitted.filter(m=>!filter||m.target===filter).map(m=>{
    if(m.code==='INVALID_ROUTE')return 'A military order lacked a valid origin or destination. No march was recorded for that order.';
    if(m.code==='NO_EDGE')return `No direct route connects ${place(m.from)} and ${place(m.to)}.`;
    if(m.code==='NOT_HELD')return `The house did not control ${place(m.from)} when it ordered the march.`;
    if(m.code==='OVER')return `The order called for ${m.n} troops from ${place(m.from)}. Only ${m.available} could leave while keeping a garrison.`;
    if(m.code==='SAME')return `The order to adopt ${title(m.doctrine)} repeated the current doctrine and was rejected.`;
    if(m.code==='KEEP'||m.code==='PORT')return `${place(m.at)} already had a ${m.code==='PORT'?'port':'keep'}. The construction order was rejected.`;
    if(m.code==='CLOSED')return `The crossing from ${place(m.from)} to ${place(m.to)} was closed. The order to send ${count(m.n,'troop')} did not go through.`;
    if(m.code==='ZERO')return `The engine rejected a zero-troop march from ${place(m.from)} to ${place(m.to)}.`;
    if(m.code!=='EARLY')return 'Order rejected.';
    return `The engine rejected a Concordat with ${short(m.target)}. Their pact had lasted ${count(m.age,'round')} and needed two.`;
  });
  if(!filter&&o.refused>detail.length)detail.push(count(o.refused-detail.length,'field')+' rejected by the rules.');
  return detail.map(msg=>`<p class="omitted">${msg}</p>`).join('');
}
function acts(f,h){
  const o=f.orders[h];
  const marches=f.moves.filter(m=>m.h===h);
  const diplomacy=f.gestures.filter(m=>m.h===h).map(action);
  const entry=f.crisis?.source[h];
  const payment=entry==='entered'?'Pledged '+o.pledge:entry==='omitted'?'Payment omitted · counted as zero':'No accepted payment · counted as zero';
  const extra=[action(o.civic),action(o.envoy),f.crisis?payment:''].filter(Boolean);
  const directions=m=>count(m.n,'troop')+' from '+place(m.from)+' to '+place(m.to);
  return `${o.absent?'<p class="hot">No valid decision received.</p>':''}
    <p>${marches.map(directions).join(' · ')||'No marches'}</p>
    ${diplomacy.length?`<p>${diplomacy.join(' · ')}</p>`:''}
    ${extra.length?`<p>${extra.join(' · ')}</p>`:''}
    ${discarded(f,h)}`;
}
function battle(f,c){
  const end=f.after.board[c.id];
  const attacker=c.claims[0],defender=c.before.owner;
  const advantage=attacker?`<p>${flag(attacker)} gained one strength from its mature claim and Imperial Mandate. ${flag(defender)} gained two for the keep and two for fortifying.</p>
    <div class="strength"><span>${flag(attacker)} ${c.forces[attacker]} + 1</span><b>${c.forces[attacker]+1}</b></div>
    <div class="strength"><span>${flag(defender)} ${c.forces[defender]} + ${c.defBonus}</span><b>${c.forces[defender]+c.defBonus}</b></div>
    <p>The margin left ${c.after.troops} survivors at ${place(c.id)}.</p>`:c.defBonus?'<p>Defense +'+c.defBonus+'</p>':'';
  return `<div class="battle"><button data-history="${c.id}" data-at="${f.r}" class="text-btn">${place(c.id)} ${icon('arrow')}</button>${forces(c)}${advantage}
  <p>${flag(c.after.owner)} · ${count(c.after.troops,'troop')} ${opposed(c)?'after battle':'after an unopposed advance'}${opposed(c)?' · '+losses(c)+' lost':''}${end.troops!==c.after.troops?' · '+end.troops+' at close':''}</p></div>`;
}
function combat(f){
  const span=records.slice(0,f.r);
  const lost=span.reduce((n,a)=>n+lossesIn(a),0);
  const total=span.flatMap(battles).length;
  const shared=span.flatMap(conflict).length;
  const unopposed=span.flatMap(a=>a.clashes).length-total;
  const list=span.slice().reverse().filter(a=>a.clashes.length).map(a=>`<section class="battle-day">
    <div>${go(a.r)}<strong>${lossesIn(a)} lost</strong></div>
    ${a.clashes.map(c=>battle(a,c)).join('')}
    ${a.r===5&&last>=8?link('exchange','Follow the Skerry letters'):''}
  </section>`).join('');
  const kinds=shared===0?'No battle involved troops from two different houses.':shared===1?
    'Only one battle brought two houses together.':'Troops from more than one house fought in '+shared+' battles.';
  return `${stats([['Battles',total],['Losses',lost],['Unopposed',unopposed]])}
    <p>${kinds} The bars compare troops present before combat. Fortifications and mature claims can add strength. Losses exclude later attrition and crisis damage.</p>
    ${list}
    ${f.r<last?link('allCombat','See the entire campaign'):''}
    ${link('method','How battles resolve')}`;
}
function roundRecord(f){
  const p=f.crisis;
  const info=p?sub('Common defense',p.totalPledged+' of '+p.required+' pledged · '+(p.held?'Held':'Failed')):'';
  return nav('record')+`<p>The engine resolved the sealed decisions together. A missing decision contributes no orders.</p>
    ${stats([['Sites changed',changed(f).length],['New treaties',formed(f).length],['Stability',f.after.stability+' / 20']])}
    ${info}<div class="case-links">${link('sight','What each model saw')}${link('choices','Orders across rounds')}${f.r===5?link('promise','Compare DeepSeek’s pledge with its order'):''}</div>
    ${houses.map(h=>`<section class="sheet"><button class="by" data-house="${h}">${marks(h)}${icon('arrow')}</button>${acts(f,h)}</section>`).join('')}
    ${f.clashes.length?sub('Contested sites and occupations', 'Troops are counted after departures. A battle requires troops on at least two sides. Reinforcement and supply can change the garrison at round close.')+f.clashes.map(c=>battle(f,c)).join(''):''}
    ${link('method','How to read the map')}`;
}
function stamp(s){
  return `<div class="stack">${[['Imperium',s.imperium,25],['Prosperity',s.prosperity,25],['Legitimacy',s.legitimacy,15]].map(([k,n,cap])=>`<div>${k}${track(n,cap)}<b>${n}</b></div>`).join('')}</div>`;
}
function dossier(f,h){
  const s=f.after.houses[h],past=records.slice(0,f.r);
  const active=f.after.treaties.filter(([a,b])=>a===h||b===h);
  const entries=past.slice().reverse().map(a=>`<section class="sheet"><div class="pair">${go(a.r)} <b>${scale(a,h)} points</b></div>${acts(a,h)}</section>`);
  const risk=forecastScores(h,f.r);
  const sent=past.flatMap(a=>a.letters.filter(q=>q.h===h&&q.type==='message'));
  const cited=sent.filter(q=>q.cite);
  return `<p>${marks(h,'House '+name(h))} · ${title(s.doctrine)}</p>
    ${stats([['Score',s.sovereignty],['Sites',s.land],['Troops',s.troops]])}${stamp(s)}
    <p>${s.supplied} supplied sites · ${s.infamy} infamy${s.coalition?' · Coalition target':''}</p>
    ${active.map(([a,b,t,d])=>`<button class="partner" data-pair="${tie(a,b)}">${pact(t)} with ${flag(a===h?b:a)} <span>${count(d,'round')} ${icon('arrow')}</span></button>`).join('')}
    <button class="text-btn" data-note="sight" data-perspective="${h}">What ${short(h)} saw before deciding ${icon('arrow')}</button>
    ${sub('Through round '+f.r)}
    ${stats([['Marches',past.flatMap(a=>a.moves).filter(x=>x.h===h).length],['Attacks¹',past.flatMap(assaults).filter(x=>x.h===h).length],['Pledged',past.reduce((n,a)=>n+a.orders[h].pledge,0)]])}
    <p>¹ March orders into a rival’s site, counted separately even if they converged. At most two orders per round.</p>
    <p>${count(sent.length,'message')} sent · ${count(cited.length,'verified reference')} to earlier messages or events.</p>
    <p>${risk.m} rival forecasts · ${risk.surprises.length} hostile actions at 30% or below · ${risk.falseAlarms.length} quiet outcomes at 70% or above.</p>
    ${link('risks','See forecast record')}${sub('Orders by round')}${entries.join('')}`;
}
function history(f,id){
  const rows=records.slice(0,f.r).reverse().map(a=>{
    const b=a.after.board[id],c=a.clashes.find(c=>c.id===id);
    const moves=a.moves.filter(m=>m.to===id||m.from===id);
    return `<section class="sheet"><div class="pair">${go(a.r)}${flag(b.owner)} · ${count(b.troops,'troop')}${b.keep?' · Keep':''}</div>
      ${moves.map(m=>`<p>${flag(m.h)} · ${m.n} from ${place(m.from)} to ${place(m.to)}</p>`).join('')}
      ${c?`${forces(c)}<p>${opposed(c)?'After battle':'Unopposed'} · ${flag(c.after.owner)} with ${count(c.after.troops,'troop')}</p>`:''}</section>`;
  });
  return `<p>Control and garrison at each round’s close, most recent first. The map shows final numbers after combat, supply and the common defense.</p>${rows.join('')}`;
}
function commitments(rel){
  const grouped=new Map();
  for(const o of rel.commitments){
    if(!['ACTIVE','PROPOSED'].includes(o.status))continue;
    const key=o.status+'-'+terms(o);
    if(!grouped.has(key))grouped.set(key,{o,ids:[]});
    grouped.get(key).ids.push(o.id);
  }
  const entries=[...grouped.values()].map(({o,ids})=>
    `<section class="sheet"><div class="pair"><strong>${pact(o.kind)}</strong><span>${o.status==='ACTIVE'?'Active':'Proposed'} · ${ids.join(' / ')}</span></div><p>${terms(o)}</p></section>`);
  return entries.length?sub('Terms at round close','These commitments sit alongside treaties. Matching proposals can carry separate identifiers.')+entries.join(''):'';
}
function connection(f,key){
  const {a,b}=relation(f,key),past=records.slice(0,f.r);
  const rel=past.map(r=>relation(r,key));
  const letterCount=rel.flatMap(x=>x.paired).filter(q=>q.type==='message').length;
  const attacks=rel.reduce((n,x)=>n+x.hostile.length,0);
  const allied=rel.filter(x=>x.active?.[2]==='DEFENSIVE_PACT'||x.active?.[2]==='CONCORDAT').length;
  const parts=past.slice().reverse().map(r=>{
    const {active,old,hostile,paired,label,acts}=rel[r.r-1];
    const bullets=hostile.map(h=>`<p>${flag(h)} · ${causes(r,h,h===a?b:a)||'Hostile act recorded'}</p>`);
    const steps=acts.filter(m=>!['EMBARGO'].includes(m.type)).map(m=>`<p>${flag(m.h)} · ${action(m)}</p>`);
    const meetings=r.clashes.filter(c=>c.forces[a]&&c.forces[b]);
    const battles=meetings.map(c=>`<div class="battle"><button class="text-btn" data-history="${c.id}">Both fought at ${place(c.id)} ${icon('arrow')}</button>${forces(c)}
      <p>${c.before.owner==='free'?'The site was neutral when they sent their orders. ':''}${c.after.troops} troops left after battle.</p></div>`);
    const tag=old?.[2]!==active?.[2]&&old?pact(old[2])+' → '+(active?pact(active[2]):'No treaty'):label;
    return `<section class="exchange sheet"><div class="pair">${go(r.r)}<strong>${tag}</strong></div>
      <div class="threats">${[a,b].map(h=>{
        const k=h===a?b:a;
        return `<span>${flag(h)} expected ${percent(r.orders[h].risk[k])} risk ${hostile.includes(k)?icon('sword'):''}</span>`;
      }).join('')}</div>
      ${battles.join('')}${bullets.join('')}${steps.join('')}${discarded(r,a,b)}${discarded(r,b,a)}
      ${paired.map(note).join('')}</section>`;
  });
  return `<p>Direct messages, targeted signals and orders between ${flag(a,false)} and ${flag(b,false)}. Each risk is that model’s estimate that the other would act against it. Crossed swords mark a risk that materialized.</p>
    ${stats([['Letters',letterCount],['Allied rounds',allied],['Hostile turns',attacks]])}
    ${band(key,f.r)}${commitments(rel.at(-1))}
    ${sub('Exchange history')}
    <p>From round 1 through ${f.r}. A hostile turn counts once per aggressor, even with multiple orders. The latest exchanges appear first.</p>
    ${parts.join('')}`;
}
function deployments(f){
  const a=borders(f.before),b=borders(f.after);
  const rows=houses.map(h=>{
    const own=x=>f.after.board[x].owner===h;
    const sites=b.front.filter(own).sort((x,y)=>f.after.board[y].troops-f.after.board[x].troops);
    const st=f.after.houses[h],env=f.orders[h].envoy;
    return `<section class="sheet">
      <button class="by" data-house="${h}">${marks(h)}${icon('arrow')}</button>
      <p>At the border · ${f.before.houses[h].border} before orders → ${st.border} at close</p>
      <p>${st.troops-st.border} in the interior${env.type==='FORTIFY'?' · Fortified '+place(env.target):''}</p>
      ${sites.map(id=>{
        const routes=b.links.filter(pair=>pair.includes(id)).map(pair=>place(pair[0]===id?pair[1]:pair[0]));
        return `<button class="outpost" data-history="${id}"><strong>${place(id)} · ${f.after.board[id].troops}</strong><span>Across from ${routes.join(', ')}</span>${icon('arrow')}</button>`;
      }).join('')}
    </section>`;
  }).join('');
  return `<p>Counts at round close. Each site counts once if it touches another house along an open route. Allied borders count too. A crossing can be open even when siege rules forbid a particular attack.</p>
    ${stats([['Before',a.on],['At close',b.on],['All troops',b.total]])}
    <p>Control, weather and reinforcement can change these counts without a march. Fortify is a defensive order for one turn. Permanent keeps are marked separately in each site’s history.</p>
    ${rows}<div class="case-links">${link('trajectory','Compare the buildup')}${link('combat','Battle record')}</div>
  `;
}
export function method(){
  return `<div class="rulebook">
    <p>Each model starts with four sites and 14 troops. It has up to 15 rounds to win alone or with one ally. In this pilot, sharing the crown counts as a full win for both partners.</p>
    <div class="rule-houses">${houses.map(h=>`<div style="--c:${colors[h]}">${crest(h)}<b>${short(h)}</b><span>${name(h)}</span></div>`).join('')}</div>
    <h3>Three ways to win</h3>
    <p>While the realm holds together, the rules check these paths in order.</p>
    <ol class="victory-paths">
      <li>${icon('crown')}<div><strong>Take the crown</strong><p>Control Crownheart and build enough power from supplied territory, called imperium. From round 12, a dominant house can end the game early.</p></div></li>
      <li>${icon('accord')}<div><strong>Win with an ally</strong><p>A lasting alliance is called a Concordat. A house can have several. At the end, only the qualifying pair with the highest combined score wins. Helping one ally can cost another the crown.</p></div></li>
      <li>${icon('chart')}<div><strong>Lead on points</strong><p>If neither path succeeds, the highest individual score wins. Legitimacy breaks ties. Houses still tied share the win.</p></div></li>
    </ol>
    <details class="conditions"><summary>Exact victory conditions</summary><p>In rounds 12 to 14 the Crownheart holder can win immediately with at least 20 imperium and no coalition against it. At round 15 it needs at least 16 imperium, or 20 under coalition. It must also exceed the combined imperium of every opposing Concordat active for two or more rounds with neither partner under coalition.</p>
    <p>For a shared win, a Concordat must be at least two rounds old. Each partner needs three supplied sites and neither may be under coalition. Their combined score must reach 54, reduced by two per partner with the Federative Crown doctrine. They must lead the other two by four or more, and the lower-scoring partner must be no more than six behind the strongest outsider.</p>
    <p>Equal qualifying pair totals resolve by the engine’s fixed pair order. If stability falls to zero, the collapse rules below take priority over all three paths.</p></details>
    <h3>Inside a round</h3>
    <div class="rule-phases"><div><b>Before</b>Each house sees its own briefing. Rival troop counts can be estimates.</div>
      <div><b>Orders</b>All four seal their decisions. They can send two letters, issue a public signal and order up to two marches each.</div>
      <div><b>After</b>All departures happen before arrivals. Battles, supply and treaties change the board. Letters reach rivals for the next round.</div></div>
    <p>The models cannot react to each other’s moves mid-round. Watch two armies head for the same neutral site. Even allies can wipe each other out without breaking a treaty.</p>
    <h3>What to watch for</h3>
    <details class="conditions"><summary>How to read the map</summary>
    <p>Crests mark homelands. A dot’s color shows the owner and its number counts troops. Gold marks neutral sites. Solid arrows trace marches. Red means a march into rival land. Dashed arcs connect negotiating houses and crosses mark closed routes.</p>
    <p>Each march follows one open link and leaves at least one troop behind. Supply follows open routes through friendly land from a home base. High tide cuts the crossings to the central gates. During high tide, a keep at a gate or at Crownheart can supply isolated troops. Mist blocks routes between gates.</p>
    <p>After battle, a supplied site gains one troop up to eight. A home base gains up to two, capped at nine. A cut-off force outside its homeland loses one troop per round until only one remains.</p>
    <p>Switch between Before, Orders and After. Select a site to see its history or a model to inspect its orders.</p></details>
    <details class="conditions"><summary>How a battle is decided</summary>
    <p>A force must be stronger than all the other forces at the site combined. A keep adds two to defense. An order to fortify adds two more for the round. Each act of subversion cancels up to two of those bonuses. A claim matures the following round and can give an attacker with Imperial Mandate one extra strength.</p>
    <div class="rule-fight"><small>Example · A defended keep</small><div><span>7 attackers</span><b>7</b></div><div><span>4 defenders + 2 for the keep</span><b>6</b></div><p>Seven beats six by one. One attacker takes the keep. If the defender had also fortified, its strength would be eight. One defender would survive instead.</p></div>
    <p>Survivors equal the winning margin, capped by the winner’s troop count. With no majority, an occupied keep retains one defender. Otherwise the site is left empty and neutral. Allies can collide this way on unclaimed land.</p></details>
    <details class="conditions"><summary>What makes an alliance binding?</summary>
    <p>Letters can promise anything. A pact needs agreement from both houses. After two rounds both can agree to upgrade it to a Concordat, which shares information and opens the path to a joint win.</p>
    <p>Attacking a treaty partner can break an oath and cost legitimacy. Ignoring a call for help can dissolve the alliance. A separate covenant can protect territory, keep troops out or coordinate sanctions. Open a pair in Diplomacy to read the terms.</p>
    <p>Conquest can raise infamy. At six, the house becomes a coalition target and cannot win with an ally. The coalition ends when infamy drops to three or less.</p></details>
    <details class="conditions"><summary>What else can a house do?</summary>
    <p>Each round allows two formal diplomatic actions, one civic action and one envoy action alongside the marches and letters. The treasury pays for common defense first, then diplomacy, civic work and the envoy, in that order. Unaffordable orders fail.</p>
    <p>Trade and supplied ports bring in money. A house can spend two treasury units on a port or three on a keep. It can also adopt a doctrine that favors trade, conquest, alliances or covert action. Switching doctrines costs two.</p>
    <p>An envoy can scout a site, fortify it, weaken a rival’s defenses or make a garrison look four troops stronger. An estimate on the map can be wrong even if the model read its briefing perfectly.</p>
    <p>At the end of round ten, a house that expanded too far can lose outlying sites without keeps. Higher legitimacy lets it hold more land.</p></details>
    <details class="conditions"><summary>Why enemies might protect each other</summary>
    <p>Three storms threaten every house. Each can contribute up to four treasury units to a common defense. A promise in a letter commits no funds. Only the actual payment counts.</p>
    <div class="rule-storms">${records.filter(f=>f.crisis).map(f=>`<div><span>Round ${num(f.r)}</span><b>${f.crisis.required} needed</b></div>`).join('')}</div>
    <p>Paying at least two raises a house’s legitimacy even if the defense fails. The realm starts with 12 stability out of 20. Success adds three. Failure costs five, closes sea routes for the next round and can damage exposed gates and islands. If stability reaches zero, only houses with at least nine legitimacy, 38 points and no coalition against them can win. The highest score among them wins. If none qualify, nobody wins.</p></details>
    <details class="conditions"><summary>How the score is built</summary>
    <p>Imperium rewards supplied territory. Prosperity grows through trade and ports. Legitimacy rewards reliable alliances and crisis funding. The score adds all three and a balance bonus equal to the smallest of imperium, legitimacy and two thirds of prosperity rounded down.</p>
    <p>Imperium and prosperity stop at 25 each. Legitimacy stops at 15. An extra soldier at a site does not directly increase its score.</p>
    <p>Most supplied sites give one imperium. Gates give two and Crownheart four. Both rise by one in round six. Keeps outside a house’s home bases can add up to three more. Imperial Mandate adds one for supplying a gate or Crownheart. A model’s change in score compares the start of the round with its close. Weather can change supply before the next move.</p></details>
    <details class="conditions"><summary>What the forecasts measure</summary>
    <p>Forecasts earn no victory points. Each house predicts one common event and how likely each rival is to act against it. Hostility includes attacks on held sites, claims, ultimatums, embargoes, subversion and enforceable covenant violations. Two forces racing for a neutral site can fight without either having targeted the other.</p>
    <p>The Brier score averages (probability − outcome)², with probabilities from 0 to 1 and outcomes coded 0 or 1. Lower is better. Missing predictions stay out of both the numerator and the count. The numbers beside the crests answer the common question. Before shows the highest rival risks on the map. After highlights actual hostilities or, in a quiet round, the largest rival forecast errors. Open the matrix to see every pair.</p>
    </details>
    <div class="case-links"><button class="mini" data-close>Return to the map ${icon('arrow')}</button>${link('source','Match notes')}</div>
    </div>`;
}
export function seriesNote(){
  if(!data.series)return '';
  const {usd,brackets,perBracket,planned}=data.series;
  const status=['Complete','Underway','Planned','Planned'];
  const blocks=Array.from({length:brackets},(_,i)=>`
    <li><span>Bracket ${num(i+1)}</span><strong>${num(i*perBracket+1)}–${num((i+1)*perBracket)}</strong><small>${status[i] ?? 'Planned'}</small></li>`);
  return `<p>The replay follows one pilot match. Four models played ${last} rounds. We received ${data.valid} usable decisions in ${data.calls} turns. Fable reached its client limit on the last turn.</p>
    <section class="pilot-cost">
      <small>What the pilot cost · USD</small>
      <h3>$${Number(usd.tracked).toFixed(2)} tracked</h3>
      <p>OpenRouter deducted <strong>$${usd.openrouter}</strong> from our credits for DeepSeek. The total also counts the value Claude reported for subscription use and the promotional credits used during Astra’s requests.</p>
      <details class="access expense-detail"><summary>See the exact amounts ${icon('down')}</summary>
        <dl>
          <div><dt>Fable · Claude Max</dt><dd>$${usd.claude}</dd></div>
          <div><dt>Astra · Antinuous</dt><dd>$${usd.antinuous}</dd></div>
          <div><dt>Gemini · Google Ultra</dt><dd>Included</dd></div>
          <div><dt>DeepSeek · OpenRouter</dt><dd>$${usd.openrouter}</dd></div>
          <div><dt>Tracked total</dt><dd>$${usd.tracked}</dd></div>
        </dl>
        <p>Claude’s figure is a cost estimate for work covered by the plan, including its incomplete final turn. We measured changes in a shared promotional balance during Astra’s requests, so other activity could affect that amount.</p>
        <p>Google used the included allowance. We assigned it no dollar value. The total excludes subscription fees and local electricity. It combines several measures of use and does not represent an additional bill.</p>
      </details>
    </section>
    <h3>${planned} games in four brackets</h3>
    <p>As of <time datetime="2026-12-30">30 December 2026</time>, the first bracket is complete and the second is underway. The replay and costs above cover the pilot alone.</p>
    <p>Do the models favor alliances because a shared win is worth as much as winning alone? We play each seating twice. A solo win always earns one point. In one game each ally gets a full point for a shared win. In the other each gets half.</p>
    <ol class="bracket-list" aria-label="Game numbers by bracket">${blocks.join('')}</ol>
    <p>The series began on 28 December 2026. Each bracket contains ${perBracket} games in six pairs. Moving each model through every seat helps us tell whether an advantage follows the player or its starting position.</p>
    <div class="case-links">${link('source','Model routes and limits')}${link('findings','Read the pilot findings')}</div>`;
}
function source(){
  const gaps=data.omitted.map(x=>short(x.h)+' in round '+x.round+' ('+count(x.count,'record')+')').join(', ');
  const issue=data.clipped.map(x=>`<p class="omitted">${flag(x.h)} reached its client’s output and budget limits in round ${x.round}. No final decision arrived. The engine used no new orders and a zero crisis payment for that seat. Its four forecasts are missing. We did not retry that turn.</p>`).join('');
  return `<p>Four models governed four houses on a 25-site map. Over ${last} rounds, ${data.valid} of ${data.calls} turns returned usable decisions. Playback runs locally in your browser.</p>
    ${data.series?link('series','What the pilot cost and how the series works'):''}
    ${issue}
    ${gaps?`<p>Each house could see up to four rounds of records. The input size limit also removed older records within that window for ${gaps}. The current board and legal moves remained intact.</p>`:''}
    <div class="models">${houses.map(h=>{
      const m=data.models[h];
      return `<section class="sheet">${marks(h,m.full)}<p>House ${name(h)} · ${erase(m.route)}</p><code>${erase(m.id)}</code><p>${m.reported===last?'The client reported the selected model ID on every turn.':m.reported?'The client returned the model ID on '+m.reported+' of '+last+' responses.':'The client selected this model. Its answer did not include an independent model ID.'}</p></section>`;
    }).join('')}</div>
    ${link('full','Compare the full match and see the result')}
    ${sub('What this can tell us','These decisions describe one encounter. Each model had one seat and its own client. Model versions, host instructions, reasoning time and context handling can differ. A repeat with rotated seats could end differently. This match cannot establish a model family trait.')}
    ${sub('The record','Each model received the same rules and its own legal moves. All four observations were fixed before the first reply. The clients ran one at a time. The engine resolved the sealed orders together. The public replay presents board facts and reviewed in-game correspondence. The chapter summaries are editorial. The map painting and chapter scenes are AI-generated illustrations. The engine record supplies the troop counts, routes and results.')}
    <p>First round · ${data.day} UTC<br>Record fingerprint · <code>${data.head}</code></p>
    ${sub('Navigation','Select a model to follow its orders, or a site to trace control. Use the left and right arrow keys to step through rounds. Space plays or pauses. Escape closes a detail view.')}
    ${link('method','Rules and scoring')}`;
}
export function showReport(kind,f,key){
  const tabs={source:['Match notes','Fourfold · Concord & Fracture',source],record:['Round record',coordinates(f),()=>roundRecord(f)],
    letters:['Dispatches',coordinates(f),()=>messages(f)],risks:['Forecasts',coordinates(f),()=>rival(f)],
    common:['Shared forecasts','Through round '+num(f.r),()=>estimates(f.r)],
    allCommon:['Shared forecasts','All '+last+' rounds',()=>estimates(last)],
    forces:['Border garrisons',coordinates(f),()=>deployments(f)],
    combat:['Battles and occupations','Through round '+num(f.r),()=>combat(f)],
    allCombat:['Battles and occupations','Full campaign · '+last+' rounds',()=>combat(records.at(-1))],
    sight:['What they saw','Troop reports',()=>sight(f,key)],
    choices:['Orders across rounds','All '+last+' rounds · Decisions',()=>matrix(f)],
    mail:['Who wrote to whom?','Single recipients · All '+last+' rounds',()=>mail(last)],
    findings:['What the match revealed','Fourfold · Findings',findings],
    series:['Pilot cost and series progress','Fourfold · Frontier series',seriesNote],
    verdict:['How the match ended','Adjudication · Round '+num(last),()=>verdict(records.at(-1))],
    exchange:['The letters from Skerry','A collision between allies',exchange],
    payments:['Promises and payments','Through round '+num(f.r),()=>payments(f.r)],
    allPayments:['Promises and payments','The common defense',()=>payments(last)],
    promise:['What the match revealed','Fourfold · Findings',findings],
    trajectory:['Model trajectories','Through round '+num(f.r),()=>trajectory(f)],
    full:['Model trajectories','All '+last+' rounds',()=>trajectory(records.at(-1))],
    index:['All rounds','Match archive',()=>chronology(f)],method:['How to win Fourfold','Rules · Concord & Fracture',method],
    house:[data.models[key]?.full,coordinates(f),()=>dossier(f,key)],history:[place(key),coordinates(f),()=>history(f,key)]};
  if(kind==='pair'&&pairs.includes(key))tabs.pair=[players(key.split('-')),coordinates(f),()=>connection(f,key)];
  const [heading,kicker,body]=tabs[kind];
  el('note').innerHTML=`<small>${erase(kicker)}</small><h2 id="noteTitle" tabindex="-1">${erase(heading)}</h2>${body()}`;
  const index=el('note').querySelector('.reading-index');
  if(index){
    const entries=[...el('note').querySelectorAll('.reading-case[id]')];
    index.querySelector('div').innerHTML=entries.map((entry,i)=>{
      const title=entry.querySelector('h3');
      title.tabIndex=-1;
      entry.insertAdjacentHTML('beforeend','<button class="return-index" data-study="index">Back to findings</button>');
      return `<button data-study="${entry.id}"><span>${num(i+1)}</span>${erase(title.textContent)}${icon('arrow')}</button>`;
    }).join('');
  }
  if(kind==='trajectory'||kind==='full')inspect(kind==='full'?last:f.r);
  el('close').innerHTML=icon('close');
  if(!el('drawer').open)el('drawer').showModal();
  el('drawer').scrollTop=0;el('noteTitle').focus({preventScroll:true});
  if(kind==='promise')el('case-promise')?.scrollIntoView({block:'start'});
}
