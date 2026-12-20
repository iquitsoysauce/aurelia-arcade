'use strict';
const $=id=>document.getElementById(id),nav=document.querySelector('nav'),dlg=document.querySelector('dialog'),reels=$('reels'),spin=$('spin'),fmt=n=>typeof n==='number'?(n/denom).toLocaleString('en-AU',{maximumFractionDigits:2}):n;
const dollars=new Intl.NumberFormat('en-AU',{style:'currency',currency:'AUD'});
const cash=n=>dollars.format(n/100);
const unitLabel=d=>d===100?'$1':d+'¢',lineCount=()=>settings[denom].lines;
function setWin(n){
 $('win').classList.toggle('longMoney',cash(n).length>8);
 $('win').textContent=cash(n);$('winCR').textContent=fmt(n)+' CR'
}
function describeNote(s){
 return s.replace(/([+]|中央 )([0-9]+)/g,(_,tag,value)=>tag+fmt(Number(value)))
}
const initial=[4,1,6,3,5,2,8,0,4,2,9,3,5,1,6];
const pools={grand:basePool.GRAND,mega:games.map(()=>basePool.MEGA)};
function loadPools(v){
 if(!v)return;
 if(Number.isSafeInteger(v.grand)&&v.grand>=basePool.GRAND)pools.grand=v.grand;
 if(Array.isArray(v.mega)&&v.mega.length===4&&v.mega.every(n=>Number.isSafeInteger(n)&&n>=basePool.MEGA))pools.mega=v.mega
}
function activePool(id){return {GRAND:pools.grand,MEGA:pools.mega[id]}}
function potValues(id,bet){
 const p=activePool(id);
 for(const k of ['MAXI','MAJOR','MINI'])p[k]=awards[id][k]*bet;
 return p
}
function growPools(id){pools.grand+=7;pools.mega[id]+=3}
function settlePools(b){
 if(b.paidPools.GRAND)pools.grand=basePool.GRAND;
 if(b.paidPools.MEGA)pools.mega[b.g]=basePool.MEGA
}
function poolRules(){
 return '</p><h3>獎池及獎分</h3><p>每次用虛擬分數開普通局，共用 GRAND 加 7¢，當前機台嘅 MEGA 加 3¢。兩者唔跟注碼變動，派出後回復起點。每次獎勵重轉有 0.05% 機會中 MEGA，每輪獎勵最多一次。免費局唔會增加獎池。</p><p>'+Object.entries(awards[g]).map(([s,n])=>s+' ×'+n+'（'+fmt(stake()*n)+' 分）').join('　')
}
function upgradeBonus(v){
 const b=startBonus(v.g,v.bet,[],activePool(v.g));
 b.left=v.left;b.bank=v.bank;b.diamondAt=v.diamondAt??v.d?.[0]??-1;b.v=v.v.slice();b.stage=v.stage;
 if(v.g===1&&v.stage){
  b.charges=Math.max(1,v.v.length-4);b.slots=diamondSlots(b.charges);b.v=Array(15).fill(0);
  v.v.forEach((amount,i)=>{if(i<b.slots.length)b.v[b.slots[i]]=amount;else b.bank+=amount})
 }else if(v.g===1&&b.bank>0)b.charges=1;
 if(v.g===2){b.coins=v.coins.slice();b.power=!!v.power}
 if(v.g===3)b.multi=v.multi.slice(0,3).map(n=>({10:'MINI',25:'MAJOR',50:'MAXI'})[n]||n);
 if(v.g===0)b.gate=[12,13,14].find(i=>!b.v[i])??14;
 return b
}

let lastSplits=[];
let g=0,ix=1,denom=1,legacyStake=0,credit=grant,win=0,free=0,sticky=[],bonus=null,strong=false,board=initial,busy=false,skip=false,fast=false,sound=true,auto=0,roundWin=0,pending=false,choice=false,ac,autotimer,toastTimer,lines=[];
try{
 let v=JSON.parse(localStorage.getItem('aurelia:2'));
 if(v&&games[v.g]&&Number.isInteger(v.ix)&&bets[v.ix]&&Number.isSafeInteger(v.credit)&&v.credit>=0){
 loadPools(v.pools);freeTotal=v.freeTotal||v.free||0;
 ({credit,ix,g,fast,sound,board,free,sticky,bonus,strong,roundWin,pending,choice,win}=v);
 // Old point balances were cents. Finish any saved high-stake bonus at its original rate.
 const savedBet=v.currency==='AUD'?v.wager:[50,100,150,200,250,500,1000,2500][ix];
 if(denominations.includes(v.denom))denom=v.denom;
 if([1000,2500].includes(savedBet)&&(free||bonus||choice))legacyStake=savedBet;
 ix=bets.indexOf(Math.min(cap,savedBet));
 if(ix<0||!available(denom).includes(bets[ix])){denom=1;ix=1}
 if(bonus&&bonus.version!==3)bonus=upgradeBonus(bonus);
 if(bonus?.g===1){
  bonus.diamondAt=bonus.diamondAt??bonus.d?.[0]??-1;
  bonus.hitTurns??=Math.min(2,bonus.charges||0);
  delete bonus.d
 }
 if(bonus?.g===2&&bonus.heldValue==null){
  bonus.heldValue=bonus.roll.length===1&&!bonus.targets.length&&!bonus.power?bonus.roll[0]:0;
  bonus.heldTier=''
 }
 if(!validBoard(g,board))board=initial;
 else lastSplits=(Array.isArray(v.lastSplits)?v.lastSplits:[]).filter(s=>s&&Number.isInteger(s.i)&&((g===2&&board[s.i]===0)||(g===1&&board[s.i]===9&&s.i>=9&&s.i<12)));
 if(g===2&&lastSplits.length>1)lastSplits=[lastSplits.find(s=>s.red)||lastSplits[0]];
 }
}catch{}
function save(){if(busy)return;try{localStorage.setItem('aurelia:2',JSON.stringify({currency:"AUD",denom,wager:stake(),pools,lastSplits,freeTotal,credit,ix,g,fast,sound,board,free,sticky,bonus,strong,roundWin,pending,choice,win}))}catch{}}
const stake=()=>legacyStake||bets[ix],game=()=>games[g],locked=()=>busy||bonus||free||pending||choice;
function tone(f,d=.11,volume=.045,t=0,type='sine'){
 if(!sound)return;
 try{
 audioBus();
 const o=ac.createOscillator(),gain=ac.createGain(),now=ac.currentTime+t;
 o.type=type;o.frequency.value=f;gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(volume,now+.009);gain.gain.exponentialRampToValueAtTime(.0001,now+d);o.connect(gain);gain.connect(master);o.start(now);o.stop(now+d+.01);
 }catch{}
}
function music(n=4){[523,659,784,1047,1319,1568,2093].slice(0,n).forEach((f,i)=>tone(f*[1,.84,.75,1.12][g],.43,.045,i*.084,'triangle'))}
const art=(s,id=g)=>s<4?'m'+id+s+'.png':'c'+(s-4)+'.png';
const img=(s,id=g)=>'<img class="'+(s>=4&&s<=7?'low':s===0?'star':'')+'" draggable="false" alt="'+([games[id].tile,'寶物一','寶物二','寶物三','A','K','Q','J','WILD','FREE'][s])+'" src="'+art(s,id)+'">';
nav.innerHTML=games.map((x,i)=>'<button aria-label="'+x.name+'">'+img(0,i)+'<span class="longName">'+x.name+'</span><span class="shortName">'+['Grove','Bull','Panther','Hearts'][i]+'</span></button>').join('');
Array.from(nav.children).forEach((el,i)=>el.onclick=()=>{if(g===i)return;if(locked()){showStatus('完成獎勵後就可以轉機');return}stopAuto();g=i;win=0;board=initial;lastSplits=[];setup();music(3)});
$('glints').innerHTML=arr(48,i=>'<i style="left:'+rand(100)+'%;animation-delay:-'+rand(18)+'s;animation-duration:'+(8+rand(13))+'s"></i>').join('');
$('trim').innerHTML=arr(4,i=>'<svg style="'+(i%2?'right':'left')+':-2.5%;'+(i>1?'bottom:5%':'top:-4.5%')+';transform:scale('+(i%2?-1:1)+','+(i>1?-1:1)+')" viewBox="0 0 100 100"><path fill="url(#gold)" stroke="#903e00" d="M9 35L26 26 35 9 43 21 88 30 53 39 43 53 30 88 21 43Z"/><path fill="#740010" stroke="#fff19c" stroke-width="3" d="M15 34L34 15 53 34 34 53Z"/><path fill="#f21c08" d="M20 34L34 20 48 34 34 40Z"/><path fill="#fff9b8" d="M24 31L34 21 32 30Z"/></svg>').join('');
function setup(){
 clearShow();
 const x=game();document.body.style.setProperty('--wine',x.color);document.body.style.setProperty('--dark',x.dark);
 $('scenery').style.backgroundImage='url('+x.bg+'.jpg)';
 $('name').textContent=x.name.toUpperCase();
 [...nav.children].forEach((el,i)=>{el.classList.toggle('on',i===g);el.setAttribute('aria-pressed',i===g)});
 document.title=x.name+' · Aurelia Arcade';
 for(let i=0;i<10;i++)new Image().src=art(i);
 $('banner').hidden=true;paint();showStatus();refresh();save()
}
function refresh(){
 if(!busy||!bonus)meter();
 $('credit').classList.toggle('longMoney',cash(credit).length>8);$('credit').textContent=cash(credit);$('creditCR').textContent=fmt(credit)+' CR';
 $('stake').textContent=cash(stake());$('betLabel').textContent='BET · '+lineCount()+'L ▾';$('betCR').textContent=unitLabel(denom)+' · '+fmt(stake())+' CR';
 setWin(bonus?tally(bonus):win);
 $('winLabel').textContent=bonus?(g===0||g===3?'待結算':'BONUS'):'WIN';
 $('betSelect').disabled=!!locked();
 $('minus').disabled=!!locked()||stake()<=available(denom)[0];
 $('plus').disabled=!!locked()||stake()>=available(denom).at(-1);
 $('pots').innerHTML=Object.entries(potValues(g,stake())).map(([s,m])=>'<div class="pot"><div><b>'+s+'</b><strong>'+cash(m)+'</strong></div></div>').join('');
 $('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9zM16 9'+(sound?'q3 3 0 6M19 5q6 7 0 14':'l6 6m0-6-6 6')+'"/></svg>';
 $('sound').setAttribute('aria-pressed',sound);$('speed').classList.toggle('on',fast);$('speed').setAttribute('aria-pressed',fast);
 $('auto').disabled=!!bonus?.awaitDrums;
 spin.classList.toggle('drumReady',!!bonus?.awaitDrums&&!busy);
 $('auto').classList.toggle('on',!!auto);if(auto)$('auto').textContent=auto;else $('auto').innerHTML=autoIcon;
 spin.classList.toggle('busy',busy);spin.setAttribute('aria-label',busy?'STOP':'SPIN');spin.querySelector('b').textContent=busy?'STOP':bonus?'SPIN':free?'FREE':'SPIN';
}
const autoIcon=$('auto').innerHTML;
function showStatus(msg){

 if(bonus?.awaitDrums&&!busy)msg='撳 SPIN 轉三格　唔扣重轉次數';
 let s=msg||(bonus?(bonus.stage?'鑽石奔馳':'獎勵重轉')+'　剩餘 '+bonus.left+' 次':free?'免費遊戲　剩餘 '+free+' 局':img(0)+' × 6 觸發獎勵重轉　 '+img(9)+' × 3 觸發免費遊戲');
 $('ribbon').innerHTML=s;
}
function toast(h,sub='',ms=1600){
 clearTimeout(toastTimer);$('banner').innerHTML=h+'<small>'+sub+'</small>';$('banner').hidden=false;toastTimer=setTimeout(()=>$('banner').hidden=true,ms);
}
const cell=(s,i)=>'<div class="cell '+(sticky.includes(i)?'center':'')+'">'+img(s)+'</div>';
function pairHTML(s,red){
 const second=red?img(s).replace('class="star"','class="star ruby"').replace('alt="黑豹"','alt="紅豹"'):img(s);
 return '<div class="pair">'+img(s)+second+'<b>'+(red?'紅豹':'×2')+'</b></div>'
}
function decorateSplit(c,s,red){
 c.classList.add('twins');if(red)c.classList.add('redSplit');c.innerHTML=pairHTML(s,red)
}
async function revealSpecial(r,cells){
 if(!r.splits.length&&!r.directHearts.length)return;
 for(const {i,red} of r.splits){
  const target=cells[i];
  pulse(target,red?'#ff4267':'#ffcf57',420);
  tween(target.querySelector('img'),[{transform:'scale(1)'},{transform:'scale(.82,1.12)',filter:'brightness(2.1)'},{transform:'scale(.38,1.18)',filter:'brightness(3)'}],185);
  await beat(175);
  decorateSplit(target,r.a[i],red);
  if(!skip){burst(cells[i],12);bell(red?7:4)}
 }
 r.directHearts.forEach(i=>{cells[i].classList.add('directHeart');burst(cells[i],12)});
 if(r.directHearts.length&&!skip)signature();
 showStatus(specialText(r));
 await beat(790)
}
function specialText(r){
 if(r.red)return '紅豹現身 · 直接觸發獎勵';
 if(r.directHearts.length)return '紅心亮起 · 直接觸發獎勵';
 if(r.splits.length)return g===1?'第 4 輪分裂 · 共 '+r.stars+' 粒 FREE':'黑豹分裂 · 共 '+r.features+' 隻';
 return ''
}
function paint(){
 if(bonus)return paintBonus();
 $('cabinet').classList.remove('inBonus');
 reels.className='';reels.innerHTML=arr(5,c=>'<div class="reel"><div class="strip">'+arr(3,r=>cell(board[c*3+r],c*3+r)).join('')+'</div></div>').join('');
 const cells=reels.querySelectorAll('.cell');
 for(const {i,red} of lastSplits)decorateSplit(cells[i],board[i],red)
}
function badge(m){return typeof m==='string'?m:m===1?'—':'×'+m}
function fitValue(txt,max=5.75,room=29){
 const chars=String(txt).replaceAll(',','').length+(String(txt).split(',').length-1)*.52;
 return Math.min(max,room/Math.max(chars,1)).toFixed(2)
}
function face(value,label='',icon=true){
 const txt=value===null?'':typeof value==='number'?fmt(value):value;
 const size=fitValue(txt,label?4.7:5.75);
 return '<div class="tokenFace '+(!icon?'onlyNumber':!txt&&!label?'onlyIcon':'')+'">'+(icon?img(0):'')+
 (label||txt?'<b style="font-size:'+size+'cqw">'+(label?'<em>'+label+'</em>':'')+txt+'</b>':'')+'</div>'
}
function field(i){return reels.querySelector('[data-slot="'+i+'"]')}
function lower(i){return reels.querySelector('[data-drop="'+i+'"]')}
function rowBadge(i){return reels.querySelector('[data-row="'+i+'"]')}
function bar(title,value){return '<div class="boardBar"><span>'+title+'</span><b>'+value+'</b></div>'}
function bullFace(b,i){
 if(!b.stage&&b.diamondAt===i)return face(null);
 const txt=fmt(b.v[i]),label=b.labels[i]||'';
 if(b.stage)return '<b class="diamondNumber" style="font-size:'+fitValue(txt,6.35)+'cqw">'+txt+'</b>';
 const sz=fitValue(txt,5.6,24);
 return '<div class="bullValue"><b style="font-size:'+sz+'cqw">'+(label?'<em>'+label+'</em>':'')+txt+'</b></div>'
}
function centerFace(b){
 if(b.power||b.focus)return img(0);
 const value=b.heldValue||sum(b.roll);
 return '<b style="font-size:'+fitValue(fmt(value),6.2)+'cqw">'+(value?fmt(value):'?')+'</b>'
}
function featureTile(b,i,below){
 const blue=g===1&&!b.stage&&b.diamondAt===i,got=b.lit.includes(i),stored=g===2?b.coins.includes(i):b.v[i]>0;
 let cl='',html='';
 if(b.stage&&!b.slots.includes(i))cl='void';
 else if(g===2&&i===7){
  cl='center'+(b.heldValue?' holding':'');html=centerFace(b)
 }else if(!below&&stored){
  cl='locked'+(got?' fresh':'')+(blue?' diamond':'');
  html=g===1?bullFace(b,i):face(!b.v[i]?null:b.v[i],b.labels[i]||'',!isStacked(b))
 }else if(below&&b.giant&&b.tree.includes(i)){
  cl='treePiece'
 }else if(below&&got){
  cl='fresh'+(blue?' diamond':'');html=dropFace(b,i,true)
 }
 else if(!below&&isStacked(b))cl='emptyTop';
 else cl='vacant';
 return '<div class="cell '+cl+'" data-'+(below?'drop':'slot')+'="'+i+'" data-col="'+((i/3|0)+(g===3?1:0))+'">'+html+'</div>'
}
function dropFace(b,i,done=false){
 if(g===1)return bullFace(b,i);
 if(b.boost[i])return face('×'+b.boost[i]);
 return face(done?b.added[i]:b.face[i],b.labels[i]||'')
}
function crownPosition(t){
 return 'left:'+t.x*20+'%;top:'+t.y*100/3+'%;width:'+t.w*20+'%;height:'+t.h*100/3+'%'
}
function crownContent(b){
 const t=b.giant,txt=t.mult?'×'+t.mult:fmt(t.amount);
 return img(0)+'<b style="font-size:'+fitValue(txt,Math.min(8,t.w*3.5),t.w*15)+'cqw">'+(t.tier?'<small>'+t.tier+'</small>':'')+txt+'</b>'
}
function crownPanel(b){
 return b.giant?'<div class="groveCrown" style="'+crownPosition(b.giant)+'">'+crownContent(b)+'</div>':''
}
function turnLabel(b){
 if(b.g!==0)return '本轉 '+b.lit.length+' 粒心';
 if(!b.giant)return '本轉 '+b.lit.length+' 棵金樹';
 const ordinary=b.lit.length-b.tree.length;
 return '大樹 '+b.tree.length+' 格'+(ordinary?' ＋ '+ordinary+' 棵':'')
}


function grid(b,below=false){
 let tiles='';
 if(g===3)for(let r=0;r<3;r++){
  tiles+=below?'<div class="cell multi" data-row="'+r+'">'+badge(b.multi[r])+'</div>':'<div class="cell rowLegend">第 '+(r+1)+' 行</div>'
 }
 return '<div class="bonusGrid '+(below?'lower':'upper')+'">'+tiles+b.v.map((_,i)=>featureTile(b,i,below)).join('')+(below?crownPanel(b):'')+'</div>'
}
function isStacked(b){return b.g===0||b.g===3}
function rotors(b){
 const digits=b.roll.length===3?b.roll:['?','?','?'];
 return '<div class="rotors">'+digits.map((n,i)=>'<div class="drum" style="font-size:'+fitValue(fmt(n),4.6,26)+'cqw" data-drum="'+i+'">'+fmt(n)+'</div>').join('<small>+</small>')+'<small>=</small><div class="drum total" style="font-size:'+fitValue(fmt(sum(b.roll)),4.6,26)+'cqw" data-drum="3">'+(b.roll.length===3?fmt(sum(b.roll)):'?')+'</div></div>'
}
function paintBonus(){
 const b=bonus;
 $('cabinet').classList.add('inBonus');reels.className=g===1?'feature bullBoard'+(b.stage?' numberBoard':''):'feature';
 const count=g===2?b.coins.length:idsOf(b.v).length;
 const detail=g===1&&!b.stage?(b.blueUnlocked?'鑽石已開 '+diamondSlots(b.charges).length+' 格':b.diamondAt>=0?'鑽石待收集':'舊幣 '+fmt(sum(b.v)))+'　新牛 '+b.charges:g===2?'已收集 '+fmt(b.bank)+'　外圍 '+count+' / 14':b.stage?'鑽石格 '+count+' / '+b.slots.length:'已佔 '+count+' / '+b.v.length;
 if(g===1){
  reels.innerHTML='<div class="bullBank"><span>已獲得分數</span><b id="bullTotal">'+fmt(tally(b))+'</b></div>'+grid(b)+bar(detail,b.stage?'本轉 +'+fmt(sum(Object.values(b.added))):'收集 '+b.lit.length+' 次　+'+fmt(b.collected));
  return
 }
 const current=sum(Object.values(b.added));
 reels.innerHTML=bar(detail,(g===0||g===3)?'逐格累積 · 完場結算':'累計 '+fmt(tally(b)))+
 (g===2&&b.roll.length===3?rotors(b):'')+grid(b)+
 (b.awaitDrums?'<div class="tripleLive drumPrompt">'+rotors(b)+'<span>撳 SPIN 轉三格</span></div>':'')+
 (isStacked(b)?bar(turnLabel(b),'新增 +'+fmt(current))+grid(b,true):'')
}

const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function pause(ms){for(let i=0;i<ms&&!skip;i+=25)await delay(25)}
async function spinReels(result,held,isFree=false){
 lastSplits=[];paint();
 const strips=[...reels.querySelectorAll('.strip')];
 sweep(140,1700,.58,.115,0,true);
 for(const i of held){
 const src=reels.querySelectorAll('.cell')[i],clone=effect('pin',img(8)),[x,y]=center(src);
 Object.assign(clone.style,{left:x+'px',top:y+'px',width:src.offsetWidth+'px',height:src.offsetHeight+'px'})
 }
 strips.forEach((el,i)=>{
 const strip=[...reelWindow(g,i,isFree,strong),...reelWindow(g,i,isFree,strong)];
 const star=strip.indexOf(9);
 const h=strip.map((v,k)=>cell(v===9&&k!==star?1+rand(7):v,-1)).join('');el.innerHTML=h+h;el.className='strip rolling';el.style.animationDelay=-(.049*i)+'s'
 });
 await beat(540);
 const seen=[];let slowed=0;
 for(let c=0;c<5;c++){
  if(c)await beat(80+c*12);
  const el=strips[c],a=result.slice(c*3,c*3+3);
  const html=a.map((v,j)=>cell(v,c*3+j)).join('');
  const slow=seen.length===2&&allowsFree(g,c)&&!(g===3&&isFree)&&!skip&&!reduced.matches;
  if(slow)await brakeForFree(el,html,seen,slowed++);
  else await coast(el,html);
  el.style.animationDelay='';el.className='strip braked';el.innerHTML=html;
  const row=a.indexOf(9);
  if(row>=0)seen.push(el.children[row]);
  if(!skip||c===4){strike(c);if(row>=0||a.includes(0))bell(c)}
  if(slow&&row>=0&&!skip){burst(el.children[row],16);bell(7)}
 }
 reels.classList.remove('waitingFree');seen.forEach(star=>star.classList.remove('heldStar'));
 board=result;await beat(215);$('fx').querySelectorAll('.pin').forEach(el=>el.remove())
}
function stopAuto(){clearTimeout(autotimer);auto=0;refresh()}
function creditWin(n){win=n;credit+=n;roundWin+=n}
function beginBonus(a,red=false,earlyHeart=false){
 bonus=startBonus(g,stake(),a,activePool(g),denom);
 paint();meter();signature();music(7);toast(game().bonus,(red?'紅豹現身 · ':earlyHeart?'紅心直入 · ':'')+'3 次獎勵重轉');showStatus()
}
function freeChoice(){
 choice=true;save();popup('FREE GAMES','<p>選擇免費局數。5 局模式每轉有較多 WILD。</p>',[['5 局 · 更多 WILD',()=>pickFree(5)],['10 局 · 更多轉數',()=>pickFree(10)]],true);
}
function pickFree(n){strong=n===5;free+=n;freeTotal+=n;choice=false;showStatus();refresh();save();music()}
async function play(){
 if(dlg.open)return;
 if(busy){skip=true;$('fx').replaceChildren();$('banner').hidden=true;return}
 if(!bonus&&!free&&credit<stake()){
  stopAuto();
  if(!replenish())chooseBet(true);
  return
 }
 clearShow();clearTimeout(autotimer);busy=true;skip=false;$('banner').hidden=true;lines=[];tone(202,.14,.06);
 if(bonus){
 const b=bonus;refresh();
 if(b.awaitDrums)await manualDrums(b);
 else await bonusSpin(b);
 if(b.awaitDrums){
  busy=false;stopAuto();showStatus();save();return
 }
 showStatus((b.notes.length?b.notes.map(describeNote).join(' · ')+'　':'')+'剩餘 '+b.left+' 次');
 if(!b.left){
 if(canEnterBlue(b)){
 await beat(430);stampede(b);paintBonus();meter();toast('DIAMOND RUN','收集 '+b.charges+' 次 · 開啟 '+b.slots.length+' 格');showStatus();signature();music(6)
 }else{
 const n=total(b);await cashout(b,n);creditWin(n);settlePools(b);bonus=null;paint();
 if(freeTotal&&!free)win=roundWin;
 showStatus('獎勵結算　'+cash(n)+' · '+winMultiple(n,b.bet)+'×'+(free?'　免費遊戲剩餘 '+free+' 局':freeTotal?'　全局 '+fmt(roundWin)+' 分':''))
 }
 }
 }else{
 let isFree=free>0;
 if(!isFree){freeTotal=0;credit-=stake();growPools(g);roundWin=0;strong=false;sticky=[]}else free--;
 win=0;refresh();showStatus(isFree?'免費遊戲　剩餘 '+free+' 局':'轉動中…');
 const held=sticky.slice(),r=roll(g,stake(),isFree,strong,sticky,lineCount());await spinReels(r.a,held,isFree);
 lines=r.wins.sort((a,b)=>b.amount-a.amount||a.line-b.line);const n=sum(lines.map(x=>x.amount));creditWin(n);
 const cells=reels.querySelectorAll('.cell');
 lastSplits=r.splits;
 await revealSpecial(r,cells);
 await linesShow(lines,n,r.add||r.trigger);
 if(r.add||r.trigger){
 auto=0;reels.classList.add("focus");signature();
 r.a.forEach((s,i)=>{if((r.add&&(g===3&&isFree?sticky.includes(i)&&!held.includes(i):s===9))||(r.trigger&&s===0)){cells[i].classList.add('hit');burst(cells[i],8)}});
 showStatus(specialText(r)||(r.trigger?'觸發特色獎勵':'觸發免費遊戲'));await beat(880);
 if(r.add&&g!==0){free+=r.add;freeTotal+=r.add;meter();toast('FREE GAMES','+'+r.add+' 局');music(5)}
 if(r.trigger){
 if(r.add&&g!==0){await beat(800);$('banner').hidden=true}
 if(g!==1){
 const counts=['金樹','','金幣','紅心'];
 showStatus('入場後由 0 開始抽'+counts[g]);
 await beat(470)
 }
 beginBonus(board,r.red,r.directHearts.length>0)
 }
 if(r.add&&g===0)freeChoice();
 if(!bonus)showStatus();
 }else{
 showStatus((isFree?'免費遊戲剩餘 '+free+' 局　':'')+(n?lines.length+' 條中獎線　+'+cash(n):specialText(r)));
 if(n&&lines.length===1&&!skip&&!auto)showStatus('第 '+lines[0].line+' 線　'+lines[0].cells.length+' 連　+'+cash(n)+' · '+fmt(n)+' CR');
 }
 if(isFree&&!free&&!choice&&!bonus){clearInterval(reviewTimer);toast('FREE GAMES','累計 '+fmt(roundWin)+' 分',2400);win=roundWin;showStatus('免費遊戲完結　'+fmt(win)+' 分')}
 }
 if(!free&&!bonus&&!choice){freeTotal=0;sticky=[];legacyStake=0}
 busy=false;
 if(!replenish()){refresh();save()}
 if(auto>0){auto--;refresh();if(auto)autotimer=setTimeout(play,fast?350:900)}
}
function popup(title,html,actions=[],force=false){
 stopAuto();$('modal').innerHTML=(force?'':'<button class="close" aria-label="關閉">×</button>')+'<h2>'+title+'</h2>'+html+'<div class="actions"></div>';
 if(!force)dlg.querySelector('.close').onclick=()=>dlg.close();
 dlg.oncancel=e=>{if(force)e.preventDefault()};
 actions.forEach(([label,fn],i)=>{let el=document.createElement('button');el.textContent=label;el.className=i?'':'primary';el.onclick=()=>{dlg.close();fn()};dlg.querySelector('.actions').appendChild(el)});
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
function winMultiple(n,bet){return +(n/bet).toFixed(2)}
function payGrid(){
 const count=lineCount(),bet=stake();
 const cells=payTables[g].slice(1).map((row,k)=>{
  const pay=row.map((_,j)=>{
   const multiple=lineRate(g,k+1,j+3,count);
   return '<td>'+cash(linePay(g,k+1,j+3,bet,count))+'<small>×'+multiple+'</small></td>'
  }).join('');
  return '<tr><td>'+img(k+1)+'</td>'+pay+'</tr>'
 }).join('');
 return '<h3>每線派彩</h3><p>'+count+' 線 · 每線 '+cash(bet/count)+' · 倍數按每線注碼計</p><table class="payGrid"><thead><tr><th>圖案</th><th>三連</th><th>四連</th><th>五連</th></tr></thead><tbody>'+cells+'</tbody></table>'
}
function rules(){
 const actions=[['查看 '+lineCount()+' 條線',lineMap]];
 popup(game().name,payGrid()+'<p>每局固定 '+lineCount()+' 條線，每線 '+fmt(stake()/lineCount())+' CR，每個信用點值 '+unitLabel(denom)+'，合共 '+cash(stake())+'。獎勵盤面以 CR 計，表內顯示本局每條線嘅虛擬金額。由最左起連續 3 至 5 個相同符號，每線只派最長組合。WILD 只代替普通符號。'+game().tile+' 同 FREE 只用嚟觸發獎勵，唔參與連線派分，WILD 亦唔可以代替佢哋。</p><h3>6 個'+game().tile+' · 3 次重轉</h3><p>'+game().desc+' 獎勵格只轉專屬圖案同空格。普通局同免費局每輪最多可以出 3 個獎勵圖案。獎勵局未有新圖案前，每轉約兩成機會全空，連續三轉全空約 0.8%。新佔一格，剩餘轉數就回復到 3。'+poolRules()+'</p><h3>3 粒 FREE 星 · 免費遊戲</h3><p>'+(g===2?'第 1 至 5 輪都可以出 FREE。':'只有第 2、3、4 輪可以出 FREE。')+'每輪最多落一粒 FREE 星。'+game().free+'</p><p>純虛擬分數，無充值或兌換。派彩表、符號機率及獎池由本遊戲設定。最後一個可觸發 GRAND 嘅空格會按低機率獨立抽取。結算後餘額不足最低注碼 $0.50 會補送 $100 虛擬額度，保留零頭並暫停自動轉動。</p>',actions)
}
function lineMap(){
 popup(lineCount()+' 條中獎線','<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px">'+paths.slice(0,lineCount()).map((p,i)=>'<div style="text-align:center;font-size:13px">'+(i+1)+'<svg viewBox="0 0 50 30" style="display:block;background:#130710">'+arr(15,k=>'<circle cx="'+(5+10*(k/3|0))+'" cy="'+(5+10*(k%3))+'" r="3" fill="'+(p[k/3|0]===k%3?'#ffcd5f':'#553335')+'"/>').join('')+'</svg></div>').join('')+'</div>',[['返回玩法',rules]])
}
function replenish(){
 if(locked()||credit>=bets[0])return false;
 credit+=grant;clearTimeout(autotimer);auto=0;refresh();save();
 showStatus('餘額低過最低注碼　已送 '+cash(grant)+' 虛擬額度');
 return true
}
function setBet(d,amount){
 if(locked()||!available(d).includes(amount))return;
 clearInterval(reviewTimer);stopAuto();denom=d;ix=bets.indexOf(amount);
 refresh();save();tone(440+ix*30);
 showStatus(lineCount()+' 線 × '+fmt(amount/lineCount())+' CR × '+unitLabel(denom)+'　'+cash(amount))
}
function chooseBet(low=false){
 if(locked())return;
 const html='<p>'+(low?'餘額 '+cash(credit)+'，請揀較低注碼。':'各面額固定全線 · 每轉 '+cash(bets[0])+' 至 '+cash(cap))+'</p>'+
 '<div class="betOptions">'+denominations.map(d=>'<section><h3>'+unitLabel(d)+'<small>'+settings[d].lines+' 線</small></h3><div>'+
 available(d).map(n=>'<button data-cents="'+n+'" data-unit="'+d+'" aria-pressed="'+(denom===d&&n===stake())+'" '+(n>credit?'disabled':'')+'>'+cash(n)+'<small>×'+n/(d*settings[d].lines)+' · '+n/d+' CR</small></button>').join('')+'</div></section>').join('')+'</div><p>BET = 線數 × 每線 CR × 面額。＋／− 調整倍數，$1 面額固定 5 線 × 1。</p>';
 popup('選擇面額同注碼',html);
 dlg.querySelector('.betOptions').querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
  dlg.close();setBet(+btn.dataset.unit,+btn.dataset.cents)
 })
}
$('betSelect').onclick=()=>chooseBet();
$('menu').onclick=()=>{if(busy)return;popup('遊戲選單','<p>'+game().name+'　·　'+lineCount()+' LINES</p><p>撳 BET 揀面額，空白鍵轉動或快停。進度保留喺呢個瀏覽器。只用虛擬額度，玩到不足 $0.50 會自動補送 $100。</p>',[['玩法及派彩表',rules],...(!locked()?[['選擇注碼',()=>chooseBet()]]:[]),['返回遊戲',()=>{}]])}
$('info').onclick=()=>{if(!busy)rules()};
$('auto').onclick=()=>{if(bonus?.awaitDrums)return;if(auto){stopAuto();return}if(!busy)popup('自動轉動','<p>隨時再撳自動鍵就可以停止。觸發新獎勵或免費局時會暫停。</p>',[5,10,25,50].map(n=>[n+' 次',()=>{auto=n;play()}]))};
spin.onclick=()=>{if(auto)stopAuto();play()};
for(let [id,d] of [['plus',1],['minus',-1]])$(id).onclick=()=>{
 const list=available(denom),n=list[list.indexOf(stake())+d];
 if(n!=null)setBet(denom,n)
};
$('speed').onclick=()=>{fast=!fast;refresh();tone(fast?800:350);save();if(!locked())showStatus(fast?'快速轉動已開啟':'正常速度')};
$('sound').onclick=()=>{sound=!sound;if(master)master.gain.value=sound?.72:0;refresh();save();music(2)};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{showStatus('瀏覽器未支援全螢幕')}};
document.addEventListener('keydown',e=>{if(e.code==='Space'&&!dlg.open){e.preventDefault();if(!e.repeat)spin.click()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAuto()});
setup();if(choice)freeChoice();else replenish();

if(!document.documentElement?.requestFullscreen)$('full').hidden=true;
if(typeof navigator!=='undefined' && 'serviceWorker' in navigator && location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
