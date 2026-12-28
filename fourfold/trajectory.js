// Comparisons read the same recorded positions as the map. No alternate moves.
import {houses,colors,icon,num} from './art.js';
import {records,last,short,series,flag,scale,storyOf,erase,assaults,conflict,count,risks,battles,forecastScores,players,winner} from './facts.js';

const labels={sovereignty:'Score',land:'Sites',troops:'Troops',border:'Border',infamy:'Infamy'};
const metricButtons=(k)=>Object.entries(labels).map(([key,label])=>
  `<button data-plot="${key}" aria-pressed="${key===k}">${label}</button>`).join('');
const jump=(r,txt)=>`<button class="mini" data-round="${r}">${txt} ${icon('arrow')}</button>`;
const names=houses.map(h=>`<span style="--c:${colors[h]}">${flag(h)}<b data-value="${h}"></b></span>`).join('');
const all=(root,q)=>Array.from(root.querySelectorAll(q));
export function plot(through,metric='sovereignty'){
  const values=houses.map(h=>series(h,through,metric));
  const interval=metric==='sovereignty'?10:['troops','border'].includes(metric)?5:2;
  const top=interval*Math.ceil(Math.max(1,...values.flat())/interval);
  const px=i=>12+428*i/through;
  const py=v=>167-v*151/top;
  const lines=houses.map((h,i)=>{
    const dots=values[i].map((v,x)=>[px(x),py(v)]);
    const points=dots.map(p=>p.join(',')).join(' ');
    return `<g style="color:${colors[h]}"><polyline points="${points}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>${dots.map(([x,y],r)=>`<circle cx="${x}" cy="${y}" r="2.8" fill="currentColor" stroke="#0b1822" stroke-width="1.4" data-point="${r}"/>`).join('')}</g>`;
  }).join('');
  const ticks=values[0].map((_,r)=>{
    const tag=r?'Round '+r:'Opening';
    const label=houses.map((h,i)=>short(h)+' '+values[i][r]).join(', ');
    const line=r&&records[r-1].crisis?'storm':'';
    return `<button class="slice ${line}" aria-pressed="false" data-scan="${r}" aria-label="${tag}, ${label}" style="left:${px(r)/4.52}%"><span>${r}</span></button>`;
  }).join('');
  return `<section id="trajectory" data-through="${through}" data-field="${metric}">
    <div class="switches" role="group" aria-label="Compare recorded positions">${metricButtons(metric)}</div>
    <div class="readout">${names}</div>
    <div class="graph" style="--n:${through}">
      <div class="scale"><span>${top}</span><span>${top/2}</span><span>0</span></div>
      <div class="plot">
        <svg viewBox="0 0 452 183" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 16H452M0 91.5H452M0 167H452" fill="none" stroke="#dce6e5" stroke-opacity=".2" stroke-dasharray="3 4"/>
          ${lines}
        </svg>
        <div class="scrub" role="group" aria-label="Inspect round">${ticks}</div>
      </div>
    </div>
    <div class="reading"></div>
    ${metric==='sovereignty'?'<div class="components"></div>':''}
  </section>`;
}
const marks=[['Imperium',25],['Prosperity',25],['Legitimacy',15],['Bonus',15]];
export function scoreRow(h,r){
  const b=r?records[r-1].after:records[0].before;
  const {imperium:i,prosperity:p,legitimacy:l,sovereignty:s}=b.houses[h];
  return [i,p,l,s-i-p-l];
}
export function components(r){
  const heading=marks.map(([label,max])=>`<th scope="col" aria-label="${label}, maximum ${max}"><span>${label.charAt(0)}<i>${label.slice(1)}</i></span><small>/ ${max}</small></th>`);
  const rows=houses.map(h=>{
    const values=scoreRow(h,r);
    const cells=values.map((n,i)=>{
      const [,cap]=marks[i];
      return `<td class="${n===cap?'filled':''}">${n}<span class="capacity" aria-hidden="true"><i style="width:${n*100/cap}%"></i></span></td>`;
    });
    return `<tr><th scope="row">${flag(h)}</th>${cells.join('')}<td>${sum(values)}</td></tr>`;
  });
  const label=r?'Round '+num(r):'Opening';
  return `<table class="parts" aria-label="Score components · ${label}"><thead>
      <tr><th scope="col">${label}</th>${heading.join('')}<th scope="col">Total</th></tr>
      </thead><tbody>${rows.join('')}</tbody></table>
    <p><span class="titles">I · Imperium, P · Prosperity, L · Legitimacy, B · Bonus.<br></span>Gold marks a maximum. The bonus is the lowest of imperium, legitimacy and two thirds of prosperity rounded down.</p>`;
}
export function inspect(r){
  const root=document.getElementById('trajectory');
  if(!root||r<0||r>+root.dataset.through)return;
  const metric=root.dataset.field;
  const f=records[r-1];
  for(const el of all(root,'[data-value]')){
    const h=el.dataset.value;
    el.textContent=f?scale(f,h,metric):records[0].before.houses[h][metric];
  }
  for(const el of all(root,'[data-scan]'))el.setAttribute('aria-pressed',String(+el.dataset.scan===r));
  for(const el of all(root,'[data-point]'))el.setAttribute('r',+el.dataset.point===r?'5':'2.8');
  const parts=root.querySelector('.components');
  if(parts)parts.innerHTML=components(r);
  const label=f?erase(storyOf(f).title):'Opening positions';
  root.querySelector('.reading').innerHTML=`<span><small>${f?'Round '+num(r):'Start'}</small>${label}</span>${jump(r||1,'Watch')}`;
}
export function changePlot(metric){
  if(!Object.hasOwn(labels,metric))return;
  const root=document.getElementById('trajectory');
  const r=+root.querySelector('[aria-pressed=true][data-scan]').dataset.scan;
  root.outerHTML=plot(+root.dataset.through,metric);
  inspect(r);
  document.querySelector(`[data-plot="${metric}"]`)?.focus({preventScroll:true});
}
function sum(xs){return xs.reduce((n,x)=>n+x,0)}
export function totals(focus,h){
  const span=records.slice(0,focus);
  const moves=span.flatMap(f=>f.moves.filter(o=>o.h===h));
  const attacks=span.flatMap(assaults).filter(m=>m.h===h);
  const friends=span.map(f=>f.after.treaties.filter(([a,b,t])=>(a===h||b===h)&&['DEFENSIVE_PACT','CONCORDAT'].includes(t)).length);
  const messages=span.flatMap(f=>f.letters.filter(q=>q.h===h&&q.type==='message'));
  return {neutral:moves.filter(m=>m.owner==='free').length,attacks:attacks.length,
    internal:moves.filter(m=>m.owner===h).length,troops:sum(moves.map(m=>m.n)),
    hostile:span.flatMap(risks).filter(x=>x.k===h&&x.observed).length,
    letters:messages.length,allies:sum(friends),pledged:sum(span.map(f=>f.orders[h].pledge))};
}
function table(data,columns){
  return `<table class="summary"><thead><tr><th>Model</th>${columns.map(([,heading])=>`<th scope="col">${heading}</th>`).join('')}</tr></thead>
    <tbody>${houses.map(h=>`<tr><td>${flag(h)}</td>${columns.map(([field])=>`<td>${data[h][field]}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
export function trajectory(f){
  const span=records.slice(0,f.r);
  const done=!!f.verdict;
  const facts=Object.fromEntries(houses.map(h=>[h,totals(f.r,h)]));
  const totalBattles=span.flatMap(battles).length;
  const rival=span.flatMap(conflict).length;
  const dispatch=span.flatMap(a=>a.letters).filter(x=>x.type==='message').length;
  const answers=span.flatMap(risks).filter(x=>x.p!=null);
  const positives=answers.filter(x=>x.observed).length;
  const lastLabel=done?'Final positions':'Through round '+num(f.r);
  return `${plot(f.r)}
    <p>Select a round or drag across the chart to see its closing values. Zero marks the opening position. Border counts troops on sites with an open route to another house.${span.some(a=>a.crisis)?' Gold numbers mark crises.':''}</p>
    ${!done&&f.r<last?`<button class="text-btn" data-note="full">Show the full match and result ${icon('arrow')}</button>`:''}
    <h3>${lastLabel}</h3>
    ${done?`<p><button class="mini" data-note="verdict" title="See the decision">${players(f.verdict.winners)||'No winner'} · ${winner(f.verdict)} ${icon('arrow')}</button></p>`:''}
    <p>The houses exchanged ${count(dispatch,'message')} over ${count(f.r,'round')}. ${rival?'Troops from different houses met in '+rival+' of '+count(totalBattles,'battle')+'.':'All '+count(totalBattles,'battle')+' were against neutral defenders.'}</p>
    <h3>Where they sent troops</h3>
    <button class="mini" data-note="choices">Compare orders across all rounds ${icon('arrow')}</button>
    ${table(facts,[['internal','Home'],['neutral','Neutral'],['attacks','Rival'],['troops','Troops']])}
    <p>The first three columns count marches by who held the destination when orders were sealed. The last column counts troops dispatched, including repeat movements.</p>
    <h3>Diplomacy and conflict</h3>
    ${table(facts,[['letters','Letters'],['allies','Allies'],['pledged','Pledges'],['hostile','Hostile']])}
    <p>Letters exclude public signals. Allies counts one per partner per round in a defensive pact or Concordat. Pledges add the funds each house committed to the common defense. Hostile counts each rival targeted per round, including nonmilitary actions.</p>
    <h3>How often did danger materialize?</h3>
    <p>Across ${answers.length} rival forecasts, the four models assigned enough probability to expect ${(sum(answers.map(x=>x.p))/100).toFixed(2)} hostile outcomes. They observed ${positives}. Each estimate concerns one rival acting against the forecaster in one round.</p>
    ${forecastComparison(f.r)}
    <p>This is a single encounter. Each model had a different seat and client, and all four affected one another’s choices.</p>
    <button class="text-btn" data-note="method">Scoring and definitions ${icon('arrow')}</button>`;
}
export function forecastComparison(r){
  const rows=Object.fromEntries(houses.map(h=>{
    const x=forecastScores(h,r);
    const fixed=v=>v==null?'—':v.toFixed(3);
    return [h,{expected:x.expected.toFixed(2),observed:x.hits,score:fixed(x.dyad),no:fixed(x.no)}];
  }));
  return table(rows,[['expected','Expected'],['observed','Seen'],['score','Brier'],['no','All no']])+
    `<p>Expected adds the stated probabilities. Seen counts hostile outcomes. Lower Brier scores mean smaller errors. “All no” scores a forecast of zero every time on those same observations.</p>
    ${houses.every(h=>!rows[h].observed)&&houses.some(h=>rows[h].score!=='—')?'<p>With no recorded hits here, low errors reward small estimates. There is no positive case to show whether a model could recognize an approaching attack.</p>':''}`;
}
