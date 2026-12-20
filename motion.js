'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let master,noise,freeTotal=0,reviewTimer;
function audioBus(){
 if(!ac){ac=new AudioContext();master=ac.createGain();master.gain.value=.72;
 const compressor=ac.createDynamicsCompressor();master.connect(compressor);compressor.connect(ac.destination);
 noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
 const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
 if(ac.state==='suspended')ac.resume();
 return master
}
function sweep(from,to,dur,amp,delay=0,rough=false){
 if(!sound)return;
 try{
 const bus=audioBus(),t=ac.currentTime+delay,env=ac.createGain();
 let src=rough?ac.createBufferSource():ac.createOscillator(),v=src;
 if(rough){src.buffer=noise;v=ac.createBiquadFilter();v.type='bandpass';v.Q.value=.9;src.connect(v)}
 v.frequency.setValueAtTime(from,t);v.frequency.exponentialRampToValueAtTime(to,t+dur);
 env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(amp,t+.008);env.gain.exponentialRampToValueAtTime(.0001,t+dur);
 v.connect(env);env.connect(bus);src.start(t);src.stop(t+dur+.01)
 }catch{}
}
function strike(c){
 sweep(195+c*9,58,.145,.16);sweep(2500,530,.09,.14,0,true);
 tone(420+c*47,.065,.03,.018,'triangle')
}
function bell(i=0){
 const f=[659,784,880,988,1175,1319,1568,1760][i%8]*[1,.794,.667,1.122][g];
 tone(f,.36,.052);tone(f*2.008,.16,.017);tone(f*1.5,.22,.018,.045)
}
function signature(){
 if(g===0){sweep(500,4000,.72,.1,0,true);[0,2,4,7].forEach((i,k)=>tone(523*2**(i/12),.64,.06,k*.079))}
 if(g===1){for(let i=0;i<4;i++){sweep(140,39,.24,.22,i*.103);sweep(1300,180,.17,.18,i*.103,true)}}
 if(g===2){sweep(155,43,.62,.19);sweep(750,120,.7,.21,0,true);tone(293,.55,.04,.1,'triangle')}
 if(g===3){[0,.16].forEach(t=>sweep(158,56,.22,.2,t));tone(1046,.48,.05,.16)}
}
function featureTrack(b,progress){
 const pots=potValues(g,b?b.bet:stake());
 const heading=b?(b.stage?'DIAMOND RUN':game().bonus):'FREE GAMES';
 const sub=progress||unitLabel(denom)+' / CR';
 const amounts=['MAXI','MAJOR','MINI'].map(tier=>'<span class="tier'+tier+'"><em>'+tier+'</em><strong>'+cash(pots[tier])+'</strong></span>').join('');
 const counter=b?'<small>剩餘 '+b.left+' 次</small><div class="lamps" aria-label="餘下 '+b.left+' 次重轉">'+arr(3,i=>'<i class="'+(b.left>i?'lit':'')+'">'+(i+1)+'</i>').join('')+'</div>':'<small>剩餘局數</small><b>'+free+'</b>';
 return '<div class="roundTitle"><b>'+heading+'</b><small>'+sub+'</small></div><div class="roundPrizes">'+amounts+'</div><div class="roundLeft">'+counter+'</div>'
}

function meter(){
 const el=$('track'),b=bonus;
 el.hidden=!(b||freeTotal||free);$('pots').hidden=!el.hidden;
 const fg=freeTotal||free,progress=fg?'免費遊戲 '+Math.max(0,fg-free)+' / '+fg:'';
 el.innerHTML=el.hidden?'':featureTrack(b,progress);
 document.body.dataset.game=g;
}
const duration=ms=>skip||reduced.matches?0:Math.round(ms*(fast?.35:1));
const beat=ms=>pause(duration(ms));
function effect(cls,content=''){
 const el=document.createElement('div');el.className=cls;el.innerHTML=content;$('fx').append(el);return el
}
function center(el){
 const r=el.getBoundingClientRect(),o=$('fx').getBoundingClientRect();
 return [r.x+r.width/2-o.x,r.y+r.height/2-o.y]
}
function animateFx(el,frames,ms,lag=0){
 const d=duration(ms);
 if(!d||!el.animate){el.remove();return}
 const m=el.animate(frames,{duration:d,delay:duration(lag),fill:'both',easing:'cubic-bezier(.21,.62,.34,1)'});
 m.onfinish=m.oncancel=()=>el.remove()
}
function burst(at,n=11){
 if(skip||reduced.matches)return;
 const [x,y]=center(at),r=reels.clientWidth*.105;
 for(let i=0;i<n;i++){
 const a=i*6.283/n,l=r*(.45+Math.random()*.68),dx=Math.cos(a)*l,dy=Math.sin(a)*l;
 const p=effect('spark');p.style.left=x+'px';p.style.top=y+'px';
 animateFx(p,[{transform:'scale(.4)',opacity:0},{offset:.2,opacity:1},{transform:'translate('+dx+'px,'+(dy+l*.38)+'px) rotate(190deg) scale(.15)',opacity:0}],390+Math.random()*230)
 }
}
// Keep the outgoing strip at its current pixel phase when the final symbols arrive.
async function coast(el,html){
 if(!duration(170)||!el.animate||typeof DOMMatrixReadOnly==='undefined')return;
 const h=el.getBoundingClientRect().height;if(!h)return;
 const css=getComputedStyle(el).transform;
 const phase=css==='none'?0:Math.min(2,Math.max(0,-new DOMMatrixReadOnly(css).m42/h));
 const count=Math.floor(phase*3),offset=100*(1+phase-count/3);
 const tail=Array.from(el.children).slice(count,count+4).map(c=>c.outerHTML).join('');
 el.className='strip coasting';el.innerHTML=html+tail;
 const a=el.animate([{transform:'translateY(-'+offset+'%)',filter:'blur(.18cqw)'},{transform:'translateY(0)',filter:'none'}],
 {duration:duration(180),easing:'cubic-bezier(.27,.33,.55,1)',fill:'both'});
 await beat(180);a.cancel?.()
}
function tween(el,frames,ms,lag=0,easing='ease-out'){
 if(!duration(ms)||!el?.animate)return;
 return el.animate(frames,{duration:duration(ms),delay:duration(lag),fill:'backwards',easing})
}
function pulse(tile,color='#ffce55',ms=460,lag=0){
 if(!tile||!duration(ms))return;
 const [x,y]=center(tile),r=tile.getBoundingClientRect(),size=Math.min(r.width,r.height)*1.16;
 const ring=effect('ringFx');
 Object.assign(ring.style,{left:x+'px',top:y+'px',width:size+'px',height:size+'px',color});
 animateFx(ring,[{opacity:0,transform:'translate(-50%,-50%) scale(.26) rotate(-80deg)'},{offset:.26,opacity:.96},{offset:.61,opacity:.8},{opacity:0,transform:'translate(-50%,-50%) scale(1.22) rotate(140deg)'}],ms,lag)
}
function fly(from,to,lag=0,label='',ms=500){
 if(skip||reduced.matches)return;
 const [x,y]=center(from),[tx,ty]=center(to),el=effect('flight',label);
 el.style.left=x+'px';el.style.top=y+'px';
 const dx=tx-x,dy=ty-y,arc=Math.min(Math.abs(dx)*.26,reels.clientHeight*.11);
 const pose=(p,s)=>'translate(-50%,-50%) translate('+dx*p+'px,'+(dy*p-Math.sin(p*Math.PI)*arc)+'px) scale('+s+')';
 const keys=[0,.2,.4,.6,.8,1].map((p,k)=>({offset:p,transform:pose(p,[.52,.96,1.1,1.08,1,.66][k]),opacity:[0,1,1,1,1,0][k]}));
 if(label){
  el.classList.add('valued');
  for(let i=1;i<=3;i++){
   const trail=effect('ember');
   trail.style.left=x+'px';trail.style.top=y+'px';
   animateFx(trail,keys.map(f=>({...f,opacity:f.opacity*(1-i*.2)})),ms,lag+i*23)
  }
 }
 animateFx(el,keys,ms,lag)
}
function flare(el,cls='impact'){
 el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);burst(el,7)
}
function countUp(el,from,to,ms){
 const update=n=>{if(el===$('win'))setWin(n);else el.textContent=fmt(n)};
 const span=duration(ms);if(!span||to===from){update(to);return Promise.resolve()}
 return new Promise(done=>{
 const start=performance.now();let tick=0;
 function draw(){
 const p=skip||document.hidden?1:Math.min(1,(performance.now()-start)/span);
 update(Math.round(from+(to-from)*(1-(1-p)**2)));
 if(p*7>tick)tone(600+tick++*93,.09,.026);
 if(p===1)done();else setTimeout(draw,22)
 }draw()
 })
}
function clearShow(){
 clearInterval(reviewTimer);clearTimeout(toastTimer);$('banner').hidden=true;$('fx').replaceChildren();reels.classList.remove('focus');
}
function trace(w){
 $('fx').querySelector('.trace')?.remove();
 const cells=reels.querySelectorAll('.cell'),pts=w.cells.map(i=>center(cells[i]).join(',')).join(' ');
 const svg=effect('trace','<svg width="100%" height="100%"><polyline points="'+pts+'" pathLength="1"/></svg>');
 cells.forEach((c,i)=>c.classList.toggle('hit',w.cells.includes(i)));reels.classList.add('focus');
 showStatus('第 '+w.line+' 線　'+w.cells.length+' 連　+'+cash(w.amount)+' · '+fmt(w.amount)+' CR');
 return svg
}
async function linesShow(wins,n,trigger){
 if(!n)return;
 const cells=reels.querySelectorAll('.cell'),all=[...new Set(wins.flatMap(w=>w.cells))];
 reels.classList.add('focus');all.forEach(i=>cells[i].classList.add('hit'));
 music(n>=stake()*5?6:3);showStatus(wins.length+' 條中獎線　+'+cash(n));
 if(!skip)all.forEach((i,j)=>fly(cells[i],$('win'),j*29,'',425));
 await countUp($('win'),0,n,Math.min(980,400+all.length*45));
 if(n>=stake()*5&&!skip){toast(n>=stake()*20?'MEGA WIN':'BIG WIN',cash(n),duration(1350));burst(reels,24);await beat(1150);$('banner').hidden=true}
 if(trigger){reels.classList.remove('focus');cells.forEach(c=>c.classList.remove('hit'));return}
 if(!auto&&!skip&&!reduced.matches){
 let k=0;trace(wins[0]);
 if(wins.length>1)reviewTimer=setInterval(()=>{if(bonus||dlg.open||document.hidden)return;trace(wins[++k%wins.length])},1450);
 }
}
function startTiles(b){
 reels.querySelector('.groveCrown')?.remove();
 reels.classList.toggle('quickFeature',fast);
 if(g===3)for(let r=0;r<3;r++)if(b.multi[r]===1){
  const el=rowBadge(r);el.classList.add('searching');
  el.innerHTML='<div><b>×2</b><b>×3</b><b>×5</b><b>×2</b></div>'
 }
 for(let i=0;i<b.v.length;i++){
  const el=isStacked(b)?lower(i):field(i);
  if(el.classList.contains('void')||g===1&&b.v[i]||g===2&&(b.coins.includes(i)||i===7&&(b.power||b.heldValue)))continue;
  el.classList.remove('fresh','diamond','vacant','treePiece');
  el.classList.add('rollingCell');
  const blank='<span class="rollBlank"></span>';
  const token=g===1&&b.stage?'':img(0);
  const belt=g===1&&b.stage?[10,20,50,10].map(n=>'<b>'+fmt(b.bet*n)+'</b>').join(''):g===2&&i===7?[1,3,2,1].map(n=>'<b>'+fmt(n*b.bet)+'</b>').join(''):token+blank+blank+token;
  el.innerHTML='<div style="animation-delay:-'+(i*.031)+'s">'+belt+'</div>'
 }
}
function stopTile(el,b,i){
 el.classList.remove('rollingCell');
 if(g===2&&i===7){
  el.classList.toggle('holding',!!b.heldValue);el.innerHTML=centerFace(b);flare(el);pulse(el,'#86fff8');return
 }
 if(b.giant&&b.tree.includes(i)){
  el.classList.add('treePiece');el.innerHTML='';return
 }
 if(b.lit.includes(i)){
  el.classList.remove('vacant');el.classList.add('fresh');
  if(g===1&&!b.stage&&b.diamondAt===i)el.classList.add('diamond');
  el.innerHTML=g===1&&b.stage?bullFace(b,i):face(null);
  flare(el,['sprout','slam','moon','heartbeat'][g])
 }else{
  el.classList.add('vacant');el.innerHTML='';
 }
}
// Pace stops by reel position, not by what landed. The final chance gets a longer coast.
function featureDelays(id,lastChance){
 const start=[850,850,990,900][id];
 const gaps=id===3?[0,245,305,420]:[0,215,260,315,410];
 return {start,gaps:gaps.map((n,k)=>n+(lastChance&&k===gaps.length-1?380:0)),centre:410}
}
async function landTiles(next,lastChance=false){
 const pace=featureDelays(g,lastChance);
 const first=g===3?1:0;
 for(let c=first;c<5;c++){
  await beat(pace.gaps[c-first]);

  let active=false;
  for(let r=0;r<3;r++){
   const i=(c-(g===3?1:0))*3+r;
   const el=isStacked(next)?lower(i):field(i);
   if(!el.classList.contains('rollingCell')||(g===2&&i===7))continue;
   active=true;stopTile(el,next,i);
   if(next.lit.includes(i)&&!next.tree.includes(i)){
    tween(el.children[0],[{transform:'translateY(-96%)',filter:'blur(.15cqw)'},{offset:.56,transform:'translateY(5%)',filter:'brightness(1.55)'},{offset:.78,transform:'translateY(-3%)'},{transform:'none'}],215,r*15)
   }
  }
  if(next.giant&&c===next.giant.x+next.giant.w-1){
   stopCrown();active=true
  }
  if(active&&!skip)strike(c);

 }
 await beat(180);
 if(g===3){
  for(let r=0;r<3;r++){
   const el=rowBadge(r);
   el.classList.remove('searching');el.textContent=badge(next.multi[r]);
   if(next.newRows.includes(r)){flare(el);pulse(el,'#ff73a8');if(!skip)bell(4)}
  }
 }
 if(g===2&&field(7).classList.contains('rollingCell')){
  await beat(pace.centre);stopTile(field(7),next,7);if(!skip)strike(5)
 }
 if(next.lit.length&&!skip)signature()
}
// A giant occupies one spinning rectangle from the first frame. The face stays hidden until reveal.
function startCrown(next){
 const t=next.giant;
 if(!t)return;
 for(const i of next.tree){
  const cell=lower(i);
  cell.classList.remove('rollingCell','vacant','fresh');
  cell.classList.add('treePiece');cell.innerHTML=''
 }
 const tile=document.createElement('div');
 tile.className='groveCrown rollingCrown';
 tile.setAttribute('style',crownPosition(t));
 tile.innerHTML='<div class="crownStrip">'+img(0)+img(0)+'</div><span class="treeSize">'+t.w+' × '+t.h+'</span>';
 lower(0).parentElement.append(tile);
 showStatus('巨型金樹　'+t.w+' × '+t.h+'　共 '+next.tree.length+' 格')
}
function stopCrown(){
 const tile=reels.querySelector('.rollingCrown');
 tile.classList.remove('rollingCrown');
 tile.innerHTML=img(0);
 tween(tile.children[0],[{transform:'translateY(-64%)',filter:'blur(.2cqw)'},{offset:.63,transform:'translateY(6%)'},{transform:'none'}],270);
 pulse(tile,'#ffd966',420)
}
async function growCrown(next){
 const tile=reels.querySelector('.groveCrown');
 await beat(245);burst(tile,18);
 await beat(165);

 tile.innerHTML=crownContent(next);
 tween(tile.querySelector('b'),[{transform:'scale(.36)',opacity:0},{offset:.65,transform:'scale(1.16)',opacity:1},{transform:'none'}],320);
 if(!skip)bell(5);
 await beat(480)
}
async function moveUp(next){
 const ids=next.lit;
 if(!ids.length)return;
 const singles=next.giant?ids.filter(i=>!next.tree.includes(i)):ids;
 if(next.giant)await growCrown(next);
 // Each ordinary tree keeps its own reveal, even if its neighbours landed together.
 await beat(g===3?380:170);
 for(const i of singles){

  const el=lower(i);
  pulse(el,g===3?'#ff88b0':'#ffce54');
  tween(el.children[0],[{filter:'brightness(1)'},{offset:.7,transform:'scale(1.11)',filter:'brightness(1.85)'},{transform:'scaleX(.06)',filter:'brightness(2.5)'}],215)
 }
 await beat(205);
 for(const i of singles){
  const el=lower(i);el.innerHTML=dropFace(next,i);
  tween(el.children[0],[{transform:'scaleX(.08)',filter:'brightness(2)'},{offset:.62,transform:'scale(1.05)'},{transform:'none'}],255);
  burst(el,6)
 }
 if(!skip)bell(3);await beat(520);
 if(g===3){
  for(let r=0;r<3;r++){
   const m=next.multi[r],group=ids.filter(i=>i%3===r);
   if(m===1||!group.length)continue;
   const tag=typeof m==='string'?'+'+fmt(awards[3][m]*next.bet):badge(m);
   showStatus('第 '+(r+1)+' 行　'+badge(m));flare(rowBadge(r));
   group.forEach((i,j)=>fly(rowBadge(r),lower(i),j*70,tag,380));
   await beat(380+group.length*70);
   group.forEach(i=>{lower(i).innerHTML=face(next.added[i]);flare(lower(i))});
   if(!skip)bell(5);await beat(235)
  }
 }
 const order=ids.slice().sort((a,b)=>a%3-b%3||a-b);
 const gap=order.length>6?50:85;
 order.forEach((i,j)=>{
  fly(lower(i),field(i),j*gap,next.boost[i]?'×'+next.boost[i]:fmt(next.added[i]),440);
  pulse(field(i),g===3?'#ff95c2':'#ffe383',420,365+j*gap)
 });
 await beat(430);
 for(let j=0;j<order.length;j++){
  const i=order[j],dest=field(i);
  dest.classList.remove('emptyTop');dest.innerHTML=face(next.v[i],next.labels[i]||'',false);
  dest.classList.add('fresh');flare(dest);
  if(!skip)bell(j);await beat(gap)
 }
}
async function revealBull(b,i){
 const el=field(i);
 if(!b.stage&&b.diamondAt===i){flare(el);await beat(180);return}
 if(!skip&&!reduced.matches)el.animate([{transform:'rotateY(0)'},{transform:'rotateY(90deg)'}],{duration:duration(135),easing:'ease-in'});
 await beat(135);
 el.classList.remove('diamond','slam');el.classList.add('locked');
 el.innerHTML=bullFace(b,i);
 if(!skip&&!reduced.matches)el.animate([{transform:'rotateY(-90deg)'},{transform:'rotateY(0)'}],{duration:duration(185),easing:'ease-out'});
 if(!skip)bell(4);
 await beat(210)
}
async function collectBulls(old,next){
 const sources=idsOf(old.v),bank=$('bullTotal');
 let running=tally(old);
 if(next.lit.length&&!next.stage)await beat(285);
 for(let j=0;j<next.lit.length;j++){
  const i=next.lit[j],el=field(i);
  if(next.stage){
   flare(el);if(!skip)bell(j);
   fly(el,bank,0,fmt(next.v[i]),310);
   await countUp(bank,running,running+next.v[i],320);running+=next.v[i];
   continue
  }
  showStatus('第 '+(j+1)+' / '+next.lit.length+' 次收集　+'+fmt(next.collect));
  pulse(el,'#ffb336',660);
  tween(el.children[0],[{transform:'scale(.98)'},{offset:.31,transform:'scale(1.16) rotateY(180deg)',filter:'brightness(2.6)'},{offset:.72,transform:'scale(.95) rotateY(360deg)',filter:'brightness(1.45)'},{transform:'scale(1) rotateY(360deg)'}],660);
  if(!skip)sweep(220,1280,.56,.09);
  await beat(190);
  sources.forEach((k,t)=>{
   pulse(field(k),k===old.diamondAt?'#8ef6ff':'#ffd452',500,t*19);
   fly(field(k),el,105+t*31,fmt(old.v[k]),440)
  });
  await beat(555+sources.length*31);
  burst(el);fly(el,bank,0,fmt(next.collect),350);
  await beat(290);pulse(bank,'#ffda6b',430);
  await countUp(bank,running,running+next.collect,360);running+=next.collect;
  setWin(running);
  await revealBull(next,i)
 }
}
function drum(i){return reels.querySelector('[data-drum="'+i+'"]')}
function spinDrums(b){
 for(let i=0;i<3;i++)drum(i).innerHTML='<div style="animation-delay:-'+i*.09+'s">'+[[5,15,10,5],[8,10,20,8],[10,5,15,10]][i].map(x=>fmt(x*b.bet)).map(txt=>'<span style="font-size:'+fitValue(txt,4.6,26)+'cqw">'+txt+'</span>').join('')+'</div>';
 drum(3).textContent='?'
}
async function pantherShow(old,next){
 let origin=field(7);
 if(next.awaitDrums){
  origin.innerHTML=img(0);
  showStatus('黑豹收集　+'+fmt(next.collected));if(!skip)signature();
  const src=idsOf(old.v);src.forEach((i,j)=>fly(field(i),origin,j*50,fmt(old.v[i]),405));
  await beat(430+src.length*50);
  src.forEach(i=>field(i).innerHTML=face(null));flare(origin);
  if(next.collected)await countUp($('win'),old.bank,old.bank+next.collected,315);
  return
 }
 if(next.roll.length===3){
  const overlay=drum(0).parentElement.parentElement;
  overlay.querySelector('span').remove();overlay.className='tripleLive';
  reels.classList.toggle('quickFeature',fast);spinDrums(next);await beat(1120);
  for(let k=0;k<3;k++){
   const d=drum(k);d.textContent=fmt(next.roll[k]);d.setAttribute('style','font-size:'+fitValue(d.textContent,4.6,26)+'cqw');d.classList.add('settled');pulse(d,'#9dfff3');if(!skip)bell(2+k);await beat(380+k*110)
  }
  origin=drum(3);origin.textContent=fmt(sum(next.roll));origin.setAttribute('style','font-size:'+fitValue(origin.textContent,4.6,26)+'cqw');flare(origin);
  showStatus(next.roll.map(fmt).join(' + ')+' = '+fmt(sum(next.roll)));await beat(480);
  const panel=origin.parentElement,from=panel.getBoundingClientRect();overlay.className='tripleDocked';
  const end=panel.getBoundingClientRect();
  tween(panel,[{transform:'translateY('+(from.y+from.height/2-end.y-end.height/2)+'px) scaleY('+from.height/end.height+')'},{transform:'none'}],340);
  await beat(355)
 }
 if(next.targets.length){
  if(old.heldValue){
   origin.classList.remove('holding');origin.innerHTML=centerFace(next);flare(origin);
   showStatus('每格 +'+fmt(old.heldValue)+' × '+next.targets.length);await beat(230)
  }
  if(next.roll.length===1)await beat(385);
  pulse(origin,'#9cfff8',610);burst(origin,16);
  tween(origin,[{filter:'brightness(1)'},{offset:.5,filter:'brightness(2.2)',transform:'scale(1.09)'},{transform:'none'}],385);
  await beat(225);
  const spacing=next.roll.length===3?75:155;
  next.targets.forEach((i,j)=>{
   fly(origin,field(i),j*spacing,fmt(sum(next.roll)),455);
   pulse(field(i),'#ffdc71',530,330+j*spacing)
  });
  await beat(460);
  for(let j=0;j<next.targets.length;j++){
   const i=next.targets[j];field(i).innerHTML=face(next.v[i]);flare(field(i));if(!skip)bell(j);await beat(spacing)
  }
 }
}
async function manualDrums(b){
 const next=structuredClone(b);
 rollDrums(next);
 showStatus('三格轉盤轉動中…');sweep(350,2800,.53,.13,0,true);
 await pantherShow(b,next);
 Object.assign(b,next);paintBonus();meter();
 await countUp($('win'),tally(next)-sum(next.v),tally(next),390)
}
// Show the actual stop before revealing a jackpot. No special markup on a miss.
function grandStop(old,next){
 if(next.g===0)return next.gate;
 if(next.g===1&&next.stage)return 13;
 return next.lit.filter(i=>next.g===2?!old.coins.includes(i):!old.v[i]).at(-1)??idsOf(next.v).at(-1)
}
async function revealGrand(old,next){
 const i=grandStop(old,next);
 const tile=isStacked(next)?lower(i):field(i);
 const quick=skip||reduced.matches;
 if(tile){
  tile.classList.add('prizeGlow');
  if(!quick){bell(3);await beat(380);if(!skip){bell(5);burst(tile,12)}await beat(470)}
  if(quick||skip)for(let k=0;k<4;k++)await delay(45);
  tile.classList.remove('prizeGlow');
  burst(tile,28)
 }
 if(!skip)music(7);
 const banner=$('banner');
 banner.classList.add('grandReveal');
 toast('GRAND',fmt(next.rewards.GRAND),2500);
 if(!quick&&!skip){burst(reels,32);await beat(1650)}
 if(quick||skip)for(let k=0;k<12;k++)await delay(55);
 clearTimeout(toastTimer);banner.hidden=true;banner.classList.remove('grandReveal')
}
async function bonusSpin(b){
 const old=structuredClone(b),next=structuredClone(b);advance(next);
 b.left--;meter();showStatus('獎勵重轉中…');sweep(350,2800,.53,.13,0,true);
 startTiles(old);startCrown(next);
 if(g===2&&drum(0))drum(0).parentElement.remove();
 await beat(featureDelays(g,old.left===1).start);await landTiles(next,old.left===1);
 if(next.rewards.GRAND)await revealGrand(old,next);
 if(g===2)await pantherShow(old,next);
 else if(g===1)await collectBulls(old,next);
 else if(g!==1)await moveUp(next);
 if(next.lit.length)await beat(200);
 if(next.blueUnlocked&&!b.blueUnlocked){showStatus('鑽石牛已收集 · 開啟第二階段');if(!skip)music(5);await beat(650)}
 const prev=g===1?tally(old)+next.collected+(next.stage?sum(Object.values(next.added)):0):g===2&&next.awaitDrums?next.bank:tally(old);
 Object.assign(b,next);paintBonus();meter();
 if(next.awaitDrums)tween(reels.querySelector('.rotors'),[{transform:'scale(.24)',opacity:0},{offset:.76,transform:'scale(1.04)',opacity:1},{transform:'none'}],365);
 if(!next.lit.length&&!skip)strike(0);
 if(next.left===3&&next.lit.length&&!skip){flare($('track').querySelector('.lamps'));bell(6)}
 await countUp($('win'),prev,tally(next),380);
 for(const [key,value] of Object.entries(b.rewards)){
  if(key==='GRAND')continue;
  if(!skip){music(7);burst(reels,28);toast(key,fmt(value),duration(1650));await beat(1420);$('banner').hidden=true}
 }
}


async function cashout(b,n){
 const ids=b.g===1&&!b.stage&&b.bank?[]:b.v.map((v,i)=>v?i:-1).filter(i=>i>=0);
 let base=n-sum(ids.map(i=>b.v[i]));
 showStatus('獎勵結算　'+fmt(n)+' 分');$('winLabel').textContent='WIN';
 setWin(base);
 for(let j=0;j<ids.length&&!skip;j++){
 const i=ids[j],el=field(i);el.classList.add('paid');fly(el,$('win'),0,fmt(b.v[i]),340);bell(j);
 await beat(115);base+=b.v[i];setWin(base)
 }
 await beat(250);setWin(n);burst($('win'),20);
 if(!skip){music(7);toast(b.jack?'TOTAL WIN':b.paidPools.MEGA?'MEGA JACKPOT':'TOTAL WIN','<span>0</span> CR · '+cash(n)+'<strong class="winRatio">'+winMultiple(n,b.bet)+'× BET</strong>'+(free?' · 繼續免費遊戲':''),2450);
 await countUp($('banner').querySelector('span'),0,n,850)}
}



// Preserve the current reel phase as the continuous loop brakes into its pre-drawn stops.
async function brakeForFree(el,landed,seen,step){
 const span=duration(step===0?2200:1500);
 if(!span)return;
 const rail=el.parentElement;
 rail.classList.add('braking');
 reels.classList.add('waitingFree');
 for(const star of seen)star.classList.add('heldStar');
 showStatus('FREE　2 / 3');
 let motion;
 try{
  if(typeof getComputedStyle==='function'&&typeof DOMMatrixReadOnly==='function'&&el.animate){
   const h=el.getBoundingClientRect().height;
   const css=getComputedStyle(el).transform;
   const phase=css==='none'||!h?0:Math.min(2,Math.max(0,-new DOMMatrixReadOnly(css).m42/h));
   const loops=fast?0:step===0?2:1;
   const join=reelWindow(g,-1,false,false).map(s=>cell(s,-1)).join('');
   const strip=el.innerHTML;
   const prefix=arr(loops*2,()=>reelWindow(g,-1,false,false)).flat().map(s=>cell(s,-1)).join('');
   const travel=2+loops*2+phase;
   el.className='strip slowing';el.style.animationDelay='';
   el.innerHTML=landed+join+prefix+strip;
   motion=el.animate([
    {transform:'translateY(-'+(100*travel)+'%)',filter:'blur(.18cqw)'},
    {transform:'translateY(0%)',filter:'blur(0px)'}
   ],{duration:span,easing:'cubic-bezier(.32,.55,.61,1)',fill:'both'})
  }
  const steps=fast?[0,.4,.74]:[0,.09,.19,.30,.43,.58,.76,.91];
  const started=performance.now();
  async function waitUntil(ms){
   while(!skip&&!document.hidden){
    const left=ms-(performance.now()-started);
    if(left<=0)break;
    await delay(Math.min(left,24))
   }
  }
  for(let j=0;j<steps.length&&!skip;j++){
   await waitUntil(steps[j]*span);
   if(document.hidden)break;
   if(!skip){
    sweep(150+j*12,60,.115,.084);
    tone(329.63*2**(j/12),.23,.027,0,'triangle')
   }
  }
  await waitUntil(span)
 }finally{
  motion?.cancel();
  rail.classList.remove('braking')
 }
}
