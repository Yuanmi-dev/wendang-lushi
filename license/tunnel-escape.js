const escapeDrill={title:'長隧道的逆向避難燈',type:'tunnelEscape',ids:[600,928,929,930],tip:'前方發生火警，廣播要求靠邊停車，往車行反方向疏散。循避難燈前往最近的人行聯絡隧道。',lesson:'已讓出救援通道，全員低姿勢抵達聯絡隧道待援。'};
missions.push(escapeDrill);
function tunnelEscapeTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('output'),bar=node('div',undefined,'row'),hint=node('p');
  canvas.width=600;canvas.height=270;canvas.style.cssText='width:100%;height:auto;max-height:38vh;object-fit:contain;background:#26373b';
  hint.setAttribute('role','status');box.append(info,bar,hint);
  let x=6,lane=1,parked=false,foot=false,low=false;
  const say=s=>coachTip(hint,s);
  function paint(){
    const c=canvas.getContext('2d');c.fillStyle='#26373b';c.fillRect(0,0,600,270);
    c.fillStyle='#596a70';c.fillRect(0,50,600,155);c.fillStyle='#d4c894';c.fillRect(0,205,600,7);
    c.fillStyle='#fff9d8';for(let i=0;i<600;i+=65)c.fillRect(i,124,35,3);
    c.font='bold 16px sans-serif';c.textAlign='center';c.fillText('車流方向 →',300,29);
    c.fillStyle='#a4efcd';c.fillRect(48,210,67,41);c.fillStyle='#163f39';c.fillText('避難口',81,237);
    c.fillStyle='#ffd77a';c.fillText('← 避難方向',222,240);c.fillStyle='#f29c60';c.fillText('前方火警',528,90);
    c.fillStyle='#a5b9b8';c.fillText('車行橫坑・未開放',474,238);
    const py=lane===0?74:lane===2?184:147,cx=foot?318:x*48+30;
    c.fillStyle='#efbd55';c.fillRect(cx-22,py-10,44,21);c.fillStyle='#375766';c.fillRect(cx+2,py-8,10,17);
    if(foot){c.fillStyle='#8be1cf';c.beginPath();c.arc(x*48+30,199,low?6:9,0,Math.PI*2);c.fill();}
    info.textContent=(foot?'全員已下車・'+(low?'低姿勢':'站立')+'・距避難口 '+Math.abs(x-1)*5+' m':parked?'已靠邊停妥':lane===1?'車在通道中央':'車已靠邊')+'　｜　前方有煙';
  }
  function actions(entries){bar.replaceChildren();for(const [s,fn] of entries)bar.append(button(s,()=>{fn();paint();}));}
  const enter=()=>{
    if(x!==1){say('這裡沒有開放的人行入口。沿綠色避難標誌走到入口。');return;}
    finish();
  };
  function walk(dir){
    if(!low){say('上方有煙，降低身形再移動。');return;}
    if(dir>0){say('前方是火源。依本關廣播，沿避難燈往車行反方向移動。');return;}
    x=Math.max(1,x-1);say(x===1?'已到綠色避難口，帶大家進入聯絡隧道。':'前方避難燈仍亮，繼續帶大家移動。');
  }
  const leave=()=>{
    if(!parked){say('先靠邊停穩，讓出救援通道。');return;}
    foot=true;say('已熄火、留鑰匙、車門未上鎖。全員下車，跟著避難燈移動。');
    actions([['降低身形',()=>{low=true;}],['← 往入口方向',()=>walk(-1)],['往火源方向 →',()=>walk(1)],['進入人行聯絡隧道',enter]]);
  };
  actions([['靠右側停車帶',()=>{if(!parked)lane=2;}],['煞停',()=>{if(lane===1)say('車仍擋住中央通道，靠邊再停。');else parked=true;}],
    ['駛入車行橫坑',()=>say('車行橫坑未開放。聽從廣播，靠邊讓出救災通道。')],['熄火並帶乘客下車',leave]]);
  say(m.tip);paint();
}

missions.push({type:'walkIsland',title:'綠人閃爍時的安全島',ids:[480],tip:'兩人同行，前面一人已進入穿越道，後面一人仍在路緣。操作兩人，在號誌時相內安全過街。',lesson:'綠人閃爍時，未進入者留在路緣；已進入者儘速通過，或先到安全島。'});
function walkIsland(box,m,finish){
 const board=node('section',undefined,'case-desk'),lamp=node('strong'),track=node('output'),bar=node('div',undefined,'row'),hint=node('p');
 hint.setAttribute('role','status');board.append(lamp,track);box.append(board,bar,hint);
 let phase=0,front=1,rear=0;
 const locations=['路緣','穿越道前半','安全島','穿越道後半','對面人行道'];
 function paint(){lamp.textContent=['綠人閃爍','行人紅燈','下一輪綠人'][phase];track.textContent='先行者在'+locations[front]+'　｜　後行者在'+locations[rear];}
 function step(first){
   const p=first?front:rear;
   if(phase===1||phase===0&&(p===0||p===2)){coachTip(hint,'留在路緣或安全島，等下一輪完整綠燈。');return;}
   if(first)front=Math.min(4,p+1);else rear=Math.min(4,p+1);
   paint();if(front===4&&rear===4)finish();
 }
 for(const [s,fn] of [['先行者前進',()=>step(true)],['後行者前進',()=>step(false)],['等候燈號',()=>{
   if(phase===0&&front<2){coachTip(hint,'先協助已在車道上的人移到安全島。');return;}
   phase=Math.min(2,phase+1);paint();
 }]])bar.append(button(s,fn));
 coachTip(hint,m.tip);paint();
}
