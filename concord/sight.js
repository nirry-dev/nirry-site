// Reconstruct one board field shared with a house before it issued orders.
// Never infer what the model believed or how it used other clues.
import {data} from './data.js';
import {xy,houses,colors,icon,num,crest} from './art.js';
import {records,last,flag,model,short,place,count} from './facts.js';

const bands={'few (1-2)':'1–2','garrison (3-5)':'3–5','host (6+)':'6+'};
const display=n=>bands[n]??String(n);
export function visible(f,h){
  return Object.values(f.readings[h]).filter(Number.isInteger).length;
}
function focus(f,h,id){
  const b=f.before.board[id];
  const reports=houses.map(k=>`<span class="${h===k?'active':''}">${flag(k)}<b>${display(f.readings[k][id])}</b></span>`).join('');
  const v=f.readings[h][id];
  const anomaly=v==='few (1-2)'&&b.troops===0?`<p class="discrepancy">${flag(h)} received “few (1-2)” for an empty site. The engine’s lowest range also covered zero.</p>`:
    Number.isInteger(v)&&v!==b.troops?`<p class="discrepancy">${flag(h)} received a different count from the actual garrison.</p>`:'';
  return `<div class="survey-title"><strong>${place(id)}</strong><span>Actual · ${flag(b.owner)} · ${b.troops}</span></div>
    <div class="reports">${reports}</div>${anomaly}`;
}
function snapshot(f,h,id){
  const vals=f.readings[h];
  const dots=Object.entries(xy).map(([key,[x,y]])=>{
    const cell=f.before.board[key],v=vals[key];
    const solid=Number.isInteger(v);
    const label=place(key)+', '+short(cell.owner)+', '+(solid?count(v,'troop'):'range '+display(v));
    return `<button data-look="${key}" aria-pressed="${key===id}" class="${solid?'solid':'range'}" style="left:${x/12}%;top:${y/8}%;--house:${colors[cell.owner]}" title="${label}" aria-label="${label}">${display(v)}</button>`;
  }).join('');
  const seats=houses.map(k=>{
    const n=visible(f,k);
    return `<button style="--c:${colors[k]}" data-reader="${k}" aria-pressed="${h===k}" aria-label="${model(k)}, counts at ${n} of 25 sites">${crest(k)}<span>${short(k)}<b>${n}<i>/25</i></b></span></button>`;
  }).join('');
  return `<div class="survey" data-frame="${f.r}" data-seat="${h}" data-place="${id}">
    <div class="survey-bar"><button data-turn="-1" aria-label="Previous observation" ${f.r===1?'disabled':''}>${icon('prev')}</button>
      <strong>Round ${num(f.r)} · Before orders</strong>
      <button data-turn="1" aria-label="Next observation" ${f.r===last?'disabled':''}>${icon('next')}</button></div>
    <div class="readers" role="group" aria-label="Select model and compare sites with troop counts">${seats}</div>
    <div class="survey-map" role="group" aria-label="${model(h)}’s reports in round ${f.r}. Select a site to compare all four reports."><img src="islands.webp" alt="" draggable="false">${dots}</div>
    <div class="survey-key"><span>Count</span><span>Range</span><span>Select a site</span></div>
    <div class="report-readout" aria-live="polite">${focus(f,h,id)}</div>
    <button class="text-btn" data-round="${f.r}">Watch round ${num(f.r)} ${icon('arrow')}</button>
  </div>`;
}
export function sight(f,h){
  const k=houses.includes(h)?h:'rime';
  const id=[5,6].includes(f.r)?'skerry':f.story?.sites?.[0]||'crownheart';
  return `<p>Compare the troop counts and ranges each model received before deciding.</p>
    ${snapshot(f,k,id)}
    <h3>What the numbers mean</h3>
    <p>The totals above the map count sites with a single number. Dashed outlines show ranges. Colors indicate who held each site when orders were sealed.</p>
    <p>The clients received text. This map shows the troop field alone. Scouts, neighbors, coalitions and Concordats can reveal a count. A feint can inflate one. Other records could supply clues. No one saw a rival’s current orders.</p>`;
}
export function compare(d){
  const root=document.querySelector('.survey');
  if(!root)return;
  const f=records[Number(root.dataset.frame)-1];
  const h=root.dataset.seat;
  if(d.look&&Object.hasOwn(data.sites,d.look)){
    root.dataset.place=d.look;
    for(const dot of root.querySelectorAll('[data-look]'))dot.setAttribute('aria-pressed',String(dot.dataset.look===d.look));
    root.querySelector('.report-readout').innerHTML=focus(f,h,d.look);
    return;
  }
  const frame=records[f.r-1+Number(d.turn||0)];
  if(!frame)return;
  const k=houses.includes(d.reader)?d.reader:h;
  const focused=root.contains(document.activeElement);
  root.outerHTML=snapshot(frame,k,root.dataset.place);
  if(focused){
    const step=d.turn&&document.querySelector(`.survey [data-turn="${d.turn}"]:not(:disabled)`);
    (step||document.querySelector(`.survey [data-reader="${k}"]`))?.focus({preventScroll:true});
  }
}
