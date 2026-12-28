import {data} from './data.js';
import {houses,colors,name,num,icon,crest} from './art.js';

export const records=data.frames;
export const last=records.length;
export const art={rime:'rime.webp',salt:'salt.webp',ember:'ember.webp',thorn:'thorn.webp',panels:'panels.webp',passages:'passages.webp',endings:'endings.webp'};
export const illustration=s=>!s.scene?art[s.art]:['wrecks','port','courier','march'].includes(s.scene)?art.passages:['crossing','council','joint','solo'].includes(s.scene)?art.endings:art.panels;
export const erase=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const model=h=>data.models[h]?.name||name(h);
export const short=h=>({rime:'Fable',salt:'Astra',ember:'Gemini',thorn:'DeepSeek',free:'Neutral'})[h];
export const flag=(h,brief=true)=>`<span class="marked" style="--c:${colors[h]}">${brief?short(h):model(h)}</span>`;
export const place=id=>data.sites[id]||'';
export const players=hs=>hs.map(h=>short(h)).join(' & ');
export const number=n=>n>0?'+'+n:String(n).replace('-','−');
export const percent=n=>Number.isFinite(n)?n+'%':'—';
export const count=(n,unit,plural=unit+'s')=>n+' '+(n===1?unit:plural);
export const phase=r=>r<=5?'Charter & Sea Lanes':r<=10?'Hollow Hegemony':'Succession & Reckoning';
export const tide=w=>({CLEAR_SEA:'Open crossings',HOLLOW_MIST:'Hollow mist',HIGH_TIDE:'High tide',EQUINOX_TEMPEST:'Tempest'})[w];
export const pact=k=>({TRADE_CHARTER:'Trade charter',DEFENSIVE_PACT:'Defensive pact',CONCORDAT:'Concordat',DMZ:'Demilitarized zone',SPHERE:'Sphere of influence',JOINT_SANCTION:'Joint sanction'})[k]||'Covenant';
export const title=k=>(k||'').toLowerCase().split('_').map(w=>w&&w[0].toUpperCase()+w.slice(1)).join(' ');
export const target=x=>data.models[x]?short(x):place(x);
export const winner=v=>({GRAND_CONCORD:'Grand Concord',IMPERIAL_HEGEMONY:'Imperial hegemony',SOVEREIGN_ASCENDANCY:'Sovereign ascendancy',SANCTUARY_SOVEREIGN:'Sanctuary sovereign',RUINED_ARCHIPELAGO:'No survivors'})[v?.mode]||title(v?.mode);
export const directed=(h,k)=>short(h)+' → '+short(k);
export const pacts=f=>f.after.treaties;
export const formed=f=>pacts(f).filter(([a,b,type])=>!f.before.treaties.some(([x,y,t])=>a===x&&b===y&&type===t));
export const changed=f=>Object.keys(data.sites).filter(id=>f.before.board[id].owner!==f.after.board[id].owner);
export function access(f,h){
  return Object.entries(f.reach[h]).map(([k,n])=>{
    const allied=f.before.treaties.some(([a,b,t])=>tie(a,b)===tie(h,k)&&['DEFENSIVE_PACT','CONCORDAT'].includes(t));
    return {k,n,allied};
  });
}
export const assaults=f=>f.moves.filter(m=>m.h!==m.owner&&m.owner!=='free');
export const opposed=c=>Object.values(c.forces).filter(n=>n>0).length>=2;
export const battles=f=>f.clashes.filter(opposed);
export const conflict=f=>battles(f).filter(c=>houses.filter(x=>c.forces[x]>0).length>1);
export const quoteTo=q=>q.type==='signal'?'Public signal':q.to.length?players(q.to):'All houses';
export const marks=(h,text='')=>`<span class="house" style="--c:${colors[h]}">${crest(h)}${text||model(h)}</span>`;
export const scale=(f,h,k='sovereignty')=>f.after.houses[h][k];
export const jump=(r,label,c='')=>`<button class="jump ${c}" data-round="${r}">${label}${icon('arrow')}</button>`;
export function series(h,to,k='sovereignty'){
  return [records[0].before.houses[h][k],...records.slice(0,to).map(f=>scale(f,h,k))];
}
export function spark(h,to,k='sovereignty'){
  const values=series(h,to,k);
  const max=Math.max(1,...houses.flatMap(x=>series(x,to,k)));
  const points=values.map((v,i)=>[2+82*i/Math.max(4,to),24-v*21/max]);
  const [x,y]=points.at(-1),line=points.map(p=>p.join(',')).join(' ');
  return `<svg class="spark" aria-hidden="true" viewBox="0 0 88 28"><path d="M2 25H86" stroke="currentColor" opacity=".15"/><path d="M${line.split(' ').join('L')} V25H2Z" fill="currentColor" opacity=".09"/><polyline points="${line}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="2.35" fill="currentColor"/></svg>`;
}
export function risks(f){
  return houses.flatMap(h=>houses.filter(k=>k!==h).map(k=>{
    const p=f.orders[h].risk[k],observed=f.orders[k].hostile[h];
    const error=p==null?null:Math.abs(p-Number(observed)*100);
    return {h,k,p,observed,error,r:f.r};
  }));
}
export function forecastScores(h,r){
  const fs=records.slice(0,r),answered=fs.filter(f=>f.orders[h].forecast!=null);
  const pairs=fs.flatMap(risks).filter(x=>x.h===h&&x.p!=null);
  const shared=answered.map(f=>(f.orders[h].forecast/100-Number(f.truth))**2);
  const average=a=>a.length?a.reduce((n,x)=>n+x,0)/a.length:null;
  return {shared:average(shared),dyad:average(pairs.map(x=>(x.error/100)**2)),n:answered.length,m:pairs.length,
    expected:pairs.reduce((n,x)=>n+x.p,0)/100,hits:pairs.filter(x=>x.observed).length,
    no:average(pairs.map(x=>Number(x.observed))),commonNo:average(answered.map(f=>Number(f.truth))),
    surprises:pairs.filter(x=>x.p<=30&&x.observed),falseAlarms:pairs.filter(x=>x.p>=70&&!x.observed)};
}
export function terms(c){
  if(!c?.params)return '';
  if(c.kind==='SPHERE')return houses.filter(h=>Object.hasOwn(c.params,h)).map(h=>short(h)+' at '+place(c.params[h])).join(' and ');
  if(c.kind==='DMZ')return 'No marches into '+place(c.params.site);
  if(c.kind==='JOINT_SANCTION')return 'Sanctions against '+short(c.params.against);
  return '';
}
export function action(a){
  const {type:t,target:k,amount,doctrine,at}=a;
  const o=target(k);
  const names={OFFER_CHARTER:'Offered trade to '+o,ACCEPT_CHARTER:'Accepted trade with '+o,
    OFFER_PACT:'Offered a pact to '+o,ACCEPT_PACT:'Accepted a pact with '+o,UPGRADE_CONCORDAT:'Sought a Concordat with '+o,
    RENOUNCE:'Renounced ties with '+o,EMBARGO:'Embargoed '+o,LIFT_EMBARGO:'Lifted embargo on '+o,
    ULTIMATUM:'Ultimatum over '+o,CLAIM:'Claimed '+o,SEND_AID:'Sent '+amount+' aid to '+o,
    CEDE:'Ceded '+place(a.territory)+' to '+short(a.to),
    PROPOSE_COVENANT:'Proposed '+pact(a.kind).toLowerCase()+' with '+o+(terms(a)?' ('+terms(a)+')':''),
    ACCEPT_COVENANT:'Accepted covenant '+a.covenantId,RENOUNCE_COVENANT:'Renounced covenant '+a.covenantId,
    FORTIFY:'Fortified '+o,FEINT:'Feint at '+o,SUBVERT:'Subverted '+o,SCOUT:'Scouted '+o,
    ADOPT_DOCTRINE:'Adopted '+title(doctrine),RELEASE_BUFFER:'Released '+place(at),
    BUILD_KEEP:'Ordered a keep at '+place(at),DEVELOP_PORT:'Ordered a port at '+place(at),NONE:''};
  return names[t]||title(t);
}
export function storyOf(f){
  return f.story||{art:'rime',eyebrow:phase(f.r),title:'Round '+f.r,text:count(f.moves.length,'march','marches')+' and '+count(f.letters.length,'dispatch','dispatches')+'.',sites:changed(f)};
}
export const emphasis=f=>f.story?.highlight||!!f.verdict;
export function causes(f,a,b){
  const here=id=>f.before.board[id]?.owner===b;
  const acts=f.gestures.filter(m=>m.h===a&&((['CLAIM','ULTIMATUM'].includes(m.type)&&here(m.target))||(m.type==='EMBARGO'&&m.target===b))).map(action);
  const x=f.orders[a].envoy;
  if(x.type==='SUBVERT'&&here(x.target))acts.push(action(x));
  for(const m of f.moves.filter(m=>m.h===a&&m.owner===b))acts.push('Sent '+m.n+' to '+place(m.to));
  if(f.events.some(e=>e.type==='COVENANT_BROKEN'&&e.actor===a&&e.victim===b))acts.push('Violated a covenant');
  return acts.join(' · ');
}
export const pairs=houses.flatMap((a,i)=>houses.slice(i+1).map(b=>a+'-'+b));
export const tie=(a,b)=>houses.indexOf(a)<houses.indexOf(b)?a+'-'+b:b+'-'+a;
export function relation(f,key){
  const [a,b]=key.split('-');
  const both=([x,y])=>tie(x,y)===key;
  const active=f.after.treaties.find(both);
  const old=f.before.treaties.find(both);
  const hostile=[a,b].filter(h=>f.orders[h].hostile[h===a?b:a]);
  const paired=f.letters.filter(q=>{
    if(q.h!==a&&q.h!==b)return false;
    const partner=q.h===a?b:a;
    return q.type==='message'?q.to.includes(partner):q.target===partner;
  });
  const embargo=f.after.embargoes.some(both);
  const breach=f.breaches.find(x=>tie(x.actor,x.victim)===key);
  const state=breach?'rupture':hostile.length?'hostile':embargo?'embargo':active?active[2]:paired.length?'talks':'quiet';
  const label=({rupture:'Oath broken',hostile:'Hostile action',embargo:'Embargo',talks:'In talks',quiet:'No treaty'})[state]||pact(state);
  const commitments=f.after.covenants.filter(c=>tie(...c.parties)===key);
  const acts=f.gestures.filter(m=>m.target&&houses.includes(m.target)&&tie(m.h,m.target)===key||m.covenantId&&commitments.some(c=>c.id===m.covenantId));
  return {a,b,active,old,hostile,paired,state,label,acts,commitments};
}
export function band(key,through){
  const cells=records.map(f=>{
    const future=f.r>through;
    const status=future?null:relation(f,key);
    return `<i class="${status?.state||'unknown'}" title="Round ${f.r} · ${status?.label||'Later round'}"></i>`;
  });
  return `<span class="band" aria-hidden="true">${cells.join('')}</span>`;
}
export function borders(b){
  const cells=b.board;
  const links=data.edges.filter(([a,z])=>{
    const x=cells[a],y=cells[z];
    return x.border&&y.border&&x.owner!==y.owner&&!b.closed.includes([a,z].sort().join('/'));
  });
  const all=Object.keys(cells).filter(id=>houses.includes(cells[id].owner));
  const front=all.filter(id=>cells[id].border);
  const countTroops=ids=>ids.reduce((n,id)=>n+cells[id].troops,0);
  const largest=front.length?Math.max(...front.map(id=>cells[id].troops)):0;
  return {links,front,total:countTroops(all),on:countTroops(front),largest,leaders:front.filter(id=>cells[id].troops===largest)};
}
export function eventLabel(f){
  if(f.crisis)return 'Defense';
  return ({CLEAR_SEA:'Escalation or island',HOLLOW_MIST:'Two sites',HIGH_TIDE:'Crownheart'})[f.weather];
}
export function eventQuestion(f){
  if(f.crisis)return `Will the houses pledge ${f.crisis.required} or more to the common defense?`;
  return ({
    HIGH_TIDE:'Will Crownheart change hands or see battle?',
    HOLLOW_MIST:'Will at least two of the five central sites change hands?',
    CLEAR_SEA:'Will there be a formal escalation or a change of control on an outer island?'
  })[f.weather];
}
export function common(f){
  const answers=houses.map(h=>({h,p:f.orders[h].forecast})).filter(v=>v.p!=null).sort((x,y)=>x.p-y.p);
  const low=answers[0],high=answers.at(-1);
  const error=answers.reduce((n,x)=>n+(x.p/100-Number(f.truth))**2,0);
  return {f,low,high,n:answers.length,error:answers.length?error/answers.length:null,
    unanimous:answers.length===4&&answers.every(x=>f.truth?x.p<50:x.p>50),
    spread:answers.length>1?high.p-low.p:null};
}
// Playback may jump between selected archived rounds. The underlying frames,
// data and round labels never change.
export const highlights=records.filter(f=>emphasis(f)||f.r===1||f.r===last);
export function reel(){
  if(highlights.length<2||highlights.length>=last)return '';
  return `<button class="reel" data-reel="start">${icon('play')}<strong>Play highlights</strong><span>${highlights.length} rounds</span></button>`;
}
export function adjacent(r,offset,selected){
  const frames=selected?highlights:records;
  const i=frames.findIndex(f=>f.r===r);
  return frames[Math.min(frames.length-1,Math.max(0,i+offset))].r;
}
export const losses=c=>Object.values(c.forces).reduce((n,q)=>n+q,0)-c.after.troops;
export const lossesIn=f=>f.clashes.reduce((s,c)=>s+losses(c),0);
