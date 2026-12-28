// A column compares the accepted actions of the four houses in the same
// round. Empty slots are intentionally distinct from rejected proposals.
import {houses,icon,num} from './art.js';
import {records,last,flag,short,action,place,count,erase,access} from './facts.js';

const kinds={
  marches:{name:'Marches',slots:2,labels:['Home','Neutral','Rival'],
    description:'Destinations use the owner at the start of each round. Two houses can fight on neutral ground.'},
  diplomacy:{name:'Diplomacy',slots:2,labels:['Offer','Accept','Pressure','Other'],
    description:'Offers include Concordat upgrades. Pressure includes claims, ultimatums and embargoes. A valid offer can still go unanswered.'},
  envoys:{name:'Envoys',slots:1,labels:['Fortify','Scout','Subvert','Feint'],
    description:'An envoy can reinforce a defense, scout, weaken a garrison’s defenses or make a force appear larger.'},
  civic:{name:'Civic',slots:1,labels:['Keep','Port','Release','Doctrine'],
    description:'Civic orders include construction, releasing a buffer territory and changing the house’s doctrine.'}
};
const role={ADOPT_DOCTRINE:3,DEVELOP_PORT:1,BUILD_KEEP:0,RELEASE_BUFFER:2,SCOUT:1,FORTIFY:0,SUBVERT:2,FEINT:3};
function diplomatic(t){
  if(t.startsWith('OFFER_')||t.startsWith('PROPOSE_')||t==='UPGRADE_CONCORDAT')return 0;
  if(t.startsWith('ACCEPT_'))return 1;
  return ['CLAIM','ULTIMATUM','EMBARGO'].includes(t)?2:3;
}
export function choices(f,h,k){
  if(k==='marches')return f.moves.filter(m=>m.h===h).map(m=>({
    tag:m.owner===h?0:m.owner==='free'?1:2,detail:count(m.n,'troop')+' · '+place(m.from)+' → '+place(m.to)
  }));
  if(k==='diplomacy')return f.gestures.filter(a=>a.h===h).map(a=>({tag:diplomatic(a.type),detail:action(a)}));
  const a=k==='envoys'?f.orders[h].envoy:f.orders[h].civic;
  return a.type==='NONE'?[]:[{tag:role[a.type],detail:action(a)}];
}
function opening(f){
  const rows=houses.map(h=>{
    const cells=access(f,h);
    const n=cells.reduce((s,c)=>s+c.n,0);
    const label=cells.filter(c=>c.n>0).map(c=>
      `<span>${flag(c.k)} ${c.n}${c.allied?'<b aria-label="ally">✦</b>':''}</span>`).join('');
    return `<div class="access-row"><span>${flag(h)} ${icon('arrow')}</span>
      <div>${label||'None'}</div><strong>${n}</strong></div>`;
  });
  return `<details class="access"><summary>Whose territory was in reach? ${icon('down')}</summary>
    <p>Each row counts distinct rival sites this model could have marched into at the start of the round. A star marks a defensive pact or Concordat already in force.</p>
    ${rows.join('')}
    <p>The choices came from each model’s opening observation. Several routes can reach one site. A legal march can still break a treaty or lose a battle.</p></details>`;
}
function readout(f,k){
  return `<div class="survey-bar">
    <button data-shift="-1" aria-label="Previous round of orders" ${f.r===1?'disabled':''}>${icon('prev')}</button>
    <strong>Round ${num(f.r)} · ${kinds[k].name}</strong>
    <button data-shift="1" aria-label="Next round of orders" ${f.r===last?'disabled':''}>${icon('next')}</button>
    </div>
    ${houses.map(h=>{
      const actions=choices(f,h,k);
      return `<div class="order-line">${flag(h)}<div>${actions.map(a=>`<span><i class="cat-${a.tag}"></i>${erase(a.detail)}</span>`).join('')||(f.orders[h].absent?'No valid decision':'No accepted order')}</div></div>`;
    }).join('')}
    ${k==='marches'?opening(f):''}
    <div class="case-links"><button class="mini" data-round="${f.r}">See round ${num(f.r)} ${icon('arrow')}</button>
      <button class="mini" data-at="${f.r}" data-note="record">Review orders ${icon('arrow')}</button></div>`;
}
export function matrix(f,k='marches'){
  const spec=kinds[k];
  const headings=Object.entries(kinds).map(([x,y])=>`<button data-kind="${x}" aria-pressed="${x===k}">${y.name}</button>`).join('');
  const legend=spec.labels.map((label,i)=>`<span><i class="cat-${i}"></i>${label}</span>`).join('');
  const columns=records.map(a=>{
    const rows=houses.map(h=>choices(a,h,k));
    const text=rows.map((v,i)=>short(houses[i])+', '+(v.map(m=>spec.labels[m.tag]).join(' and ')||'none')).join('. ');
    const bars=rows.map(v=>`<span>${Array.from({length:spec.slots},(_,i)=>`<i class="cat-${v[i]?.tag??'none'}"></i>`).join('')}</span>`).join('');
    return `<button data-beat="${a.r}" aria-label="Round ${a.r}. ${text}" aria-pressed="${a.r===f.r}"><b>${a.r}</b>${bars}</button>`;
  }).join('');
  return `<div class="decision-grid" data-choice="${k}" data-position="${f.r}">
    <div class="switches">${headings}</div>
    <p>Every column is one round. Select it to see the orders. An empty bar means no accepted order in that slot.</p>
    <div class="rank-file"><aside><b>Round</b>${houses.map(h=>flag(h)).join('')}</aside>
      <div class="beats" role="group" aria-label="Orders by round" style="--n:${last}">${columns}</div>
    </div>
    <div class="order-key">${legend}<span><i class="cat-none"></i>Empty</span></div>
    <div class="order-focus">${readout(f,k)}</div>
    <p>${spec.description} See the round record for rejected orders.</p>
  </div>`;
}
export function selectOrders(d){
  const panel=document.querySelector('.decision-grid');
  if(!panel)return;
  const f=records[+panel.dataset.position-1];
  if(Object.hasOwn(kinds,d.kind)){
    panel.outerHTML=matrix(f,d.kind);
    document.querySelector(`[data-kind="${d.kind}"]`).focus({preventScroll:true});
    return;
  }
  const n=d.beat?Number(d.beat):f.r+Number(d.shift);
  if(!records[n-1])return;
  panel.dataset.position=n;
  for(const btn of panel.querySelectorAll('[data-beat]'))btn.setAttribute('aria-pressed',String(+btn.dataset.beat===n));
  const root=panel.querySelector('.order-focus'),focused=root.contains(document.activeElement);
  const expanded=!!root.querySelector('.access[open]');
  root.innerHTML=readout(records[n-1],panel.dataset.choice);
  if(expanded)root.querySelector('.access').open=true;
  if(focused){
    const target=root.querySelector(`[data-shift="${d.shift}"]:not(:disabled)`)||panel.querySelector(`[data-beat="${n}"]`);
    target.focus({preventScroll:true});
  }
}
