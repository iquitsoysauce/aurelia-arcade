'use strict';
const pct=x=>Number((x*100).toFixed(3))+'%';
const rates=Object.freeze({split:0.15,red:0.005,heart:0.012});
const games=[
 {name:'Golden Grove',bg:'grove',color:'#6c070e',dark:'#20030b',tile:'金樹',bonus:'GOLDEN HARVEST',desc:'由零開始。下盤每棵金樹加分到上盤對應格，普通樹重複命中有機會將原分乘 2 或 3。相鄰金樹各自計分。大樹轉動時會佔 2×2、2×3、3×3 或 4×3 格（直輪數 × 每輪格數）。整棵樹只抽一次，每格都加同一分值。覆蓋範圍內嘅上盤格全部有分，先有機會各自乘同一個倍數（×2、×3 或 ×5）。普通樹只限左下角有機會中 MINI。大樹喺任何位置都可以出普通分數、MINI、MAJOR 或 MAXI（MINI 16%、MAJOR 1.5%、MAXI 0.3%）。大樹抽中獎項，覆蓋每格都加獎池欄顯示嘅分數。最右一列有一個罕有格，中咗即得 GRAND。最後先加總。',free:'揀 5 局高機會 WILD 或 10 局普通機會 WILD。再中 3 粒星可再揀一次。'},
 {name:'Bull Blaze',bg:'mesa',color:'#78330b',dark:'#200e09',tile:'紅牛',bonus:'THUNDER RUN',desc:'紅牛用單盤。新牛收完舊幣，原格就會變成金幣數字，留低畀下一轉收集。起手牛唔計收集次數。每隻新牛收一次轉動前所有舊牛嘅分數，同轉中兩隻就收兩次。普通幣 0.8 至 20 倍，由起手到完場最多一隻藍色鑽石牛，中過唔會再出。鑽石牛不顯示面額，收集時當 1 倍。三轉無新牛就收起手總值。鑽石牛要喺之後另一轉畀新牛收集先開第二階段，同轉唔會互收。格數計晒起手後所有新牛，首次開中間 5 格，之後每次多 1 格，依次加第 2 至 4 列上、下格，最多 11 格。第二階段只轉數字同空格，每格 10 至 100 倍，右端格中獎先揭曉額外獎勵。',free:'4 局，每局加一對上下相連嘅紅牛或 WILD。再中 1、2、3 粒或以上星，分別加 1、2、4 局。'},
 {name:'Panther Moon',bg:'jungle',color:'#035753',dark:'#01141d',tile:'黑豹',bonus:'MOON HUNT',desc:'每隻豹獨立抽普通分裂（15%）或紅豹（0.5%）。同一轉全盤最多一隻分裂，紅豹優先，分出紅豹即入場。由 0 枚金幣開始。中央同外圍一齊轉，中央數字派畀每個新格。如果今轉外圍冇新豹，中央數字會鎖住，派完先喺下一轉再抽。中央黑豹會等到同轉或之後有新格，先收集所有舊分。收集完即刻開三格，等你撳 SPIN 先轉。三格各自抽 5 至 60 倍注碼，三個數字相加後派畀每個已中位置，唔會扣重轉次數。可重複收集，填滿外圍 14 格得 GRAND。',free:'6 局。中間三列有機會揭開額外黑豹或 WILD。再中 3 粒星加 6 局。'},
 {name:'Ruby Hearts',bg:'palace',color:'#7c1247',dark:'#230421',tile:'紅心',bonus:'HEART BLOOM',desc:'每粒心獨立有 1.2% 機會直接入場，6 粒或以上必入。由 0 粒心開始。右邊四輪停晒先揭分，左邊每個未開嘅格每轉獨立有 12% 機會開出加成。左邊同一橫行嘅倍數或獎項會套用喺今轉每粒新心。倍數乘今次分值，獎項就加相應分數。逐格加上上盤，完場先加總。填滿 12 格得 GRAND。',free:'5 局。中間三列新出現嘅 WILD 會一直鎖住，每個加送 1 局。'}
];
const paths=['11111','00000','22222','01210','21012','00100','22122','11011','11211','01110','21112','10001','12221','01010','21212','10101','12121','00200','22022','02120'].map(p=>Array.from(p,Number));


for(const p of ['20102','01222','21000','00122','22100','01122','21100','02220','20002','01212','21010','00222','22000','02020','20202','10201','12021','01012','21210','00111','22111','11100','11122','02200','20022','01100','21122','00110','22112','12001'])paths.push([...p].map(Number));
// Each row is a regular symbol, each column pays for 3, 4 or 5 reels.
const payTables=[
 [null,[10,50,250],[10,35,150],[5,25,100],[5,20,80],[5,15,60],[5,10,45],[5,10,30]],
 [null,[10,50,250],[5,40,175],[5,25,125],[5,20,90],[5,15,75],[5,10,50],[5,10,35]],
 [null,[10,60,250],[10,35,160],[5,25,110],[5,20,70],[5,15,50],[5,10,35],[5,10,20]],
 [null,[15,45,250],[10,35,180],[5,30,120],[5,20,85],[5,15,65],[5,10,40],[5,10,25]]
];
function lineRate(id,symbol,length,lines){
 if(lines===50&&symbol===1&&length===5)return 200;
 return payTables[id][symbol]?.[length-3]||0
}
function linePay(id,symbol,length,bet,lines){
 return lineRate(id,symbol,length,lines)*bet/lines
}
// All monetary amounts use cents. Each denomination has a fixed set of active lines.
const grant=10000,cap=500;
const settings={
 1:{lines:50,levels:[1,2,3,4,5,10]},
 2:{lines:50,levels:[1,2,3,4]},
 5:{lines:25,levels:[1,2,3,4]},
 10:{lines:25,levels:[1,2]},
 100:{lines:5,levels:[1]}
};
const denominations=Object.keys(settings).map(Number);
const available=d=>settings[d].levels.map(k=>k*settings[d].lines*d);
const bets=[...new Set(denominations.flatMap(available))].sort((a,b)=>a-b);
const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const rand=n=>Math.floor(Math.random()*n);
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const threshold=g=>6;
function score(board,bet,lines=paths.length,id=0){
 let wins=[];
 paths.slice(0,lines).forEach((p,k)=>{
  let cells=p.map((r,c)=>c*3+r),s=cells.map(i=>board[i]).find(x=>x!==8)??0;
  if(!payTables[id][s])return;
  let n=cells.findIndex(i=>board[i]!==8&&board[i]!==s);
  if(n<0)n=5;
  if(n>=3)wins.push({line:k+1,symbol:s,amount:linePay(id,s,n,bet,lines),cells:cells.slice(0,n)});
 });
 return wins;
}
// One stop per reel can carry FREE. A split is counted after the reels land.
const allowsFree=(g,c)=>g===2||(c>=1&&c<=3);
function validBoard(g,a){
 return Array.isArray(a)&&a.length===15&&a.every(s=>Number.isInteger(s)&&s>=0&&s<=9)&&
 arr(5,c=>a.slice(c*3,c*3+3).filter(x=>x===9).length<=(allowsFree(g,c)?1:0)).every(Boolean)
}
// Sample a three-stop reel window. Ordinary symbols can form a pair or a stack.
// The same window builder is used for the moving strips and the final stops.
function reelWindow(g,c,free,strong,run){
 const symbol=run?.symbol??1+rand(7);
 const anchor=run?.row??rand(3);
 const band=Math.random(),full=band<(free?.14:.065),pair=band<(free?.54:.34);
 const second=anchor===1?rand(2)*2:1;
 const a=arr(3,row=>row===anchor||full||(pair&&row===second)?symbol:1+rand(7));
 // Select a block on this reel before filling its other positions. FREE
 // is drawn separately and can never occupy one of the feature stops.
 const star=allowsFree(g,c)&&Math.random()<.126;
 const x=Math.random(),panther=g===2;
 let size=free?(x<.052?3:x<.17?2:x<.33?1:0):
   panther?(x<.014?3:x<.073?2:x<.19?1:0):(x<.021?3:x<.098?2:x<.245?1:0);
 if(star&&size===3)size=2;
 const start=size?rand(4-size):-1;
 for(let i=0;i<size;i++)a[start+i]=0;
 const open=[0,1,2].filter(i=>a[i]!==0);
 if(star)a[open[rand(open.length)]]=9;
 if(c>0&&c<4){
  const wild=free?[strong?.27:.16,.105,.17,.19][g]:.057;
  for(const i of open)if(a[i]!==9&&Math.random()<wild)a[i]=8
 }
 return a
}
function sampleBoard(g,free,strong,lines=paths.length){
 const a=[];
 // A shared symbol can run along an active payline. Specials still take
 // precedence and every result, including a broken run, goes through score().
 const run=Math.random()<(free?.48:.155);
 const path=run?paths[rand(lines)]:null;
 const symbol=run?1+rand(7):0;
 const length=run?weighted(free?[[.38,3],[.75,4],[1,5]]:[[.61,3],[.88,4],[1,5]]):0;
 for(let c=0;c<5;c++)a.push(...reelWindow(g,c,free,strong,c<length?{row:path[c],symbol}:null));
 if(free&&g===1){
  const c=rand(5),j=c*3+(a[c*3]===9?1:a[c*3+2]===9?0:rand(2));
  a[j]=a[j+1]=rand(2)?8:0
 }
 if(free&&g===2)for(let i=3;i<12;i++)if(a[i]!==9&&a[i]!==0&&Math.random()<.09)a[i]=rand(2)?8:0;
 return a
}
function roll(g,bet,free,strong,sticky=[],lines=paths.length){
 const a=sampleBoard(g,free,strong,lines);
 return resolveSpin(g,bet,a,free,sticky,Math.random,lines)
}
function resolveSpin(g,bet,a,free,sticky=[],draw=Math.random,lines=paths.length){
 let stickyAdded=0;
 if(g===3&&free){
  for(let i=3;i<12;i++)if(sticky.includes(i))a[i]=8;else if(a[i]===8){sticky.push(i);stickyAdded++}
 }
 const splits=[],directHearts=[];
 const heartLottery=g===3&&a.filter(x=>x===0).length<threshold(g);
 let stars=0,features=0;
 // Resolve once on the final stops, before animation. No redraw on STOP or reload.
 a.forEach((s,i)=>{
  if(s===9){
   stars++;
   if(g===1&&Math.floor(i/3)===3&&draw()<rates.split){
    splits.push({i,red:false});stars++
   }
  }
  if(s!==0)return;
  features++;
  if(g===2){
   const x=draw();
   if(x<rates.split+rates.red){
    splits.push({i,red:x<rates.red,draw:x})
   }
  }
  if(heartLottery&&draw()<rates.heart)directHearts.push(i)
 });
 // Lowest draw wins a tie without favouring the leftmost reel. Red beats ordinary.
 if(g===2&&splits.length){
  const {i,red}=splits.reduce((a,b)=>a.draw<=b.draw?a:b);
  splits.splice(0,splits.length,{i,red});features++
 }
 const red=splits.some(s=>s.red);
 const trigger=features>=threshold(g)||red||directHearts.length>0;
 let add=free&&g===1?[0,1,2,4][Math.min(stars,3)]:(stars>=3?[5,4,6,5][g]:0);
 if(free&&g===3)add=stickyAdded;
 return {a,wins:score(a,bet,lines,g),splits,directHearts,features,stars,red,add,trigger}
}
const basePool={GRAND:1500000,MEGA:150000};
const awards=[
 {MINI:8,MAJOR:30,MAXI:80},{MINI:10,MAJOR:20,MAXI:100},
 {MINI:6,MAJOR:24,MAXI:60},{MINI:5,MAJOR:15,MAXI:50}
];
const sum=a=>a.reduce((n,x)=>n+x,0);
const idsOf=a=>a.flatMap((n,i)=>n?[i]:[]);
const weighted=(table,x=Math.random())=>table.find(([limit])=>x<limit)[1];
const coinPrice=(bet,x)=>Math.round(bet*weighted([[.055,.8],[.46,1],[.73,2],[.86,3],[.95,5],[.98,10],[.994,15],[1,20]],x));
const bluePrice=(bet,x)=>bet*weighted([[.55,10],[.76,15],[.90,20],[.968,30],[.995,50],[1,100]],x);
// Values are sampled per landing, before row multipliers or collections.
const faces=[
 [[.2,1],[.64,2],[.884,3],[.975,5],[.994,10],[.999,20],[1,50]],
 null,
 [[.08,2],[.29,4],[.61,5],[.87,8],[.97,10],[.995,15],[1,30]],
 [[.19,1],[.64,2],[.87,3],[.986,5],[.998,10],[1,30]]
];
function prize(b){return b.bet*weighted(faces[b.g])}
// The final empty cell is a separate, rare draw even on multi-hit turns.
const lastRate=.00008;
const blueOrder=[1,4,7,10,13,3,5,6,8,9,11];
const diamondSlots=n=>blueOrder.slice(0,5+Math.min(6,Math.max(0,n-1)));
function blankTurn(b){
 b.lit=[];b.notes=[];b.boost={};b.face={};b.labels={};b.added={};b.rewards={};
 b.collect=0;b.collected=0;b.roll=[];b.targets=[];b.tree=[];b.giant=null;b.newRows=[];b.focus=false
}
function startBonus(g,bet,a,pool=basePool,unit=1){
 const b={version:3,g,bet,unit,left:3,v:Array(g===3?12:15).fill(0),bank:0,stage:0,diamondAt:-1,hitTurns:0,charges:0,blueUnlocked:false,
  multi:[1,1,1],coins:[],power:false,heldValue:0,heldTier:"",gate:g===0?12+rand(3):-1,jack:false,paidPools:{},turn:0,pool:{...pool}};
 blankTurn(b);
 if(g===1)a.forEach((s,i)=>{if(s===0)placeBull(b,i)});
 return b
}
function placeBull(b,i){
 if(b.stage||b.v[i])return;
 if(b.diamondAt===-1&&Math.random()<.062){
  b.diamondAt=i;b.v[i]=b.bet
 }else b.v[i]=coinPrice(b.bet)
}
function jackpot(b,key){
 if(b.paidPools[key])return;
 b.paidPools[key]=b.rewards[key]=b.pool[key];
 b.notes.push(key+' +'+b.pool[key]);if(key==='GRAND')b.jack=true
}
const total=b=>sum(Object.values(b.paidPools||{}))+(b.g===1&&!b.stage&&b.bank?b.bank:b.bank+sum(b.v));
const tally=b=>(b.g===0||b.g===3)?0:b.g===1&&!b.stage?b.bank+sum(Object.values(b.paidPools)):total(b);
// Before the first new symbol, allow blanks on about one spin in five.
// The GRAND gates keep their own independent probabilities.
const openingRate=n=>n>0?1-Math.pow(.20,1/n):0;
const miniCorner=2; // column-major: leftmost reel, bottom stop
function treeFootprint(hit,gate){
 // Select a full rectangle containing a natural hit. Adjacent singles never merge on their own.
 const [w,h]=[[2,2],[2,2],[2,3],[3,3],[4,3]][rand(5)];
 const options=[];
 for(let x=0;x<=5-w;x++)for(let y=0;y<=3-h;y++){
  const ids=arr(w*h,j=>(x+Math.floor(j/h))*3+y+j%h);
  if(!ids.includes(gate)&&ids.some(i=>hit.has(i)))options.push({x,y,w,h,ids})
 }
 return options.length?options[rand(options.length)]:null
}
function treeAward(b,ids){
 // One draw for the entire footprint, before any values on the upper board change.
 const tier=weighted([[.003,'MAXI'],[.018,'MAJOR'],[.178,'MINI'],[1,'']]);
 const mult=!tier&&ids.every(i=>b.v[i]>0)?weighted([[.135,2],[.19,3],[.20,5],[1,0]]):0;
 const amount=mult?0:tier?awards[0][tier]*b.bet:prize(b);
 return {tier,mult,amount}
}
function grove(b){
 const hit=new Set(),rate=b.v.some(Boolean)?.105:openingRate(14);
 b.v.forEach((v,i)=>{if(i!==b.gate&&Math.random()<(v?.093:rate))hit.add(i)});
 const block=hit.size&&Math.random()<.17?treeFootprint(hit,b.gate):null;
 if(block){
  const {x,y,w,h,ids}=block;
  b.tree=ids;
  b.giant={x,y,w,h,...treeAward(b,ids)};
  for(const i of ids)hit.add(i);
  b.notes.push('巨型金樹'+(b.giant.tier?' '+b.giant.tier:b.giant.mult?' ×'+b.giant.mult:''))
 }
 // The hidden GRAND stop is always independent, even next to a giant tree.
 if(!b.v[b.gate]&&Math.random()<.00008){hit.add(b.gate);jackpot(b,'GRAND')}
 for(const i of hit){
  const prior=b.v[i],big=b.tree.includes(i);
  const tier=big?b.giant.tier:i===miniCorner&&Math.random()<.33?'MINI':'';
  const mult=big?b.giant.mult:!tier&&prior&&Math.random()<.5?2+rand(2):0;
  b.lit.push(i);
  if(tier){b.labels[i]=tier;if(!big)b.notes.push(tier)}
  if(mult)b.boost[i]=mult;
  const amount=mult?prior*(mult-1):big?b.giant.amount:tier?awards[0][tier]*b.bet:prize(b);
  b.face[i]=b.added[i]=amount;
  b.v[i]+=amount
 }
}

function stampede(b){
 b.bank=b.bank||sum(b.v);b.stage=1;b.left=3;
 b.slots=diamondSlots(b.charges);b.v=Array(15).fill(0);
 blankTurn(b)
}
function bull(b){
 if(b.stage){
  const rate=b.v.some(Boolean)?.105:openingRate(b.slots.length-1);
  for(const i of b.slots){
   if(b.v[i]||Math.random()>=(i===13?.00005:rate))continue;
   b.lit.push(i);b.v[i]=b.added[i]=b.face[i]=bluePrice(b.bet);
   if(i===13){jackpot(b,'GRAND')}else{const k=Object.keys(awards[1]).find(k=>awards[1][k]*b.bet===b.v[i]);if(k)b.labels[i]=k}
  }
  return
 }
 const snapshot=sum(b.v);
 // Count distinct collecting stops separately from the number of bulls collected.
 const open=b.v.filter(v=>!v).length;
 const followUp=open>1?Math.min(.16,1-Math.pow(.54,1/open)):0;
 const rate=!b.charges?openingRate(open):b.hitTurns===1?followUp:.055;
 const incoming=[];
 let left=open;
 for(let i=0;i<15;i++)if(!b.v[i]&&Math.random()<(left===1?lastRate:rate)){
  incoming.push(i);left--
 }
 if(incoming.length)b.hitTurns=(b.hitTurns??(b.charges?1:0))+1;
 b.collect=snapshot;b.collected=incoming.length*snapshot;
 // Qualify only from diamonds that existed BEFORE this stop.
 if(incoming.length&&b.diamondAt>=0)b.blueUnlocked=true;
 b.bank+=b.collected;b.charges+=incoming.length;
 for(const i of incoming){
  b.lit.push(i);
  placeBull(b,i);
  b.face[i]=b.v[i];b.added[i]=b.v[i]
 }
 if(incoming.length)b.notes.push('收集 '+incoming.length+' 次　+'+b.collected);
 if(b.v.every(Boolean))jackpot(b,'GRAND')
}
function hearts(b){
 const rate=b.v.some(Boolean)?.148:openingRate(12);
 for(let r=0;r<3;r++)if(b.multi[r]===1&&Math.random()<.12){
  b.multi[r]=weighted([[.4,2],[.64,3],[.75,5],[.95,'MINI'],[.992,'MAJOR'],[1,'MAXI']]);b.newRows.push(r)
 }
 let left=b.v.filter(v=>!v).length;
 b.v.forEach((v,i)=>{
  if(Math.random()<(v?.093:left===1?lastRate:rate)){
   b.lit.push(i);if(!v)left--
  }
 });
 for(const i of b.lit){
  const m=b.multi[i%3],face=prize(b);
  b.face[i]=face;b.added[i]=typeof m==='string'?face+awards[3][m]*b.bet:face*m;
  b.v[i]+=b.added[i]
 }
 if(b.v.every(Boolean))jackpot(b,'GRAND')
}
function canEnterBlue(b){return b.g===1&&!b.stage&&b.charges>0&&b.blueUnlocked===true}
const drumFaces=[[.25,5],[.48,8],[.77,10],[.91,15],[.975,20],[.997,30],[1,50]];
function pantherPrize(b,drum=false){
 const tier=weighted([[.001,'MAXI'],[.005,'MAJOR'],[.025,'MINI'],[1,'']]);
 if(!tier)return drum?b.bet*weighted(drumFaces):prize(b);
 b.notes.push(tier);return awards[2][tier]*b.bet
}
function hunt(b){
 const rate=b.coins.length?.078:openingRate(14);
 for(let i=0;i<15;i++)if(i!==7&&!b.coins.includes(i)&&Math.random()<(b.coins.length===13?lastRate:rate)){b.coins.push(i);b.lit.push(i)}
 const cat=!b.heldValue&&(b.power||Math.random()<.115);
 if(cat&&!b.lit.length){b.power=true;return}
 if(cat){
  b.focus=true;b.power=false;b.collected=sum(b.v);b.bank+=b.collected;
  b.v.fill(0);b.targets=b.coins.slice();b.awaitDrums=true;
  b.notes.push('黑豹收集 +'+b.collected)
 }else{
  b.targets=b.lit.slice();
  const value=b.heldValue||pantherPrize(b);
  b.roll=[value];
  if(!b.targets.length){
   if(!b.heldValue)b.heldTier=b.notes.pop()||'';
   b.heldValue=value;

   return
  }
  if(b.heldTier)b.notes.push(b.heldTier);
  b.heldValue=0;b.heldTier=''
 }
 if(!b.awaitDrums)for(const i of b.targets)b.v[i]=sum(b.roll);
 if(b.coins.length===14)jackpot(b,'GRAND')
}
// Called only for a separate SPIN action after collection. No new respin or pool draw.
function rollDrums(b){
 if(b.g!==2||!b.awaitDrums)return;
 b.awaitDrums=false;b.notes=[];b.rewards={};
 b.roll=arr(3,()=>pantherPrize(b,true));
 const value=sum(b.roll);
 for(const i of b.targets)b.v[i]=value;
 b.notes.push('每格 +'+value+'　共 '+b.targets.length+' 格')
}
function advance(b){
 if(!b.left||b.awaitDrums)return;
 const before=b.g===2?b.coins.length:idsOf(b.v).length;
 b.left--;b.turn++;blankTurn(b);
 [grove,bull,hunt,hearts][b.g](b);
 const after=b.g===2?b.coins.length:idsOf(b.v).length;
 if(after>before)b.left=3;
 if(b.g===2?after===14:b.stage?after===b.slots.length:b.v.every(Boolean))b.left=0;
 if(!b.paidPools.MEGA&&Math.random()<.0005)jackpot(b,'MEGA')
}
games[1].free='普通局同免費局都一樣，第 4 輪嘅 FREE 有 '+pct(rates.split)+' 機會喺原格分成兩粒，兩粒都計入總數。'+games[1].free;
