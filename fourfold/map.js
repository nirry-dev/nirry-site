import {data} from './data.js';
import {xy,colors,name,houses,tag,icon,crest,num,glyph,btn} from './art.js';

import {model,short,place,flag,percent,opposed,tide,pact,formed,storyOf,risks,assaults,players,tie,borders,battles,lossesIn} from './facts.js';
const $=s=>document.getElementById(s);
const key=(a,b)=>a<b?a+'/'+b:b+'/'+a;
const gold='#f3d296',red='#ff8d66',green='#90ffde',ice='#9fddff';
const posts={rime:[593,91],salt:[1001,326],ember:[596,624],thorn:[189,320]};
const at=([x,y])=>`left:${x/12}%;top:${y/8}%`;
const path=([x,y],[u,v],w=.1)=>`M${x} ${y}Q${(x+u)/2+(v-y)*w} ${(y+v)/2-(u-x)*w} ${u} ${v}`;
const above=(p,html,c='')=>`<div class="an ${c}" style="${at(p)}">${html}</div>`;
const badge=(p,t,k,c='')=>above(p,icon(k)+t,'mapbadge '+c);
const defs=`<defs>
<radialGradient id="flare"><stop stop-color="#ffb760" stop-opacity=".78"/><stop offset=".23" stop-color="#ff5820" stop-opacity=".49"/><stop offset="1" stop-color="#9d1c10" stop-opacity="0"/></radialGradient>
<radialGradient id="light"><stop stop-color="#defcfd" stop-opacity=".45"/><stop offset="1" stop-color="#60deed" stop-opacity="0"/></radialGradient>
<filter id="halo" x="-120%" y="-120%" width="340%" height="340%"><feGaussianBlur stdDeviation="4"/></filter>
</defs>`;
function ribbon(d,c,type='march',thin=false) {
  const signal=type==='pact';
  const dash=signal?'stroke-dasharray="5 9"':'';
  const sw=thin?3:signal?3.3:6.5;
  return `<g fill="none" stroke-linecap="round">
    <path d="${d}" stroke="#07151b" opacity=".85" stroke-width="${sw+4}"/>
    <path d="${d}" stroke="${c}" stroke-width="${sw+3}" opacity=".72" filter="url(#halo)"/>
    <path d="${d}" stroke="${c}" stroke-width="${sw}" ${dash}/>
    <path d="${d}" stroke="#fffbea" stroke-width="${thin?1.8:2.7}" pathLength="100" class="flow ${type}"/>
  </g>`;
}
function route(a,b,c,w,thin=false) {
  const [x,y]=xy[a], [u,v]=xy[b];
  const theta=Math.atan2(v-y+(u-x)*2*w,u-x-(v-y)*2*w);
  const r=thin?15:26;
  return ribbon(path(xy[a],xy[b],w),c,'march',thin)+
    `<path d="M-21-11 5 0-21 11-15 0Z" stroke="#19202b" stroke-width="1" fill="${c}" transform="translate(${u-r*Math.cos(theta)} ${v-r*Math.sin(theta)}) rotate(${theta*180/Math.PI}) scale(${thin?.74:1.12})"/>`;
}
function halo(id,attack=true){
  const [x,y]=xy[id];
  return `<g transform="translate(${x} ${y})"><circle r="103" fill="url(#${attack?'flare':'light'})" class="flame"/><g fill="none" stroke="${attack?red:green}"><circle r="31" stroke-width="1.6"/><circle r="38" class="rip"/><circle r="47" stroke-dasharray="1 9" stroke-width="2"/></g></g>`;
}
function crossing(a,b){
  const [x,y]=xy[a],[u,v]=xy[b];
  return `<g stroke="#87d5ff" fill="none"><path d="M${x} ${y}L${u} ${v}" stroke-width="2" stroke-dasharray="3 5"/><g transform="translate(${(x+u)/2} ${(y+v)/2})"><circle r="10" fill="#0a243c"/><path d="M-4 -4 4 4m-8 0 8-8" stroke-width="2.2"/></g></g>`;
}

// Curvature follows the rim of the archipelago for neighbors. The two
// cross-court links curve away from Crownheart so they stay legible together.
function linkCurve(a,b){
  const [i,j]=[houses.indexOf(a),houses.indexOf(b)];
  const n=(j-i+4)%4;
  const w=n===1?.46:n===3?-.46:[.82,-.3,-.82,.3][i];
  const [x,y]=posts[a],[u,v]=posts[b];
  const t=n===2?.48:.5;
  const mx=x+(u-x)*t+2*(v-y)*w*t*(1-t);
  const my=y+(v-y)*t-2*(u-x)*w*t*(1-t);
  return {d:path(posts[a],posts[b],w),p:[mx,my]};
}
function arc(a,b,label,k='accord',mood='mint',thin=false,caption='') {
  const {d,p}=linkCurve(a,b);
  const c={mint:green,hot:red,gold,ice,quiet:'#92a9c1'}[mood];
  const badgeText=label==='Defensive pact'?'<span>Defensive</span> Pact':label;
  const title=(caption||players([a,b]))+' · Read exchange';
  return {line:`<g data-link="${tie(a,b)}">${ribbon(d,c,'pact',thin)}</g>`,mark:`<button class="an mapbadge ${mood} ${thin?'minor':''}" data-pair="${tie(a,b)}" style="${at(p)}" title="${title}" aria-label="${title}">${icon(k)}${badgeText}</button>`};
}
function houseMarker(h,b,view){
  const status=view==='forecasts'?percent(viewRisk(h,b)):name(h);
  return `<button data-house="${h}" class="standard" title="Follow ${model(h)} · House ${name(h)}" style="${at(posts[h])};--c:${colors[h]}">
    ${crest(h)}<span><b>${model(h)}</b><i>${short(h)}</i><small>${status}</small></span></button>`;
}
const position={whitmere:'over',frostgate:'over',ashvale:'left',hollowpeak:'right',gannetrock:'under',skerry:'under',greywatch:'over',oldquarry:'under',lanternfold:'left',mistralford:'right',tidecross:'over',driftmouth:'under',ironwood:'over',gallowmark:'under',miragewells:'right',sunkengate:'left'};
function dot(id,b,featured,expanded,selected,armies) {
  const x=b.board[id],c=colors[x.owner],label=data.sites[id];
  const crown=id==='crownheart',t=featured||expanded||crown;
  const size=1.1+Math.sqrt(x.troops)*.58;
  const frontier=armies&&x.border;
  const title=label+' · '+model(x.owner)+' · '+x.troops+' troops'+(frontier?' · Open border':'');
  const cls=['dot',armies?'garrison':'',frontier?'frontier':'',x.keep?'keep':'',featured?'focus':'',expanded?'numbered':'',crown?'capital':'',selected===id?'chosen':''].join(' ');
  return `<button data-site="${id}" class="${cls}" style="${at(xy[id])};--c:${c};--size:${size}cqw" title="${title}" aria-label="${title}" aria-expanded="${selected===id}">
      <i>${t||armies?x.troops:''}</i>${t?`<span class="${position[id]||'under'}">${crown?icon('crown'):''}${label}</span>`:''}</button>`;
}
const viewRisk=(h,f)=>f.orders[h].forecast;
function causeways(board,open){
  return data.edges.map(([a,b])=>{
    if(board.closed.includes(key(a,b)))return crossing(a,b);
    if(!open)return '';
    const c=board.board[a].owner===board.board[b].owner?colors[board.board[a].owner]:gold;
    return `<path d="${path(xy[a],xy[b],0)}" fill="none" stroke="#051221" opacity=".72" stroke-width="3"/><path d="${path(xy[a],xy[b],0)}" fill="none" stroke="${c}" opacity=".78" stroke-width="1.9" stroke-dasharray="4 6"/>`;
  }).join('');
}

function column(m,w,state){
  const c=colors[m.h];
  const curve=path(xy[m.from],xy[m.to],w);
  const width=$('map').offsetWidth;
  const size=Math.max(1.13,Math.min(2.95,(width<580?875:1030)/width));
  return `<g class="column${state.playing||state.paused?' once':''}" style="--pace:${3.6/state.speed}s;animation-delay:${-state.cue/state.speed}ms;offset-path:path('${curve}')" data-formation="${m.h}" data-route="${curve}" data-radius="${14*size}">
    <title>${model(m.h)} · ${m.n} from ${place(m.from)} to ${place(m.to)}</title>
    <g transform="scale(${size})"><circle r="13" stroke="#051728" stroke-width="3" fill="${c}"/><circle r="10" fill="none" stroke="#051728" stroke-opacity=".36"/>
    <text fill="#041421" text-anchor="middle" y="5.1" font-size="15" font-weight="bold" font-family="sans-serif">${m.n}</text></g></g>`;
}
// One timed impact per recorded battle, at the convergence of the orders.
// The halo is purely illustrative, with no animation on an unopposed landing.
function impact(c,state){
  const [x,y]=xy[c.id];
  const scale=$('map').offsetWidth<560?1.36:1;
  const vs=houses.filter(h=>c.forces[h]>0);
  const spokes=Array.from({length:18},(_,i)=>{
    const a=Math.PI*2*i/18+.22*Math.cos(2*i);
    const x=Math.cos(a),y=Math.sin(a),len=29+(i*41%31);
    const hue=i%3===0?colors[vs[i%vs.length]]:'#ffdc9b';
    return `<path d="M${(len*x).toFixed(2)} ${(len*y).toFixed(2)}l${(x*(i%6+4)).toFixed(2)} ${(y*(i%6+4)).toFixed(2)}" stroke="${hue}" stroke-width="${i%2+1}" stroke-linecap="round"/>`;
  }).join('');
  const rate=3.6/state.speed;
  return `<g transform="translate(${x} ${y}) scale(${scale})" data-impact="${c.id}" class="impact${state.playing||state.paused?' once':''}" style="--period:${rate}s;--lag:${-state.cue/state.speed}ms">
    <circle r="64" fill="url(#flare)" class="flash"/><g class="front"><circle r="36" fill="none" stroke="#ffe0ad" stroke-width="1.8"/>${spokes}</g>
  </g>`;
}
function claimMark(id){
  const [x,y]=xy[id];
  const r=Math.max(30,Math.min(48,20000/$('map').offsetWidth));
  return `<g data-claim="${id}" transform="translate(${x} ${y})" fill="none" stroke="${red}">
    <circle r="${r}" stroke-width="3" stroke-dasharray="13 5" opacity=".9"/>
    <circle r="${r+5}" opacity=".6"/><title>Claim on ${place(id)}</title></g>`;
}
function marches(f,story,state){
  const targets=new Set(story.sites||[]);

  const actions=f.moves.slice().sort((a,b)=>Number(a.owner!==a.h)-Number(b.owner!==b.h));
  let lines='',tags='',columns='';
  // Compare the two actual Concordats. While the columns travel, labels
  // use opening values. After resolution they use the closed position.
  const finalBids=state.orders&&f.verdict?.omission;
  const comparison=finalBids?[finalBids.winners,f.verdict.winners]:story.compare;
  if(comparison){
    const x=state.orders?f.before.houses:f.after.houses;
    for(const [a,b] of comparison){
      const n=x[a].sovereignty+x[b].sovereignty;
      const {line,mark}=arc(a,b,n+' pts','crown','gold',false,players([a,b])+' · '+n+' combined points');
      lines+=line;tags+=mark;
    }
  }
  for(const m of f.gestures)if(m.type==='CLAIM'&&xy[m.target]){
    lines+=claimMark(m.target);targets.add(m.target);
  }
  if(story.link&&!finalBids) {
    const [a,b,label,mood='mint',symbol='accord']=story.link;
    const {line,mark}=arc(a,b,label,symbol,mood);
    lines+=line;tags+=mark;
  }
  for(const id of targets) {
    const clash=f.clashes.find(c=>c.id===id);
    if(clash&&opposed(clash))lines+=halo(id,houses.filter(h=>clash.forces[h]>0).length>1);
  }
  for(const m of actions) {
    const attack=m.owner!==m.h&&m.owner!=='free';
    const primary=attack||targets.has(m.to);
    const c=attack?red:colors[m.h];
    const w=actions.some(n=>n.to===m.from&&n.from===m.to)?.30:.15;
    lines+=`<g opacity="${primary?'1':'.7'}">${route(m.from,m.to,c,w,!primary)}</g>`;
    if(state.orders)columns+=column(m,w,state);
  }
  const hits=state.orders&&state.motion?battles(f).map(c=>impact(c,state)).join(''):'';
  return {lines:lines+hits,columns,tags,targets};
}
function diplomacy(f,before=false){
  const snapshot=before?f.before:f.after;
  let lines='',tags='';
  const rising=formed(f),targets=new Set();
  const seen=new Set();
  const add=(a,b,label,k,mood,thin=false)=>{
    if(!a||!b||!posts[a]||!posts[b]||seen.has(key(a,b)))return;
    const {line,mark}=arc(a,b,label,k,mood,thin);
    lines+=line;tags+=mark;seen.add(key(a,b));
  };
  if(!before)for(const o of f.breaches)add(o.actor,o.victim,'Oath broken','broken','hot');
  if(!before){
    for(const m of f.gestures)if(m.type==='CLAIM'&&xy[m.target]){
      add(m.h,f.before.board[m.target].owner,'Claim','sword','hot');
      lines+=claimMark(m.target);targets.add(m.target);
    }
    for(const m of assaults(f))add(m.h,m.owner,'Attack','sword','hot');
  }
  for(const [a,b] of snapshot.embargoes)add(a,b,'Embargo','broken','hot');
  for(const [a,b,t] of snapshot.treaties){
    const fresh=!before&&rising.some(([x,y])=>x===a&&y===b);
    add(a,b,pact(t),t==='CONCORDAT'?'crown':'accord',t==='CONCORDAT'?'gold':'mint',!fresh);
  }
  if(before)return {lines,tags,targets:new Set()};
  for(const o of f.gestures){
    if(!/^(OFFER_|UPGRADE_|PROPOSE_)/.test(o.type))continue;
    add(o.h,o.target,'Offer','letter','ice',true);
  }
  for(const l of f.letters)if(l.type==='message')for(const to of l.to)add(l.h,to,'Letter','letter','quiet',true);
  return {lines,tags,targets};
}
function forecasts(f,before=false){
  const threats=risks(f).filter(x=>x.p!=null).sort((a,b)=>before?b.p-a.p:b.error-a.error);
  let lines='',tags='';
  const seen=new Set();
  const pool=!before&&threats.some(x=>x.observed)?threats.filter(x=>x.observed):threats;
  for(const {h,k,p,observed} of pool){
    if(seen.size>=3||seen.has(key(h,k))||p==null)continue;
    const hit=!before&&observed;
    const desc=short(h)+' estimated '+percent(p)+' risk of hostility from '+short(k);
    const {line,mark}=arc(k,h,'<span>'+short(h)+' ·</span> '+percent(p),hit?'sword':'eye',hit?'hot':'ice',true,desc);
    lines+=line;tags+=mark;seen.add(key(h,k));
  }
  if(before)return {lines,tags,targets:new Set()};
  for(const m of assaults(f))lines+=route(m.from,m.to,red,.15,true);
  return {lines,tags,targets:new Set(assaults(f).map(m=>m.to))};
}
function deployments(b,f,before){
  const {links,leaders}=borders(b);
  let lines='';
  for(const [a,k] of links){
    const [x,y]=xy[a],[u,v]=xy[k];
    const h=b.board[a].owner,t=b.board[k].owner;
    const mid=[(x+u)/2,(y+v)/2];
    lines+=`<g data-border="${a}-${k}" fill="none"><path d="M${x} ${y}L${u} ${v}" stroke="#061220" stroke-width="6" opacity=".7"/><path d="M${x} ${y}L${mid.join(' ')}" stroke="${colors[h]}" stroke-width="2.5"/><path d="M${u} ${v}L${mid.join(' ')}" stroke="${colors[t]}" stroke-width="2.5"/><path d="M-5 0L0 -5 5 0 0 5Z" fill="#ffe1a3" stroke="#1d1a26" stroke-width="1.4" transform="translate(${mid.join(' ')})"/></g>`;
  }
  if(!before)for(const h of houses){
    const order=f.orders[h].envoy;
    if(order.type!=='FORTIFY')continue;
    const [x,y]=xy[order.target];
    const z=$('map').offsetWidth<580?37:28;
    lines+=`<g data-fort="${order.target}" transform="translate(${x} ${y})" fill="none" stroke="#ffda93"><circle r="${z}" stroke-width="3" stroke-dasharray="4 5"/><circle r="${z+4}" stroke-width="1.3"/></g>`;
  }
  return {lines,tags:'',targets:new Set(leaders.length<=2?leaders:[])};
}
function legend(f,v,story){
  if(v==='forces')return '<span class="force-key"><b></b> Border</span><span class="force-key"><b></b> Interior</span><span class="force-key"><b></b> Fortified</span>';
  const list=v==='diplomacy'?[['accord','Pact','mint'],['crown','Concordat','gold'],...(f.gestures.some(m=>m.type==='CLAIM')?[['sword','Claim','hot']]:assaults(f).length?[['sword','Attack','hot']]:f.breaches.length||f.after.embargoes.length?[['broken','Rupture','hot']]:[['letter','Talks','ice']])]:
    v==='forecasts'?[['eye','Risk estimated','ice'],['sword','Hostility','hot']]:
    [['motion','March',''],...(story.link?.[2]==='Claim'?[['sword','Claim','hot']]:story.compare?[['crown','Pair score','gold']]:story.link?[['accord','Diplomacy','mint']]:[]),...(assaults(f).length?[['sword','Attack','hot']]:[])];
  const detail=v==='replay'&&battles(f).length?`<button data-note="combat" title="See battle losses through this round">${icon('sword')}${lossesIn(f)} lost ${icon('arrow')}</button>`:'';
  return '<span class="garrison"><i>3</i> Troops</span>'+list.map(([k,v,c])=>`<span class="${c}">${icon(k)}${v}</span>`).join('')+detail;
}
// Label positions are chosen in screen pixels, after text measurement. The
// anchor dots always remain on the painted sites. Distant names stay accessible
// through the site's exact button even when a very small screen is crowded.
export function fitLabels(){
  const layer=$('labels'),map=$('map');
  if(!layer.offsetWidth||map.classList.contains('dragging'))return;
  const r=el=>el.getBoundingClientRect();
  const box=r(map),moving=map.classList.contains('magnified');
  const outside=b=>b.left<box.left+2||b.right>box.right-2||b.top<box.top+2||b.bottom>box.bottom-2;
  const candidates=[...layer.querySelectorAll('.dot span,.mapbadge')];
  for(const node of candidates){
    node.style.removeProperty('translate');node.removeAttribute('data-tucked');
  }
  const barriers=[...map.querySelectorAll('.dot i,.standard,#dateline,#legend,#lens,#layers')].filter(el=>el.offsetWidth).map(r);
  // Prefer positions clear of the entire march, including the stretch on
  // either side of its midpoint. On a crowded phone the troop count stays on top.
  const travel=[],plane=r($('columns'));
  for(const group of $('columns').children){
    const d=document.createElementNS('http://www.w3.org/2000/svg','path');
    d.setAttribute('d',group.dataset.route);
    const len=d.getTotalLength(),rx=group.dataset.radius*plane.width/1200,ry=group.dataset.radius*plane.height/800;
    for(let i=2;i<=8;i++){
      const p=d.getPointAtLength(len*i/10);
      const x=plane.left+p.x*plane.width/1200,y=plane.top+p.y*plane.height/800;
      travel.push({left:x-rx,right:x+rx,top:y-ry,bottom:y+ry});
    }
  }
  const blocked=(b,list=barriers,pad=2)=>list.some(x=>x.left<b.right+pad&&x.right>b.left-pad&&x.top<b.bottom+pad&&x.bottom>b.top-pad);
  const sorted=candidates.map(node=>{
    const label=r(node),badge=node.classList.contains('mapbadge'),dot=badge?null:r(node.previousElementSibling);
    const claimed=!badge&&$('lines').querySelector(`[data-claim="${node.closest('.dot').dataset.site}"]`);
    const priority=claimed?-1:badge?0:node.closest('.capital')?1:node.closest('.focus')?2:3;
    const options=[label];
    const add=(cx,cy)=>{
      const w=label.width/2,h=label.height/2;
      const b={left:cx-w,right:cx+w,top:cy-h,bottom:cy+h};
      if(moving||!outside(b))options.push(b);
    };
    if(badge){
      const x=label.left+label.width/2,y=label.top+label.height/2;
      for(const n of [8,15,25,35,45]){
        for(const [u,v] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,-1],[1,-1],[-1,1]])add(x+u*n,y+v*n);
      }
    }else{
      const x=dot.left+dot.width/2,y=dot.top+dot.height/2;
      const dx=(dot.width+label.width)/2+4,dy=(dot.height+label.height)/2+4;
      for(const [p,q] of [[0,dy],[0,-dy],[dx,0],[-dx,0],[dx-4,dy-4],[-dx+4,dy-4],[dx-4,-dy+4],[-dx+4,-dy+4],[dx*.5,dy],[-dx*.5,dy],[dx*.5,-dy],[-dx*.5,-dy]])add(x+p,y+q);
    }
    if(dot){
      const dx=(dot.width+label.width)/2+2,dy=(dot.height+label.height)/2+2;
      const cx=dot.left+dot.width/2,cy=dot.top+dot.height/2;
      // Try offset labels at the shoreline before hiding a name.
      for(const gap of [0,4,8,12]){
        for(const x of [0,-.25,.25,-.55,.55,-.85,.85]){
          for(const s of [1,-1]){
            add(cx+x*dx,cy+s*(dy+gap));
            if(Math.abs(x)<.8)add(cx+s*(dx+gap),cy+x*dy);
          }
        }
      }
    }
    const allowed=options.filter(b=>(moving||!outside(b))&&!blocked(b));
    if(!moving&&allowed.length<4){
      for(const b of options){
        if(!outside(b)&&!blocked(b,barriers,.25)&&!allowed.includes(b))allowed.push(b);
      }
    }
    return {node,priority,allowed,label,ratio:label.width/node.offsetWidth};
  }).filter(x=>Number.isFinite(x.ratio)).sort((a,b)=>a.priority-b.priority||a.allowed.length-b.allowed.length);
  const chosen=[];
  for(const {node,priority,allowed,label,ratio} of sorted){
    const pick=allowed.find(b=>!blocked(b,chosen,2)&&!blocked(b,travel,.5))||allowed.find(b=>!blocked(b,chosen,2))||allowed.find(b=>!blocked(b,chosen,0));
    if(!pick){
      node.dataset.tucked='';
      continue;
    }
    chosen.push(pick);
    if(pick!==label)node.style.translate=((pick.left-label.left)/ratio)+'px '+((pick.top-label.top)/ratio)+'px';
  }
}
export function renderMap(f,state){
  const view=state.view,b=state.before||state.orders?f.before:f.after;
  const story=storyOf(f);
  const m=view==='forces'?deployments(b,f,state.before):view==='diplomacy'?diplomacy(f,state.before):view==='forecasts'?forecasts(f,state.before):marches(f,story,state);
  const hidden=state.before&&view==='replay';
  const dots=Object.keys(data.sites).map(id=>dot(id,b,m.targets.has(id),state.detail,state.site,view==='forces')).join('');
  const postsHTML=houses.map(h=>houseMarker(h,f,view)).join('');
  $('map').dataset.view=view;
  $('map').dataset.weather=f.weather;
  $('map').classList.toggle('detailed',state.detail);
  $('map').classList.toggle('before',state.before);
  $('map').classList.toggle('orders-open',state.orders);
  $('lines').innerHTML=defs+causeways(b,state.roads)+(hidden?'':m.lines);
  $('columns').innerHTML=m.columns||'';
  $('labels').innerHTML=dots+postsHTML+(hidden||state.detail?'':m.tags);
  $('dateline').innerHTML=`<strong><b>R</b><i>ound </i>${num(f.r)}</strong><span>${icon(f.crisis?'tide':f.weather==='HIGH_TIDE'?'tide':'wind')}${tide(f.weather)}</span>`;
  $('layers').innerHTML=glyph('data-config aria-expanded="'+!!state.config+'"','Map controls','layer','config')+'<div class="toolbox">'+glyph('data-zoom="1"'+(state.zoom>=2.4?' disabled':''),'Zoom in','plus')+
    glyph('data-zoom="-1"'+(state.zoom<=1?' disabled':''),'Zoom out','minus')+
    glyph('data-zoom="0"','Fit map','fit')+
    glyph(`data-layer="detail" aria-pressed="${state.detail}"`,'All site names and troop counts','label')+
    glyph(`data-layer="roads" aria-pressed="${state.roads}"`,'Show routes','road')+
    glyph(`data-layer="motion" aria-pressed="${state.motion}"`,'Animate the map','wind')+'</div>';
  $('legend').innerHTML=state.before?'<span>'+({replay:'Before orders',diplomacy:'Existing treaties',forecasts:'Highest estimates',forces:'Before orders'})[view]+'</span>':state.orders?`<span>${icon('motion')}${f.moves.reduce((n,m)=>n+m.n,0)} troops sent</span>`:legend(f,view,story);
  $('lens').innerHTML=`<div class="compare"><button data-before="1" aria-pressed="${state.before}">Before</button>${view==='replay'?`<button data-before="2" aria-pressed="${state.orders}">Orders</button>`:''}<button data-before="0" aria-pressed="${!state.before&&!state.orders}">After</button></div>`;
  renderPin(f,state);
  fitLabels();
}
export function renderPin(f,state){
  const id=state.site;
  const el=$('pin');
  el.hidden=!id;
  if(!id){el.replaceChildren();return}
  const a=f.before.board[id],b=f.after.board[id];
  const moves=f.moves.filter(m=>m.to===id||m.from===id);
  const clash=f.clashes.find(c=>c.id===id);
  const side=o=>`<span style="color:${colors[o.owner]}">${short(o.owner)} · ${o.troops}</span>`;
  const outgoing=m=>m.from===id;
  el.innerHTML=`${glyph('data-unpin','Close site record','close','pin-close')}<small>Site · Round ${num(f.r)}</small><h3>${place(id)}</h3>
    <div class="change">${side(a)}${icon('arrow')}${side(b)}</div>
    <p>${b.keep?'Keep · ':''}${b.port?'Port · ':''}${b.owner==='free'?'Free garrison':b.supplied?'Supplied':'Isolated'}${clash?opposed(clash)?' · '+clash.after.troops+' left after combat':' · Unopposed':''}</p>
    ${moves.map(m=>`<p>${flag(m.h)} · ${m.n} ${outgoing(m)?'to '+place(m.to):'from '+place(m.from)}</p>`).join('')}
    <button class="text-btn" data-history="${id}">Site history ${icon('arrow')}</button>`;
}
