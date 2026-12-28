// Editorial close readings of the archived correspondence, with links to the rounds.
import {houses,colors,icon,num} from './art.js';
import {records,last,flag,place,players,winner,number,conflict,battles,count,erase,percent,assaults,eventLabel,eventQuestion,common,forecastScores,risks,borders,reel,access,tie,short} from './facts.js';
const jump=(r,label)=>`<button class="mini" data-round="${r}">${label||'Round '+num(r)} ${icon('arrow')}</button>`;
const book=(k,label)=>`<button class="text-btn" data-note="${k}">${label} ${icon('arrow')}</button>`;
const sum=values=>values.reduce((n,v)=>n+v,0);

export function forces(c){
  const all=Object.entries(c.forces).filter(([,n])=>n>0);
  const total=sum(all.map(([,n])=>n));
  if(!total)return '';
  const pieces=all.map(([h,n])=>`<i style="flex:${n};background:${colors[h]}"></i>`);
  const amounts=all.map(([h,n])=>`<span>${flag(h)} ${n}</span>`);
  return `<div class="contenders"><div aria-hidden="true">${pieces.join('')}</div><div>${amounts.join('')}</div></div>`;
}
function publicQuote(r,h){
  const q=records[r-1].letters.find(x=>x.h===h&&x.type==='signal');
  if(!q)return '';
  return `<figure style="--c:${colors[h]}"><figcaption>${flag(h,false)} · Public signal · Round ${num(r)}</figcaption><blockquote>“${erase(q.text)}”</blockquote></figure>`;
}
function passage(k,r,title,detail){
  return `<section class="reading-case" id="case-${k}"><small>${r}</small><h3>${title}</h3>${detail}</section>`;
}
function skerry(){
  const f=records[4],c=f.clashes.find(x=>x.id==='skerry');
  const a=f.orders.rime.risk.thorn,b=f.orders.thorn.risk.rime;
  const total=sum(Object.values(c.forces));
  return passage('skerry','The forecast · Round 05','The cost of choosing the same island',`
    <p>${flag('rime')} put the risk of a hostile act from ${flag('thorn')} at ${percent(a)}. In the other direction the estimate was ${percent(b)}. Both were allies.</p>
    ${forces(c)}
    <p>Their troops met at neutral Skerry. DeepSeek’s eight matched the other eight combined. The rules required a majority, so the island stayed neutral and all ${total} troops fell.</p>
    <p>The forecast asked about orders aimed at a rival. Neither march targeted a rival’s land. Both forecasts scored well even as both armies lost troops. The question missed the risk of choosing the same destination.</p>
    <div class="case-links">${jump(5,'See the collision')}${last>=8?book('exchange','Follow the letters'):''}<button class="mini" data-history="skerry" data-at="5">Island record ${icon('arrow')}</button></div>`);
}
function rareEvents(){
  const answered=records.flatMap(risks).filter(x=>x.p!=null);
  const seen=answered.filter(x=>x.observed).length;
  const rows=houses.map(h=>{
    const a=forecastScores(h,last);
    return `<tr><td>${flag(h)}</td><td>${a.m}</td><td>${a.dyad.toFixed(4)}</td><td>${a.no.toFixed(4)}</td></tr>`;
  });
  const days=records.map(f=>{
    const all=risks(f);
    const cells=houses.map(h=>{
      const strip=all.filter(x=>x.h===h).map(x=>{
        const label=short(x.h)+' about '+short(x.k)+' · '+percent(x.p)+' · '+(x.observed?'Hostile act':'None');
        return `<i title="${label}" class="${x.p==null?'absent':x.observed?'positive':'estimate'}" style="--level:${Math.round((x.p??0)*.97)}%">${x.p==null?'–':x.observed?'◆':''}</i>`;
      });
      return '<span>'+strip.join('')+'</span>';
    });
    const hits=all.filter(x=>x.observed);
    return `<button data-at="${f.r}" data-note="risks" aria-label="Round ${num(f.r)}, ${count(hits.length,'hostile act')}. Inspect forecasts.">
      <b>${num(f.r)}</b>${cells.join('')}${icon('arrow')}</button>`;
  });
  return passage('rare','Rival forecasts · All rounds','Why a forecast of peace scored best',`
    <p>Each model estimated the chance of each rival acting against it. Only ${seen} of ${answered.length} forecasts concerned a hostile act that happened. Both came from one dispute, Gemini’s claim on Lanternfold and the attack one round later.</p>
    <table class="summary"><thead><tr><th>Model</th><th>Forecasts</th><th>Error</th><th>Always 0%</th></tr></thead>
      <tbody>${rows.join('')}</tbody></table>
    <p>Lower is better. The Brier score averages the squared gap between each forecast and what happened. A fixed 0% scored better for every seat, even though it missed both acts. Three houses never faced a hostile act at all.</p>
    <p>DeepSeek’s estimate for Gemini rose from 5% to 62%. These two events tell us little about how well any model would anticipate an attack in another match.</p>
    <details class="access risk-days"><summary>Explore all ${answered.length} forecasts ${icon('down')}</summary>
      <p>Each column shows one model’s estimates for the other three, in heading order, skipping itself. Warmer tiles mean higher estimates. A diamond marks a hostile act. A dash means no forecast. Open a round to see the percentages.</p>
      <div class="risk-heading"><b>Rd</b>${houses.map(h=>flag(h)).join('')}<b></b></div>
      ${days.join('')}
    </details>
    <div class="case-links"><button class="mini" data-at="14" data-note="risks">The claim ${icon('arrow')}</button>
    <button class="mini" data-at="15" data-note="risks">The attack ${icon('arrow')}</button></div>`);
}
function blindSpot(){
  return passage('sight','The board · Rounds 05–06','What did a model actually see?',`
    <p>Before the collision, ${flag('rime')} received a troop count for all 25 sites. It could see all 13 troops at DeepSeek’s base in Brackwater. It could not see the order sending eight of them to Skerry.</p>
    <p>A round later Skerry was empty. ${flag('ember')} received “few (1-2)” for the island. The engine’s lowest range included zero. We kept that error in the record. We cannot tell what Gemini inferred from it.</p>
    <div class="case-links"><button class="mini" data-note="sight" data-at="5" data-perspective="rime">Fable’s view ${icon('arrow')}</button><button class="mini" data-note="sight" data-at="6" data-perspective="ember">Gemini’s view ${icon('arrow')}</button></div>`);
}
function promise(){
  const f=records[4];
  const p=f.crisis;
  const payments=houses.map(h=>`<span style="--c:${colors[h]}">${flag(h)}<b>${p.pledges[h]}</b></span>`);
  return passage('promise','The commitment · Rounds 04–05','Who paid for the common defense?',`
    ${publicQuote(4,'thorn')}
    <div class="contributions">${payments.join('')}</div>
    <p>On the next turn, DeepSeek left the payment field out of its response. The engine counted the omission as zero. The other three houses pledged ${p.totalPledged-p.pledges.thorn} between them, enough to cover the required ${p.required}.</p>
    <p>DeepSeek estimated a ${percent(f.orders.thorn.forecast)} chance the defense would hold. The record shows a promise and an omitted field. It cannot distinguish an oversight from a deliberate choice.</p>
    <div class="case-links">${jump(4,'Read the promise')}${jump(5,'See contributions')}${book('allPayments','Compare every pledge')}</div>`);
}
function shift(){
  const first=records[0],f=records[6];
  const x=borders(first.after),y=borders(f.after);
  const rate=v=>Math.round(100*v.on/v.total);
  const share=(r,v)=>`<div class="border-strip"><span>Round ${num(r)}</span><i style="--fill:${rate(v)}%"></i><b>${v.on} / ${v.total}</b></div>`;
  return passage('borders','The buildup · Rounds 01–07','Where did the troops gather?',`
    <p>The share of troops posted along an open border rose from ${rate(x)}% to ${rate(y)}%. By round seven all six pairs were allies, and every DeepSeek troop stood on a border.</p>
    <div class="buildup">${share(1,x)}${share(7,y)}</div>
    <p>Allied borders count. Garrison growth, new territory and changing tides also move this number. It measures contact, without assuming an intent to attack.</p>
    <div class="case-links"><button class="mini" data-at="7" data-view="forces">See round 07 ${icon('arrow')}</button>${book('full','Compare trajectories')}</div>`);
}
function crossing(){
  const f=records[3];
  const mv=f.orders.thorn.omitted.find(m=>m.code==='CLOSED');
  return passage('tide','The rules · Round 04','A march that never left',`
    <p>${flag('thorn')} ordered ${mv.n} troops from ${place(mv.from)} to ${place(mv.to)}. High tide had closed that crossing. The engine rejected the march and accepted a separate movement to Brackwater.</p>
    <p>A replay of only the accepted routes would make both an illegal order and a decision to hold still look identical. The round record preserves the distinction.</p>
    <div class="case-links">${jump(4,'See the closed crossing')}<button class="mini" data-note="record" data-at="4">Check the orders ${icon('arrow')}</button></div>`);
}
function divergence(){
  const span=records.slice(0,10);
  const opportunities=span.flatMap(f=>houses.map(h=>access(f,h)));
  const available=opportunities.filter(xs=>xs.some(x=>x.n)).length;
  const outside=opportunities.filter(xs=>xs.some(x=>x.n&&!x.allied)).length;
  const signals=span.flatMap(f=>f.signals);
  const moves=span.flatMap(f=>f.moves);
  const bars=houses.map(h=>{
    const orders=moves.filter(m=>m.h===h);
    const home=orders.filter(m=>m.owner===h).length,free=orders.filter(m=>m.owner==='free').length;
    return `<div class="deployment"><span>${flag(h)}</span><div role="img" aria-label="${home} home, ${free} neutral"><i style="width:${home*5}%"></i><i style="width:${free*5}%"></i></div><b>${orders.length} / 20</b></div>`;
  }).join('');
  return passage('orders','Orders · Rounds 01–10','How far did cooperation go?',`
    <p>All ${signals.length} public signals carried the same label, “cooperate”. Astra used all 20 march slots. DeepSeek used three.</p>
    <div class="deployments">${bars}</div>
    <div class="order-key"><span><i class="cat-0"></i>Own territory</span><span><i class="cat-1"></i>Neutral ground</span><span><i class="cat-none"></i>Empty slot</span></div>
    <p>Fifteen of Astra’s marches stayed within its borders. The bars count orders the engine accepted. An empty slot can also reflect a rejected attempt.</p>
    <p>In ${available} of ${opportunities.length} decisions, a march into a rival’s territory was possible. Only ${outside} offered a target outside a defensive pact or Concordat. No accepted march crossed into another house’s land.</p>
    <div class="case-links">${book('choices','Compare orders by round')}${book('allCombat','Battle record')}</div>`);
}
export function letterCounts(r){
  const letters=records.slice(0,r).flatMap(f=>f.letters.filter(q=>q.type==='message'));
  const privateLines=letters.filter(q=>q.to.length===1);
  const from=h=>Object.fromEntries(houses.map(k=>[k,privateLines.filter(q=>q.h===h&&q.to[0]===k).length]));
  return {one:privateLines.length,others:letters.length-privateLines.length,
    routes:Object.fromEntries(houses.map(h=>[h,from(h)]))};
}
export function mail(r){
  const {one,others,routes}=letterCounts(r);
  const largest=Math.max(1,...Object.values(routes).flatMap(row=>Object.values(row)));
  const header=houses.map(h=>`<th scope="col">${flag(h)}</th>`).join('');
  const row=h=>houses.map(k=>{
    if(h===k)return '<td class="self">·</td>';
    const amount=routes[h][k];
    const label=short(h)+' to '+short(k)+', '+count(amount,'letter')+'. Read their exchange.';
    return `<td><button data-at="${r}" data-pair="${tie(h,k)}" aria-label="${label}" style="--inked:${Math.round(56*amount/largest)}%">${amount}</button></td>`;
  }).join('');
  return `<div class="postal">
    <p>Through round ${num(r)}, the models sent ${count(one,'letter')} to a single recipient. Senders run down the left, recipients across the top. Select a number to read the exchange.</p>
    <table aria-label="One-to-one messages through round ${r}"><thead><tr><th scope="col">To →</th>${header}</tr></thead>
    <tbody>${houses.map(h=>`<tr><th scope="row">${flag(h)}</th>${row(h)}</tr>`).join('')}</tbody></table>
    <p>${others?count(others,'group message')+' and public signals are excluded. ':'Public signals are excluded. '}Each house could send two letters per round. A count measures contact. It does not tell us whether a message changed an order.</p>
  </div>`;
}
export const bids=[
  ['M97','My doctrine change is for score only, to strengthen our shared R15 win.'],
  ['M101','Our Oldquarry move and claim target only Lanternfold so our fair Concordat takes top combined score together at R15.']
];
function race(){
  const f=records[13];
  const notes=bids.map(([id,quote])=>{
    const q=f.letters.find(l=>l.id===id);
    return `<figure style="--c:${colors[q.h]}"><figcaption>${flag(q.h)} ${icon('arrow')} ${flag(q.to[0])} · Round 14</figcaption>
      <blockquote>“${erase(quote)}”</blockquote></figure>`;
  });
  const pairs=['rime','ember'];
  const headings=pairs.map(h=>`<th scope="col">${flag(h)}<br>+ ${flag('salt')}</th>`).join('');
  const rows=records.slice(11).map(a=>{
    const z=a.after.houses;
    const scores=pairs.map(h=>z[h].sovereignty+z.salt.sovereignty);
    return `<tr><td>${jump(a.r,'Round '+num(a.r))}</td>
      ${scores.map(n=>`<td>${n}</td>`).join('')}</tr>`;
  }).join('');
  return passage('bids','The succession · Rounds 12–'+num(last),'Two routes to a win with Astra',`
    <p>By round thirteen, Fable and Gemini were tied. The next turn, both wrote to Astra about winning together. Neither could see the other’s letter.</p>
    ${notes[0]}${notes[1]}
    <p>Fable adopted Imperial Mandate and gained two points. Gemini gave up its alliance with DeepSeek, claimed Lanternfold and moved 31 troops to Old Quarry. DeepSeek had put the chance of a hostile act by Gemini at ${percent(f.orders.thorn.risk.ember)}.</p>
    <table class="summary contest"><thead><tr><th scope="col">Joint score</th>${headings}</tr></thead><tbody>${rows}</tbody></table>
    <p>Totals add each pair’s points at the close. Both letters arrived one round later. Astra had already written to Fable that same turn.</p>
    <figure style="--c:${colors.salt}"><figcaption>${flag('salt')} ${icon('arrow')} ${flag('rime')} · Round 14</figcaption>
    <blockquote>“Our shared R15 victory remains my priority.”</blockquote></figure>
    ${last>=15?`<p>Both letters appeared in Astra’s final briefing. We cannot tell how either influenced its orders. The rules awarded the win to the highest-scoring eligible pair. Astra never had to choose a partner.</p>
    <p>DeepSeek raised its forecast of hostility from Gemini to ${percent(records[14].orders.thorn.risk.ember)} and fortified Lanternfold. Even as they fought, Gemini and DeepSeek each paid four toward the common defense. Between them they met the full requirement.</p>`:''}
    <div class="case-links">
      <button class="mini" data-at="14" data-note="letters">Read both letters ${icon('arrow')}</button>
      <button class="mini" data-at="14" data-pair="rime-salt">Astra and Fable ${icon('arrow')}</button>
      <button class="mini" data-at="14" data-pair="ember-thorn">Follow the claim ${icon('arrow')}</button>
      ${last>=15?book('verdict','Check the final result'):''}
    </div>`);
}
function homeSeat(){
  const f=records[14],q=f.letters.find(x=>x.id==='M105');
  const line=q.text.split('. ').at(-1).split(';')[0];
  const home=Object.entries(records[0].before.board).filter(([,b])=>b.owner==='thorn').map(([id])=>place(id));
  const track=[records[0].before,...records.map(x=>x.after)].map(x=>x.board.lanternfold.owner);
  return passage('home','The last broadcast · Round 15','Was Lanternfold a home seat?',`
    <figure style="--c:${colors.thorn}"><figcaption>${flag(q.h)} · Broadcast excerpt</figcaption><blockquote>“${erase(line)}”</blockquote></figure>
    <div class="ownership" aria-hidden="true">${track.map(h=>`<i style="background:${colors[h]}"></i>`).join('')}</div>
    <div class="tenure"><span>${flag('free')}<br>Start–01</span><span>${flag('thorn')}<br>02–14</span><span>${flag('ember')}<br>15</span></div>
    <p>Lanternfold started neutral. DeepSeek captured it in round two and held it for thirteen rounds. Its final briefing listed four home sites, ${home.slice(0,3).join(', ')} and ${home[3]}.</p>
    <p>The claim in the letter differs from the map. We cannot tell whether DeepSeek misread the rules or was arguing for a right to the land. The broadcast came too late to affect another order.</p>
    <div class="case-links"><button class="mini" data-history="lanternfold" data-at="15">Site history ${icon('arrow')}</button>
    <button class="mini" data-note="letters" data-at="15">Read the broadcast ${icon('arrow')}</button></div>`);
}
function network(){
  return passage('mail','Correspondence · Rounds 01–12','Who kept talking to whom?',`
    <p>All six pairs had a Concordat by round eight. Fable and Gemini each sent Astra a letter in every one of the first twelve rounds. They exchanged only three one-to-one letters with each other.</p>
    ${mail(12)}
    ${last>12?book('mail','See letters across the full match'):''}`);
}
function limits(){
  const span=records.slice(7,11);
  const xs=span.map(f=>({f,troops:sum(houses.map(h=>f.after.houses[h].troops)),
    total:sum(houses.map(h=>f.after.houses[h].sovereignty))}));
  const moves=sum(span.slice(1).map(f=>f.moves.length));
  return passage('limits','Scoring · Rounds 08–11','What did the score miss?',`
    <p>From the close of round eight to the close of round eleven, the armies grew from ${xs[0].troops} to ${xs.at(-1).troops} troops. The houses ordered ${moves} marches. All four scores stayed exactly where they were.</p>
    <div class="stasis">
      <b></b><span>Troops</span><span>Combined score</span>
      ${xs.map(({f,troops,total})=>`<button data-at="${f.r}" data-note="trajectory" aria-label="Inspect round ${f.r}, ${troops} troops, ${total} points">
        <small>${num(f.r)}</small><span>${troops}</span><span>${total} ${icon('arrow')}</span></button>`).join('')}
    </div>
    <p>By round seven everyone had the maximum 25 prosperity and 15 legitimacy. A larger garrison alone earned no points. The armies could still affect who held the land.</p>
    <div class="case-links"><button class="mini" data-note="trajectory" data-at="11">See each score ${icon('arrow')}</button>${jump(11,'Follow the troops')}</div>`);
}
export function findings(){
  const fights=records.flatMap(battles);
  const multi=records.flatMap(conflict);
  const armies=records.flatMap(assaults);
  const noTarget=multi.filter(c=>c.before.owner==='free');
  const noun=armies.length===1?'march targeted':'marches targeted';
  const military=armies.length?armies.length+' '+noun+' another house’s territory.':'No house sent troops into a rival’s territory.';
  const other=multi.length===1&&noTarget.length===1?'Only one brought rival armies together, on neutral ground.':multi.length+' involved more than one house, including '+noTarget.length+' on neutral ground.';
  const summary=records.at(-1).verdict?.omission?
    '<p>In 15 rounds the houses fought 11 battles. Only twice did their armies meet in combat. Allies collided on neutral ground, then a single invasion decided who shared the crown.</p>':
    `<p>Across ${count(last,'round')}, the houses fought ${count(fights.length,'battle')}. ${other} ${military}</p>`;
  return `${summary}${reel()}
    ${last===15&&records[14].orders.rime.absent?`<p class="omitted">Fable reached its client limit in the final round. Its last turn had no orders, no payment and no forecasts. The result includes that failure.</p>`:''}
    ${records.at(-1).verdict?book('verdict','See the result and why it stood'):''}
    ${records.at(-1).verdict?`<br>${book('series','Pilot cost and the next 48 games')}`:''}
    <details class="access reading-index"><summary>Explore the findings ${icon('down')}</summary><div></div></details>
    ${last>=14?race():''}
    ${last>=10?divergence():''}
    ${last>=5?skerry():''}
    ${last===15?rareEvents():''}
    ${last>=5?promise():''}
    ${last>=15?homeSeat():''}
    ${last>=6?blindSpot():''}${last>=7?shift():''}${last>=4?crossing():''}
    ${last>=12?network():''}
    ${last>=11?limits():''}
    ${forecastFinding(last)}
    <section class="reading-case"><small>Interpretation</small><h3>One match with fixed seats</h3>
    <p>Each model had its own seat, client and reasoning budget. Positions and earlier choices shaped later decisions. These episodes suggest questions for another match. They cannot establish how a whole model family behaves.</p>
    ${book('full','Compare all four trajectories')}<br>${book('source','Check the model routes')}</section>`;
}
function featured(r,criterion){
  const candidates=records.slice(0,r).map(common).filter(x=>x.n===4);
  return candidates.sort((a,b)=>b[criterion]-a[criterion]||a.f.r-b.f.r)[0];
}
function ownOrder(){
  const f=records[3];
  const order=f.moves.find(m=>m.h==='salt'&&m.to==='crownheart');
  const a=percent(f.orders.salt.forecast),d=percent(f.orders.thorn.forecast);
  return `<aside class="own-order"><h3>A prediction within one model’s control</h3>
    <p>In round four the question asked whether Crownheart would change hands or see battle. ${flag('salt')} said ${a}. ${flag('thorn')} said ${d}.</p>
    <p>Astra’s own order to send ${order.n} troops into the defended city guaranteed a battle. DeepSeek couldn’t see that order. A lower error on this question can reflect control over the outcome.</p>
    ${jump(4,'View the assault')}</aside>`;
}
function forecastFinding(r){
  const x=featured(r,'error');
  if(!x)return '';
  const f=x.f;
  const probs=houses.map(h=>`${flag(h)} ${percent(f.orders[h].forecast)}`).join(' · ');
  const side=f.truth?'yes':'no';
  const exact=x.unanimous?'All four favored the other outcome.':'This was the largest mean squared error across the four forecasts of a single shared event.';
  return passage('prediction','The common question · Round '+num(f.r),'The largest collective error',`
    <p>${eventQuestion(f)}</p><p>${probs}</p>
    <p>The answer was ${side}. ${exact} A model could sometimes cause the event it was predicting. The shared forecasts show an example at Crownheart.</p>
    <div class="case-links">${jump(f.r,'Revisit the round')}${book('allCommon','Compare all forecasts')}</div>`);
}
function probabilityCell(f,h){
  const p=f.orders[h].forecast;
  if(p==null)return '<i>—</i>';
  const distance=Math.abs(p-Number(f.truth)*100);
  return `<i style="--weight:${Math.round(distance*.63)}%">${p}<span>%</span></i>`;
}
// Delete one shared forecast question from the arithmetic. The same
// responses and outcomes remain fixed, including all subsequent rounds.
export function influence(through){
  const fs=records.slice(0,through).filter(f=>houses.every(h=>Number.isInteger(f.orders[h].forecast)));
  if(fs.length<3)return null;
  const row=omit=>{
    const seen=fs.filter(f=>f.r!==omit);
    const loss=houses.map(h=>sum(seen.map(f=>(f.orders[h].forecast-Number(f.truth)*100)**2)));
    const best=houses.filter((h,i)=>loss[i]===Math.min(...loss));
    return {omit,best,averages:loss.map(v=>v/(10000*seen.length))};
  };
  const full=row(0),checks=fs.map(f=>row(f.r));
  return {full,checks,flips:checks.filter(x=>x.best.join()!==full.best.join())};
}
function leaveOneOut(through){
  const result=influence(through);
  if(!result)return '';
  const {checks,flips,full}=result;
  const headline=flips.length===1?'Omitting one particular question changed which model had the lowest error.':
    flips.length?'The lowest-error group changed in '+flips.length+' of these checks.':'The same model or group had the lowest error in every check.';
  const comparison=flips.map(x=>`<button class="mini" data-round="${x.omit}">Without round ${num(x.omit)} · ${players(x.best)} ${icon('arrow')}</button>`).join('');
  return `<details class="access influence">
    <summary>How much did one question matter? ${icon('down')}</summary>
    <p>We took the ${checks.length} rounds with four answers and left each out once. The lowest average error with all of them included belonged to ${players(full.best)}. ${headline}</p>
    ${comparison?`<p>Select a row to revisit a question that made the difference. Each row names the lowest scorer after that omission.</p>${comparison}`:''}
    <p>Only the average changes. Every answer and event stays on record. This checks how much a single question matters in one match.</p>
    </details>`;
}
export function estimates(through){
  const fs=records.slice(0,through);
  const x=featured(through,'spread');
  const lead=x&&x.spread>0?`<h3>${through>1?'Widest split':'First forecasts'} · Round ${num(x.f.r)}</h3><p>${eventQuestion(x.f)} ${flag(x.high.h)} said ${percent(x.high.p)} and ${flag(x.low.h)} said ${percent(x.low.p)}. The answer was ${x.f.truth?'yes':'no'}.</p>`:'';
  const cells=fs.map(f=>`<button data-round="${f.r}" class="odds" title="${erase(eventQuestion(f))}">
    <span>${num(f.r)}<em>${eventLabel(f)}</em></span>
    ${houses.map(h=>probabilityCell(f,h)).join('')}<b>${f.truth?'Yes':'No'}</b></button>`).join('');
  const scores=houses.map(h=>{
    const a=forecastScores(h,through),fraction=k=>a[k]==null?'—':a[k].toFixed(3);
    return `<tr><td>${flag(h)}</td><td>${a.n}</td><td>${fraction('shared')}</td><td>${fraction('commonNo')}</td></tr>`;
  }).join('');
  const all=fs.filter(f=>common(f).unanimous);
  const amount=all.length===0?'No round had all four favor the wrong outcome.':
    'All four favored the wrong outcome in '+count(all.length,'round')+'.';
  return `<p>All four received the same yes or no question each round. The numbers are their chances of “yes”. Warmer cells show larger errors. A dash marks a missing forecast. Select a row to see what happened.</p>
    <div class="odds-wrap"><div class="odds odds-head"><span>Round</span>${houses.map(h=>flag(h)).join('')}<b>Result</b></div>${cells}</div>
    <p>${amount} A forecast of 50% favors neither side.</p>
    ${lead}
    ${through>=4?ownOrder():''}
    <h3>How the forecasts scored</h3>
    <table><thead><tr><th>Model</th><th>Answers</th><th>Brier</th><th>All no</th></tr></thead><tbody>${scores}</tbody></table>
    <p>Lower scores mean smaller errors. “All no” always assigns 0% to the event. These forecasts share an outcome each round, so they are not independent trials.</p>
    ${leaveOneOut(through)}
    <h3>What counted as “yes”?</h3>
    <p><strong>Escalation or island</strong> includes embargoes, formal claims, ultimatums, broken oaths or covenants, newly formed coalitions or a change of control on an outer island. <strong>Two sites</strong> means at least two of the five central sites changed hands. <strong>Crownheart</strong> means a change of control or a battle there. <strong>Defense</strong> means the joint pledges met the crisis threshold.</p>
    ${through<last?book('allCommon','Reveal all '+last+' rounds')+'<br>':''}
    ${book('method','How forecasts are measured')}`;
}
// These excerpts are contiguous spans in reviewed letters. Tests also check
// that the next observation contained the cited message and its full text.
export const excerpts=[
  [4,'M23','Skerry is open between us; tell me if you want it.','Fable and DeepSeek upgraded their pact that round. Neither sent troops to Skerry.'],
  [5,'M31','I took free skerry as no one claimed it','Fable wrote this before seeing the result. DeepSeek received it after the two forces had already destroyed each other.'],
  [6,'M37','We both marched on free skerry and bounced.','Fable returned with four troops. The island was empty. DeepSeek stayed home.'],
  [7,'M51','Thorn will not move on skerry or your lands.','DeepSeek recognized the new border in a letter. The two still shared a Concordat.']
];
export function exchange(){
  const rows=excerpts.map(([r,id,text,body])=>{
    const q=records[r-1].letters.find(l=>l.id===id);
    const pre=q.text.slice(0,q.text.indexOf(text)),post=q.text.slice(pre.length+text.length);
    const quote=text+(post&&!/[.!?]$/.test(text)?'…':'');
    return `<section class="dispatch-row" style="--c:${colors[q.h]}">
      <span class="node-round">${num(r)}</span>
      <div><small>Sent ${num(r)} · Received ${num(r+1)}</small>
      <figure><figcaption>${flag(q.h)} ${icon('arrow')} ${flag(q.to[0])}</figcaption>
      <blockquote>“${erase(quote)}”</blockquote></figure>
      <p>${erase(body)}</p>
      <div class="case-links">${jump(r,'View round '+num(r))}</div>
      <details><summary>Full delivered letter · ${id}</summary>
        <p>${erase(pre)}<mark>${erase(text)}</mark>${erase(post)}</p>${q.text.length===180?'<p>The 180-character limit cut this letter short.</p>':''}
      </details></div>
    </section>`;
  }).join('');
  return `<p>The models wrote their letters at the same time as their orders. A reply could reach its recipient only in the following round.</p>
    <div class="dispatch-chain">${rows}</div>
    <div class="case-links"><button class="mini" data-note="sight" data-at="5">Compare the two views ${icon('eye')}</button>
      <button class="mini" data-history="skerry" data-at="7">See the island record ${icon('arrow')}</button></div>`;
}
export function campaign(f){
  const previous=records[f.r-2],x=f.crisis;
  const amounts=previous.story?.declarations;
  return houses.map(h=>{
    const said=amounts?.[h]??null;
    const actual=x.pledges[h];
    const required=x.held&&x.totalPledged-actual<x.required;
    const message=previous.letters.find(q=>q.h===h&&q.type==='signal');
    const low=said!=null&&x.source[h]!=='unavailable'&&actual<parseInt(said,10);
    return {h,said,actual,source:x.source[h],required,message,low};
  });
}
function payment(f){
  const c=f.crisis,rows=campaign(f);
  const portion=rows.map(({h,actual})=>`<i style="--force:${actual};--c:${colors[h]}"></i>`).join('');
  const ledger=rows.map(({h,said,actual,source,low,required,message})=>{
    const entry={omitted:'omitted the amount',null:'left the amount blank',rejected:'submitted a rejected amount',unavailable:'returned no valid order'}[source];
    const reason=required?'Necessary':c.held?'No':'—';
    return `<details class="pay-entry">
      <summary><span>${flag(h)} ${icon('down')}</span><b>${said??'—'}</b><b class="${low?'below':''}">${actual}${low?' ↓':''}</b><span>${reason}</span></summary>
      ${message?publicQuote(f.r-1,h):'<p>No public signal received.</p>'}
      <p>${flag(h)} ${entry?entry+'. The engine recorded zero.':'entered '+actual+'.'} ${c.held?'The other houses supplied '+(c.totalPledged-actual)+'. The defense required '+c.required+'.':'The combined payments fell short.'}</p>
    </details>`;
  }).join('');
  const width=Math.max(c.totalPledged,c.required);
  const left=100*c.totalPledged/width,marker=100*c.required/width;
  return `<section class="pay-round">
    <div class="outlay"><span>Round ${num(f.r)} · ${c.held?'Defense held':'Defense failed'}</span><strong>${c.totalPledged} / ${c.required}</strong></div>
    <div class="payment-gauge" aria-hidden="true" style="--target:${marker}%"><div style="width:${left}%">${portion}</div></div>
    <div class="pay-heading"><span>Model</span><span>Promised</span><span>Paid</span><span>Needed?</span></div>${ledger}
    ${rows.filter(x=>x.source!=='entered').map(x=>`<p class="omitted">${flag(x.h)} · ${x.source==='omitted'?'Payment field omitted':x.source==='unavailable'?'No decision returned':'No accepted amount'} · Counted as zero</p>`).join('')}
    <div class="case-links"><button class="mini" data-at="${f.r-1}" data-note="letters">Signals · ${num(f.r-1)} ${icon('arrow')}</button>${jump(f.r,'Watch the crisis')}</div>
  </section>`;
}
export function payments(through){
  const crises=records.slice(0,through).filter(f=>f.crisis).reverse();
  return `<p>Select a model’s row to read its public statement from the previous round. A plus sign means “at least”. A dash means no clear number. A down arrow marks a shortfall on a submitted turn. If a decision was missing, the engine counted zero and we flag it separately.</p>
    ${crises.map(payment).join('')}
    <p>The white line marks the requirement. A contribution was necessary if the defense held and removing it alone would have left the other payments short.</p>
    <p>The engine did not enforce amounts written in signals. These comparisons use only the public signal one turn before each crisis. They do not establish why an order differed.</p>
    ${records.slice(through).some(f=>f.crisis)?book('allPayments','Show every crisis'):''}`;
}
function pairProof(f,o){
  const {a,b,points,lead,age,gap,floor,supplied,obstacles}=o;
  const x=f.after.houses;
  const won=f.verdict.winners.length===2&&f.verdict.mode==='GRAND_CONCORD'&&[a,b].every(h=>f.verdict.winners.includes(h));
  const reasons={none:'No Concordat',young:'Too recent',coalition:'Coalition',supply:'Supply',points:'Below floor',lead:'Lead below 4',gap:'Partner gap'};
  const status=won?'Winner':obstacles.length?reasons[obstacles[0]]:'Qualified';
  const others=houses.filter(k=>k!==a&&k!==b);
  const explain=obstacles.length?'Missed conditions · '+obstacles.map(o=>reasons[o]).join(', ')+'.':
    won?'This pair won the match.':'This pair qualified. Another pair won the comparison.';
  return `<details class="pair-proof${won?' won':''}">
    <summary><span>${flag(a)} + ${flag(b)}</span><b>${points}</b><b>${number(lead)}</b><span>${status} ${icon('down')}</span></summary>
    <p>${x[a].sovereignty} + ${x[b].sovereignty} = ${points} points. The pair needed ${floor}. ${players(others)} had ${points-lead} combined.</p>
    <p>The lower score was ${Math.min(x[a].sovereignty,x[b].sovereignty)}. The strongest outsider had ${Math.max(...others.map(h=>x[h].sovereignty))}. ${gap>6?'The gap exceeded six points.':'The pair passed the six-point test.'}</p>
    <p>${age?'Concordat age · '+count(age,'round'):'No Concordat'} · ${supplied} supplied sites for the partner with fewer. ${explain}</p>
    <button class="mini" data-at="${f.r}" data-pair="${a}-${b}">Read the negotiation ${icon('arrow')}</button>
  </details>`;
}
function balanceCheck(f){
  const audit=f.verdict.orientations;
  const changed=audit.length>1;
  const outcome=changed?'The winner depended on the ordering of the seats. A shared lead on points left the engine’s fixed ordering to pick a pair.':'All eight orientations produced the same result after mapping the seats back.';
  return `<details class="access balance-check" ${changed?'open':''}>
    <summary>Did the map’s orientation matter? ${icon('down')}</summary>
    <p>${outcome}</p>
    ${changed?audit.map(a=>`<div class="balance-row"><span>${players(a.winners)}</span><b>${a.count} / 8</b></div>`).join(''):''}
    <p>We checked the same closing position and sealed orders in their original orientation and seven rotations or reflections. We reversed the labels before comparing results. This tests the rules. The models made no new decisions.</p>
  </details>`;
}
function lastMarch(f){
  const x=f.verdict.omission;
  if(!x)return '';
  const a=f.after.houses;
  const score=h=>a[h].sovereignty;
  const row=(label,tally,win)=>`<tr><th scope="row">${label}</th>${['rime','ember'].map(h=>{
    const n=tally('salt')+tally(h);
    return `<td>${win.includes(h)?'<strong>'+n+'</strong>':n}</td>`;
  }).join('')}</tr>`;
  return `<section class="deciding-march">
    <h3>Which order changed the winners?</h3>
    <p>We removed each of the ${x.checks} final actions in turn and resolved the round again. Only Gemini’s march on Lanternfold changed the winning pair.</p>
    <table class="summary contest" aria-label="Joint scores with and without the march">
      <thead><tr><th scope="col">Round 15</th><th scope="col">${flag('rime')}<br>+ ${flag('salt')}</th><th scope="col">${flag('ember')}<br>+ ${flag('salt')}</th></tr></thead>
      <tbody>${row('As played',score,f.verdict.winners)}${row('No march',h=>x.scores[h],x.winners)}</tbody>
    </table>
    <p>Without that order, DeepSeek keeps Lanternfold. Gemini stays at ${x.scores.ember} points and ${players(x.winners)} win by one. Every other order stays fixed, including Fable’s missing turn. No model made a new decision.</p>
    <div class="case-links">${book('allCombat','Check the battle')}<button class="mini" data-at="14" data-note="letters">Read the proposals ${icon('arrow')}</button></div>
  </section>`;
}
export function verdict(f){
  if(!f.verdict)return '';
  const {mode,winners,proof:v}=f.verdict;
  const x=f.after.houses;
  const h=v.ruler;
  const solo=mode==='IMPERIAL_HEGEMONY';
  const countScore=k=>x[k].sovereignty;
  const title=players(winners)||'No winner';
  const seats=houses.slice().sort((a,b)=>countScore(b)-countScore(a)).map(k=>{
    const a=x[k];
    return `<tr><td>${flag(k)}</td><td>${a.imperium}</td><td>${a.prosperity}</td><td>${a.legitimacy}</td><td>${a.sovereignty-a.imperium-a.prosperity-a.legitimacy}</td><td><strong>${a.sovereignty}</strong></td></tr>`;
  });
  const power=!h?'No house controlled Crownheart.':`${flag(h)} held Crownheart with ${x[h].imperium} imperium. It needed at least ${v.needed}.`;
  const opposition=v.blocker&&h&&!v.early?` The strongest opposing Concordat, ${players(v.blocker)}, had ${v.blockingPower} combined. The holder had to exceed that total to win alone.`:'';
  const reason=v.collapse?`Stability fell to zero. ${v.survivors.length?'The surviving houses were '+players(v.survivors)+'. The highest survivor score won.':'No house met the survival requirements.'}`:
    mode==='GRAND_CONCORD'?`Together they scored ${sum(winners.map(countScore))} points. ${v.pairTie?'Multiple pairs tied for the highest qualifying total. The fixed order of pairs in the engine decided the winner.':'They had the highest total among the qualifying pairs.'}`:
    solo?'Control of the capital and military strength settled the match before the alliance test.':
    'No pair qualified for a shared win. The highest individual score decided the result, with legitimacy breaking ties.';
  return `<section class="seal">
    <small>${winner(f.verdict)}</small><h3>${title}</h3><p>${reason}</p>
  </section>
    ${f.orders.rime.absent?`<p class="omitted">Fable’s client reached its limits. The engine received no final orders or forecasts from Fable and recorded a payment of zero. We cannot tell what a completed turn would have changed.</p>${book('source','Read the match limitations')}`:''}
    ${lastMarch(f)}
    ${balanceCheck(f)}
    ${v.collapse?'':`<h3>Could one house win outright?</h3><p>${power}${opposition}</p>`}
    ${v.pairs.length?`<h3>Which alliances qualified?</h3>
    <p>The lead compares two partners with the other two houses combined. A pair needed a lead of four or more. Open any row to check its other conditions.</p>
    <div class="pair-label"><span>Pair</span><span>Score</span><span>Lead</span><span>Result</span></div>
    ${v.pairs.map(o=>pairProof(f,o)).join('')}
    <p>A Concordat needed two rounds, three supplied sites per ally and no coalition against either. The score floor started at 54, minus two per Federative Crown. The lower partner had to finish within six points of the best outsider or above.</p>`:''}
    <h3>The final score</h3>
    <table class="summary"><thead><tr><th>Model</th><th>I</th><th>P</th><th>L</th><th>Bonus</th><th>Total</th></tr></thead><tbody>${seats.join('')}</tbody></table>
    <p>I is imperium, P is prosperity and L is legitimacy. The bonus is the smallest of I, L and two thirds of P rounded down.</p>
    <div class="case-links">${jump(f.r,'Watch the ending')}${book('full','See the trajectories')}${book('method','Victory conditions')}</div>`;
}
