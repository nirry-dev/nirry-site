// Painted coordinates in a 1200 × 800 survey plane.
export const xy={
  frostgate:[425,79],whitmere:[768,80],ashvale:[466,147],hollowpeak:[721,148],
  gullhaven:[1054,226],pearlstrand:[1045,453],tidecross:[900,254],driftmouth:[891,418],
  cinderfall:[743,680],duneward:[449,674],miragewells:[742,555],sunkengate:[459,552],
  fenmoor:[143,437],brackwater:[141,231],gallowmark:[277,405],ironwood:[283,250],
  greywatch:[595,217],mistralford:[760,326],oldquarry:[590,456],lanternfold:[429,326],
  gannetrock:[1019,116],lostlight:[1016,628],saltmarrow:[162,621],skerry:[184,112],crownheart:[598,371]
};
export const houses=['rime','salt','ember','thorn'];
export const colors={rime:'#9ad9ff',salt:'#82ebc5',ember:'#ff9b78',thorn:'#d6acff',free:'#dcc89e'};
export const name=h=>h==='free'?'Neutral':h[0].toUpperCase()+h.slice(1);
export const num=n=>String(n).padStart(2,'0');
export const tag=h=>'<span style="color:'+colors[h]+'">'+name(h)+'</span>';
export const house=h=>'<span class="house">'+crest(h)+tag(h)+'</span>';
export const btn=(attr,title,content,c='')=>'<button '+attr+' title="'+title+'" aria-label="'+title+'" class="'+c+'">'+content+'</button>';
export const glyph=(attr,title,k,c='')=>btn(attr,title,icon(k),c);
const path={
  letter:'M2 5h20v14H2z M2 6l10 8L22 6',
  scope:'M2 12h5m10 0h5M12 2v5m0 10v5M20 12a8 8 0 1 0-16 0 8 8 0 0 0 16 0M13 12a1 1 0 1 0-2 0 1 1 0 1 0 2 0',
  accord:'M9 14 15 8m-5-1 3-3a5 5 0 0 1 7 7l-3 3m-3 3-3 3a5 5 0 0 1-7-7l3-3',
  broken:'M8 13 5 16a2 2 0 0 0 3 3l3-3m2-8 3-3a2 2 0 0 1 3 3l-3 3M2 9h5m-2-6 4 4m8 9h5m-7 1 4 4',
  layer:'m2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5',
  check:'m4 13 5 5L20 6', motion:'M2 6h11M5 12h8m-5 6h5M16 6l6 6-6 6',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v6m0-10v.5',
  expand:'M3 9V3h6M3 15v6h6M15 3h6v6m0 6v6h-6',
  scroll:'M4 4h13q3 0 3 3v2h-4M4 4q2 0 2 2v12a2 2 0 0 1-4 0v-2h10v2q0 2 2 2t2-2V7q0-3 2-3M4 20h10m-5-9h4M9 8h4',
  film:'M3 4h18v16H3z M7 4v16 M17 4v16 M3 9h4m10 0h4M3 15h4m10 0h4 M7 12h10',
  eye:'M2 12Q12-3 22 12 12 27 2 12ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
  sword:'M4 20l5-5m-4-3 7 7M8 14 18 3h3v3L10 17M3 3l5 1 3 4m2 7 6 6m1-9-7 7',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  plus:'M4 12h16M12 4v16',minus:'M4 12h16',fit:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  road:'M6 17 11 7m2 0 5 10M5 15a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5M12 3a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5M19 15a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5',
  label:'M4 8V5h16v3m-8-3v14m-4 0h8',wind:'M2 8h10a3 3 0 1 0-3-3M4 12h15a3 3 0 1 0-3-3M2 16h11a3 3 0 1 1-3 3',
  prev:'M6 5v14M18 5 8 12l10 7Z',next:'M18 5v14M6 5l10 7-10 7Z',play:'M7 4 20 12 7 20Z',pause:'M6 5h4v14H6zm8 0h4v14h-4Z',
  close:'M5 5l14 14M19 5 5 19',arrow:'M3 12h17M14 6l6 6-6 6',down:'M6 9l6 6 6-6',
  back:'M21 12H4m6 6-6-6 6-6',reset:'M3 11a9 9 0 1 1 1 6M3 4v7h7',
  tide:'M2 8q3-4 6 0t6 0 7 0M2 13q3-4 6 0t6 0 7 0M2 18q3-4 6 0t6 0 7 0',
  fork:'M6 20V5m0 10q1-3 7-4t5-7M3 7l3-3 3 3m5-1 4-2 2 4', pin:'M12 2a7 7 0 0 0-7 7q0 5 7 13 7-8 7-13a7 7 0 0 0-7-7Zm0 4a3 3 0 1 1 0 6 3 3 0 1 1 0-6Z',
  crown:'M3 6l5 5 4-8 4 8 5-5-2 11H5ZM6 21h12',hour:'M5 3h14M5 21h14M7 3v5l10 8v5M17 3v5L7 16v5',
  flag:'M5 22V3m0 2q4-4 8-1t8 0v10q-4 3-8 0t-8 1',
  chart:'M3 4v16h18M6 15l4-5 4 3 7-8',star:'M12 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2Z'
};
export const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" class="ico" fill="'+(['play','pause','prev','next'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"><path d="'+path[k]+'"/></svg>';
const marks={
 rime:'M16 6v20M8 11l16 10M8 21l16-10M12 8l4 4 4-4M12 24l4-4 4 4M8 15l4-2-1-4m10 0-1 4 4 2M8 17l4 2-1 4m10 0-1-4 4-2',
 salt:'M16 6v20M13 10l3-4 3 4M8 9l2 8q6 6 12 0l2-8m-16 0 4 3m12-3-4 3M13 25h6',
 ember:'M16 5c3 7-8 8-5 14-2-1-3-3-3-5-5 16 24 17 15-3q0 4-3 5c1-4 0-8-4-11Zm0 12q8 10 0 9-6-1 0-9Z',
 thorn:'M16 26V6M12 9l4-3 4 3M16 21 8 16 6 9m2 7 3-5m5 10 8-5 2-7m-2 7-3-5M13 25l-4-2m10 2 4-2'
};
export function crest(h) {
 return '<svg class="crest" viewBox="0 0 36 42" aria-hidden="true" style="color:'+colors[h]+'"><path d="M2 3 18 1l16 2v18q0 11-16 19Q2 32 2 21Z" fill="currentColor" fill-opacity=".1" stroke="currentColor"/><path d="M5 5 18 4l13 1v16q0 10-13 15Q5 31 5 21Z" stroke="currentColor" stroke-opacity=".42" fill="none"/><path transform="translate(2 2)" d="'+marks[h]+'" stroke-width="1.55" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}
// Local visual atmosphere. Sparks and snow travel in separate wind fields. Nothing updates game state.
export function weather(canvas,schedule=requestAnimationFrame,cancel=cancelAnimationFrame) {
  canvas.width=1200;canvas.height=800;
  const ctx=canvas.getContext('2d');
  let last=0, raf=0;
  const map=canvas.closest('#map');
  const mist=document.createElement('canvas');
  mist.width=300;mist.height=100;
  const fog=mist.getContext('2d');
  const glow=fog.createRadialGradient(150,50,1,150,50,150);
  glow.addColorStop(0,'#add1ec');glow.addColorStop(1,'#a2c4e500');
  fog.scale(1,1/3);fog.translate(0,100);fog.fillStyle=glow;fog.fillRect(0,-100,300,300);
  function air(t){
    const w=map.dataset.weather;
    if(w==='HOLLOW_MIST'){
      for(let i=0;i<18;i++){
        const u=(t*(.016+.002*(i%5))+i*.619)%1;
        ctx.globalAlpha=.135*Math.sin(u*Math.PI);
        ctx.drawImage(mist,130+u*645,204+i*79%230,236+i%4*32,55+i%3*17);
      }
    }
    if(w==='EQUINOX_TEMPEST'){
      const wind=6+1.6*Math.sin(t);
      ctx.lineWidth=1;ctx.strokeStyle='#9fd1ff';ctx.globalAlpha=.32;
      ctx.beginPath();
      for(let i=0;i<250;i++){
        const u=(t*(.47+.027*(i%9))+i*.2513)%1;
        const x=(i*151.1+1420-u*216+Math.sin(t*.72+i)*7)%1260;
        const y=u*860-25;
        ctx.moveTo(x,y);ctx.lineTo(x-wind,y+9+i%8);
      }
      ctx.stroke();
    }
    if(w==='HIGH_TIDE'||w==='EQUINOX_TEMPEST'){
      for(let k=0;k<4;k++){
        ctx.save();ctx.translate(600,363);ctx.rotate(Math.PI*.5*k);
        for(let i=0;i<27;i++){
          const u=(t*.28+i*.619+k*.21)%1;
          const x=(i%2?-1:1)*(43+(i*57%162));
          const y=-175+u*24-Math.abs(x)*.23;
          ctx.globalAlpha=.36*Math.sin(u*Math.PI);
          ctx.strokeStyle='#96daff';ctx.lineWidth=.9+u;
          ctx.beginPath();ctx.moveTo(x,y);
          ctx.quadraticCurveTo(x+6,y-3,x+11+i%8,y+1);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    ctx.globalAlpha=1;
  }
  function tick(ms) {
    raf=schedule(tick);
    if(ms-last<40||document.hidden)return;
    last=ms;
    const t=ms/1000;
    ctx.clearRect(0,0,1200,800);air(t);
    for(let i=0;i<200;i++) {
      const ember=i<72, u=(i*.618+t*(.11+.017*(i%6)))%1;
      const x=ember?580+Math.sin(i*85)*15+Math.sin(i*22)*u*55+30*u:330+(i*83%514)+u*50;
      const y=ember?585-120*u+11*Math.sin(i):u*174;
      ctx.fillStyle=ember?'#ffae45':'#d5efff';
      ctx.globalAlpha=.88*Math.sin(u*Math.PI);
      ctx.beginPath();ctx.arc(x,y,.68+(i%7)*.13,0,Math.PI*2);ctx.fill();
    }
    for(const [x,y] of [[181,14],[871,173],[77,708],[1053,727],[359,496],[36,348],[994,558],[633,202],[835,267]]) {
      ctx.fillStyle='#bbecff';
      for(let j=1;j<32;j++) {
        ctx.globalAlpha=.35*Math.max(0,Math.sin(2*t+j*56+x))**3;
        ctx.fillRect(x+Math.sin(j*77)*35,y+Math.cos(j*84)*19,1+j%8,1);
      }
    }
    ctx.globalAlpha=1;
  }
  return on=>{cancel(raf);ctx.clearRect(0,0,1200,800);if(on) raf=schedule(tick)};
}
