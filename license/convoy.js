// Speeds are km/h, bumper gaps are metres. Integration follows relative speed.
const convoys=[
  {title:'四公里隧道裡的小客車',ids:[819,820],tunnel:true,queue:true,cruise:55,tip:'車隊進入長度四公里的隧道。先與前車留足 50 公尺，再留意前方回堵與煞車燈。'},
  {title:'大貨車駛入長隧道',ids:[825,625,324],truck:true,tunnel:true,cruise:50,tip:'大貨車在長隧道中跟隨慢車。維持原車道，調整速度直到兩車間至少有 100 公尺。'},
  {title:'國道上的七十公里車流',ids:[382,822],cruise:70,tip:'晴天的小客車以 70 km/h 行駛。調整與前車的距離，再以相同車速跟上。'},
  {title:'大小車的九十公里車流',ids:[634],cruise:90,switchTruck:true,tip:'跑同一路段的兩趟車，先開小客車，再換大貨車。兩種車的安全車距不同。'},
  {title:'大貨車的百公里車流',ids:[229,646],cruise:100,truck:true,tip:'正常天候下大貨車以 100 km/h 跟車。前車煞車時，觀察原先預留的距離。',queue:true}
];
for(const job of convoys)missions.push({...job,type:'convoy',lesson:job.tunnel?
  (job.truck?'大型車通過長隧道時保持至少 100 公尺，不任意換道。':'小型車通過長隧道保持至少 50 公尺，遇壅塞或事故時車速低於 20 km/h 或停止仍須保留 20 公尺。'):
  job.switchTruck?'正常天候、時速 90 公里時，小型車至少留 45 公尺，大型車至少留 70 公尺。':job.truck?'正常天候、時速 100 公里的大型車應保持至少 80 公尺，為前車減速預留反應空間。':'正常天候、時速 70 公里的小型車至少留 35 公尺。'});
function convoyTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),reading=node('span'),pedals=node('div',undefined,'drive'),hint=node('p');
  hint.setAttribute('role','status');info.append(reading);box.append(info,pedals,hint);
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint);
  let truck,queue,lead,speed,gap,travel,steady,running,failed,last,prompt;
  function target(){
    if(m.tunnel)return queue&&speed<20?20:truck?100:50;
    return truck?Math.max(0,speed-20):speed/2;
  }
  function initial(heavy){
    truck=heavy;queue=false;lead=m.cruise;speed=lead;gap=target()-10;
    travel=0;steady=0;running=false;failed=false;prompt='';input.clear();
    coachTip(hint,(truck?'大貨車':'小客車')+'・前車 '+lead+' km/h。先減速拉開車距，再平穩跟車。');
  }
  function fail(text){failed=true;input.clear();coachTip(hint,text+'。可重新起步。');}
  for(const [label,key,fn] of [['煞車','KeyS'],['油門','KeyW'],...(m.truck&&m.tunnel?[['向左換道','KeyA',()=>{if(!failed)fail('隧道內不可為超越慢車而任意變換車道');}]]:[])]){
    const b=button(label,()=>{});pedals.append(b);input.bind(b,[key],fn);
  }
  const retry=button('重新起步',()=>initial(!!m.truck));retry.className='reset-drive';box.append(retry);
  function paint(){
    drawStreetCamera(canvas,80+travel%550,camera(),{type:m.type,side:0,lights:!!m.tunnel,highway:{
      truck,tunnel:m.tunnel,gap:Math.max(0,gap),target:target(),braking:queue&&lead>0}});
    reading.textContent=(truck?'大貨車':'小客車')+' '+Math.round(speed)+' km/h　前車 '+Math.round(lead)+' km/h　車距 '+Math.floor(gap)+' m　目標 ≥ '+Math.ceil(target())+' m';
  }
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    const brake=input.has('煞車'),gas=input.has('油門');if(brake||gas)running=true;
    if(running&&!failed&&!document.hidden){
      if(queue)lead=Math.max(0,lead-6*dt);
      speed=Math.max(0,Math.min(120,speed+(brake?-12:gas?6:0)*dt));
      gap+=(lead-speed)/3.6*dt;travel+=speed/3.6*dt*4;
      const required=target(),enough=gap>=required;
      if(gap<=2){fail('車距已不足以停車');}
      else if(queue&&m.tunnel&&speed<20&&gap<20){fail('回堵低速行駛或停住時，仍須與前車保持 20 公尺');}
      else if(queue&&lead===0&&speed===0&&enough){finish();return;}
      else if(!queue){
        steady=enough&&Math.abs(speed-lead)<1?steady+dt:0;
        if(steady>=2){
          if(m.switchTruck&&!truck){initial(true);}
          else if(m.queue){queue=true;coachTip(hint,'前車煞車燈亮起，車隊開始回堵。煞車減速，等前車停穩後保持間隔停下。');}
          else{finish();return;}
        }else{
          const phase=!enough?'gap':Math.abs(speed-lead)>=1?'match':'hold';
          if(phase!==prompt){
            prompt=phase;coachTip(hint,phase==='gap'?'目前差 '+Math.ceil(required-gap)+' 公尺。鬆開油門，減速拉開距離。':phase==='match'?'距離足夠，逐步調到前車 '+Math.round(lead)+' km/h。':'距離與速度都穩定，保持車速。');
          }
        }
      }
    }
    paint();requestAnimationFrame(tick);
  }
  initial(!!m.truck);requestAnimationFrame(tick);
}

missions.push({title:'煞車測試道的兩段距離',type:'brakeTrack',ids:[694,748,812,817],
  tip:'在封閉測試道以相同車速試兩部車。看見紅燈時踩住煞車，停穩後量出從看見警示到停車的總距離。',
  lesson:'反應時車輛仍在前進。停車距離等於反應距離加上煞車距離，車輪鎖死會使煞車距離變長。'});
function brakeTrackTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),reading=node('span'),controls=node('div',undefined,'drive'),hint=node('p');
  hint.setAttribute('role','status');info.append(reading);box.append(info,controls,hint);
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint);
  let pass=0,stage,speed,travel,cue,brakeAt,last,delay,measured;
  const start=button('開始試車',()=>{}),pedal=button('煞車',()=>{}),send=button('記錄停車距離',()=>{});
  const label=node('label','從警示點量到停車點 '),tape=node('input'),value=node('output');
  label.className='track-tape';tape.type='range';tape.min=0;tape.max=100;tape.step=1;tape.setAttribute('aria-label','量測的停車距離');
  label.append(tape,value);box.append(label);controls.append(start,pedal,send);
  function setTape(){value.textContent=tape.value+' m';}
  tape.oninput=setTape;
  input.bind(start,['KeyW'],()=>{if(stage==='ready'){stage='roll';coachTip(hint,'保持巡航。看到紅色警示燈時按住煞車直到停穩。');}});
  input.bind(pedal,['KeyS','ArrowDown']);
  input.bind(send,['KeyR'],()=>{
    if(stage!=='measure')return;
    const distance=Math.round(travel-cue);
    if(Math.abs(Number(tape.value)-distance)>1){coachTip(hint,'從看見警示到踩煞車也有行駛距離。量尺要涵蓋兩段，四捨五入到公尺。');return;}
    if(pass===1){finish();return;}
    measured=travel-brakeAt;pass++;reset();
  });
  function reset(){
    stage='ready';speed=60/3.6;travel=0;cue=null;brakeAt=null;delay=15+Math.random()*10;last=null;
    label.hidden=true;send.hidden=true;start.disabled=false;tape.value=0;setTape();input.clear();
    coachTip(hint,pass===0?m.tip:'換第二部測試車。同一路面、相同初速，本趟重煞會使車輪鎖死。比較兩趟煞車距離。');
  }
  function paint(){
    drawStreetCamera(canvas,40+travel*3,camera(),{type:m.type,side:0,track:{alert:cue!==null}});
    const car=pass===0?'車輪正常滾動':'舊車鎖死測試';
    reading.textContent=car+'　'+Math.round(speed*3.6)+' km/h　'+(stage==='measure'?'反應 '+(brakeAt-cue).toFixed(1)+' m ＋ 煞車 '+(travel-brakeAt).toFixed(1)+' m':cue!==null?'警示燈亮':'等待警示');
  }
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(stage==='roll'&&!document.hidden){
      const brake=input.has('煞車');
      if(cue===null&&brake){reset();coachTip(hint,'燈仍是綠色。重新開始試車，看到警示再踩煞車。');}
      else if(brakeAt!==null&&!brake){reset();coachTip(hint,'車還在滑行。重跑本趟試驗，請保持煞車到完全停穩。');}
      else{
        if(brake&&brakeAt===null)brakeAt=travel;
        const before=speed;if(brake)speed=Math.max(0,speed-(pass===0?7:4.5)*dt);
        travel+=(before+speed)*dt/2;
        if(cue===null&&travel>=delay){cue=travel;coachTip(hint,'紅色警示燈亮起。踩住煞車。');}
        if(cue!==null&&brakeAt===null&&travel-cue>45){reset();coachTip(hint,'已錯過試驗區。重新開始，留意路旁警示燈。');}
        if(speed===0){
          stage='measure';label.hidden=false;send.hidden=false;
          coachTip(hint,(pass?'首趟煞車 '+measured.toFixed(1)+' m。這次車輪鎖死，制動距離更長。':'車已停穩。')+'把量尺調到反應距離加上煞車距離，再記錄。');
        }
      }
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}

const curbRuns=[
  {title:'中午接送路線',ids:[46,49,97,338,407,647],clock:'12:00',pickup:true,goal:1,tip:'乙站的乘客等你上車，車道順向，紅線後接黃線。開到乙站減速靠右停妥，接上乘客就走。'},
  {title:'晚餐時段的取件任務',ids:[94],clock:'19:30',goal:2,tip:'你要離開駕駛座進店取件。這條街的黃線沒有附牌，從紅線、黃線一路找到此時可停車的車格。'},
  {title:'晚間九點的停車區',ids:[43,95,222],clock:'21:00',goal:1,tip:'你要下車取件。甲站有紅線及禁止臨時停車標誌，乙站有黃線，兩站均無附牌。找最靠近店家的合法位置。'}
];
for(const job of curbRuns)missions.push({...job,type:'curbRun',lesson:job.pickup?'黃線允許上下客臨時停車，駕駛要保持可立即行駛，停留未滿三分鐘。':'本題沒有附牌或其他禁停條件。紅線全天禁止臨時停車，黃線一般每日 7 時至 20 時禁止停車。'});
function curbRunTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),reading=node('span'),pedals=node('div',undefined,'drive'),hint=node('p');
  hint.setAttribute('role','status');info.append(reading);box.append(info,pedals,hint);
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint);
  let x,speed,lane,boarded,seconds,failed,last;
  function reset(){x=80;speed=0;lane=0;boarded=false;seconds=0;failed=false;input.clear();coachTip(hint,m.tip);}
  function fail(text){failed=true;input.clear();coachTip(hint,text+'。可重新起步。');}
  function atBay(){return [0,1,2].findIndex(i=>x-20>=170+i*150&&x+20<=270+i*150);}
  function service(){
    if(failed)return;
    if(speed>0||lane<.85){coachTip(hint,'順著車流靠右，讓車身進入車格並停穩。');return;}
    const i=atBay();
    if(i<0){coachTip(hint,'車身還沒有完全進入路側車格。');return;}
    if(i===0){fail('紅線全天禁止臨停及停車，現在也不能停');return;}
    if(i!==m.goal){coachTip(hint,m.goal===2?'現在仍在黃線禁停時段，取件需要離座，請駛到丙站。':'乙站還有合法位置，請在該站完成任務。');return;}
    if(m.pickup){boarded=true;coachTip(hint,'乘客已上車。練習時間以 20 倍速顯示，請立即起步。');}
    else finish();
  }
  for(const [label,key] of [['靠左','KeyA'],['靠右','KeyD'],['煞車','KeyS'],['油門','KeyW']]){
    const b=button(label,()=>{});pedals.append(b);input.bind(b,[key]);
  }
  const load=button(m.pickup?'接乘客':'停妥取件',()=>{});pedals.append(load);input.bind(load,['KeyR'],service);
  const tilt=tiltSteering(box,pedals,hint);
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function paint(){
    drawStreetCamera(canvas,x,camera(),{type:m.type,side:0,fork:{lane:(153+lane*18-136)/23,gate:900},curbRun:{center:220+m.goal*150}});
    reading.textContent=m.clock+'　'+Math.ceil(speed*.45)+' km/h　'+(boarded?'已臨停 '+Math.floor(seconds)+' 秒':'距目標車格中心 '+Math.round((220+m.goal*150-x)/8)+' m');
  }
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      speed=Math.max(0,Math.min(75,speed+(input.has('煞車')?-100:input.has('油門')?42:-13)*dt));x+=speed*dt;
      const steer=Number(input.has('靠右'))-Number(input.has('靠左'))||tilt();
      lane=Math.max(0,Math.min(1,lane+steer*Math.min(1,speed/7)*dt));
      if(m.pickup&&atBay()===m.goal&&lane>.85&&speed===0){
        seconds+=dt*20;if(seconds>=180)fail('已達三分鐘，不符合本題臨時停車的時間條件');
      }else if(boarded&&speed>0){finish();return;}
      else if(speed>0)seconds=0;
      if(x>600)fail('已駛過任務車格，請重新靠站');
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}

missions.push(
  {title:'黃虛線上的超車與回道',type:'overtake',ids:[214,630,697,699,737,738,839],tip:'雙向二車道的黃虛線直路。觀察對向、通知前車，等前車允讓後打左燈超越，保持至少半公尺側距，拉開距離再打右燈回道。',lesson:'先確認視線及空間，鳴喇叭兩單響或變換燈光一次。待前車允讓，從左側保持至少半公尺超越，再打右燈安全回道。'},
  {title:'大貨車暫借相鄰車道',type:'overtake',freeway:true,ids:[651,713,892,383,722],tip:'大貨車原在高速公路外側車道。後方快車正閃燈接近。等後方通過，確認相鄰車道安全，再暫借該車道超越慢車，最後回到外側。',lesson:'大型車平時使用外側車道，超車時可暫用緊鄰車道。後方車輛閃燈時應暫緩，待間距足夠才駛入。'}
);
function overtakeTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),reading=node('span'),drive=node('div',undefined,'drive'),hint=node('p');
  box.classList.add('works-drive');info.append(reading);hint.setAttribute('role','status');box.append(info,drive,hint);
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint);
  let clock,last,x,y,lead,leadY,speed,noticedAt,honks,observed,signal,leftLane,passed,failed;
  function advised(){return m.freeway?clock>=3:noticedAt!==null&&clock-noticedAt>=2;}
  function reset(){clock=0;x=100;y=153;lead=182;leadY=153;speed=m.freeway?68:35;noticedAt=null;honks=0;observed=false;signal=0;leftLane=false;passed=false;failed=false;
    input.clear();lamps.forEach(b=>b.setAttribute('aria-pressed','false'));coachTip(hint,m.tip);}
  function fail(text){failed=true;input.clear();coachTip(hint,text+'。可重新起步再試。');}
  function action(label,codes,fn){
    const b=button(label,()=>{});drive.append(b);input.bind(b,codes,fn);return b;
  }
  function notify(horn){
    if(failed)return;
    if(horn){shortHorn();honks++;}
    if(noticedAt!==null||honks>2){fail('已通知前車，不能持續催促讓道');return;}
    if(!horn||honks===2){noticedAt=clock;coachTip(hint,'前車收到通知，先保持車道，等它減速靠邊。');}
    else coachTip(hint,'已短鳴一次。');
  }
  if(!m.freeway){action('短鳴喇叭',['KeyH'],()=>notify(true));action('變換燈光',['KeyJ'],()=>notify(false));}
  action(m.freeway?'查看後視鏡':'察看對向',['KeyR'],()=>{
    if(failed)return;
    observed=!m.freeway||clock>=3;
    coachTip(hint,observed?'已確認有充足視距與間距。': '後方快車仍在閃燈接近。暫緩換道，等它通過後再看鏡。');
  });
  const lamps=[-1,1].map(dir=>action(dir<0?'左方向燈':'右方向燈',[dir<0?'KeyQ':'KeyE'],()=>{
    if(failed)return;signal=signal===dir?0:dir;lamps.forEach((b,i)=>b.setAttribute('aria-pressed',String(signal===(i===0?-1:1))));
  }));
  for(const [label,key] of [['向左','KeyA'],['向右','KeyD'],['煞車','KeyS'],['油門','KeyW']])action(label,[key]);
  const tilt=tiltSteering(box,drive,hint);
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function paint(){
    const delta=lead-x,sideGap=(leadY-y-20)/8,relative=delta>35?'前車在前 '+Math.round((delta-35)/8)+' m':delta< -35?'已超前 '+Math.round((-delta-35)/8)+' m':'並行・側距 '+Math.max(0,sideGap).toFixed(1)+' m';
    drawStreetCamera(canvas,100+(x-100)%900,camera(),{type:m.type,side:signal,lit:signal!==0&&Math.floor(clock*3)%2===0,
      fork:{lane:(y-136)/23},pass:{freeway:m.freeway,rear:100+(x-100)%900+delta-17,y:leadY,allowed:advised()&&observed,route:!passed&&advised()?'left':'right'}});
    reading.textContent=Math.round(speed)+' km/h　'+relative+'　'+(m.freeway?(clock<3?'後車閃燈':'後車已通過'):advised()?'前車已靠邊允讓':'尚未允讓');
  }
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      clock+=dt;
      const allowed=advised(),base=m.freeway?68:35,slower=!m.freeway&&allowed;
      lead+=(base-(slower?6:0))*dt/3.6*8;if(slower)leadY=Math.min(162,leadY+dt*5);
      speed=Math.max(0,Math.min(base+16,speed+(input.has('煞車')?-14:input.has('油門')?6:0)*dt));
      x+=speed*dt/3.6*8;
      const steer=Number(input.has('向右'))-Number(input.has('向左'))||tilt();
      const next=Math.max(104,Math.min(153,y+steer*dt*30*Math.min(1,speed/8)));
      if(next<y&&!leftLane&&(!allowed||!observed||signal!==-1))fail('向左前要確認車況、取得安全空間並打左燈');
      else if(next>y&&leftLane&&(!passed||signal!==1))fail('還未留足回道距離，或尚未打右方向燈');
      else y=next;
      if(y<=110)leftLane=true;
      const delta=x-lead;
      if(!failed&&Math.abs(delta)<35&&leadY-y<24)fail('兩車間隔不足半公尺');
      if(leftLane&&delta>=75)passed=true;
      if(!failed&&passed&&y>=151){finish();return;}
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}

const markedRoutes=[
  {title:'錯過出口的雙白線',ids:[6,209,269,388,763],white:true,exit:true,tip:'第一個出口旁是雙白實線。先沿原車道前進，到了虛線路段再往外側換道，走下一出口。'},
  {title:'雙黃線後的合法繞行點',ids:[711,712,762,776,800],tip:'前方店家在道路另一側。雙黃實線段繼續直行，到了允許跨越的虛線段，確認安全後才往左通過。'},
  {title:'相鄰的實線與虛線',ids:[210,754,727],alternating:true,tip:'共跑兩趟。第一趟為黃色對向分隔，第二趟為白色同向分隔。依自己這側的線決定可以從哪一段變換位置。'}
];
for(const job of markedRoutes)missions.push({...job,type:'markedRoad',lesson:job.alternating?'黃線分隔對向、白線分隔同向車流。實虛併列時，實線側禁止跨越，虛線側須先確認安全。':job.tip});
function markedRoadTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),reading=node('span'),drive=node('div',undefined,'drive'),hint=node('p');
  box.classList.add('works-drive');hint.setAttribute('role','status');info.append(reading);box.append(info,drive,hint);
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint);
  const end=300;let round=0,x,lateral,speed,signal,checked,failed,last,time,turning,turnTravel;
  // For the exit trip the car starts in the inner lane and moves right.
  const sign=()=>m.exit?1:-1,white=()=>m.white||m.alternating&&round===1;
  const early=()=>m.alternating&&round===1;
  function reset(){
    x=48;lateral=0;turning=false;turnTravel=0;speed=0;signal=false;checked=false;failed=false;time=0;input.clear();
    lamp.setAttribute('aria-pressed','false');coachTip(hint,m.alternating?(round===0?'第一趟，黃線靠你這側是實線。請沿線找合法跨越點。':'第二趟，白線靠你這側是虛線。請在第一段完成合法換道。'):m.tip);
  }
  function action(label,key,fn){const b=button(label,()=>{});drive.append(b);input.bind(b,[key],fn);return b;}
  for(const [label,key] of [['向左','KeyA'],['向右','KeyD'],['煞車','KeyS'],['油門','KeyW']])action(label,key);
  const lamp=action(m.exit?'右方向燈':'左方向燈',m.exit?'KeyE':'KeyQ',()=>{if(!failed){signal=!signal;checked=false;lamp.setAttribute('aria-pressed',String(signal));}});
  action('確認車流','KeyR',()=>{
    if(failed)return;
    checked=signal&&(x>=150||early());coachTip(hint,checked?'視距與間隔足夠。注意你這一側的標線。':'先在接近變換點時打燈，再確認車流。');
  });
  const tilt=tiltSteering(box,drive,hint);
  const retry=button('重試本段',reset);retry.className='reset-drive';box.append(retry);
  function fail(text){failed=true;input.clear();coachTip(hint,text+'。重試本段。');}
  function paint(){
    let py=m.exit?103+50*lateral:153-50*lateral,px=x,a=0;
    if(turning){
      const dir=sign(),radius=36,arc=m.exit?.68:Math.PI/2,angle=Math.min(turnTravel/radius,arc),straight=Math.max(0,turnTravel-radius*arc);
      px=x+radius*Math.sin(angle)+straight*Math.cos(angle);py+=dir*(radius*(1-Math.cos(angle))+straight*Math.sin(angle));a=dir*angle;
    }
    drawStreetCamera(canvas,x,camera(),{type:m.type,side:0,fork:{lane:(py-136)/23},marked:{pose:[px,py,a],white:white(),exit:m.exit,end,time,
      farBroken:!!m.alternating&&round===0,nearBroken:early(),change:early()?130:325,reverse:!!m.exit}});
    reading.textContent=Math.ceil(speed*.45)+' km/h　'+(white()?'同向車道':'對向車道')+'　'+(x<end?'距標線改變 '+Math.ceil((end-x)/8)+' m':'虛線路段');
  }
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      time+=dt;speed=Math.max(0,Math.min(85,speed+(input.has('煞車')?-105:input.has('油門')?40:-12)*dt));
      if(!turning)x+=speed*dt;
      const steer=Number(input.has('向右'))-Number(input.has('向左'))||tilt();
      const next=Math.max(0,Math.min(1,lateral+sign()*steer*dt*Math.min(1,speed/10)));
      if(lateral<.3&&next>=.3){
        if(x<end&&!early())fail('車輪已碰到這一側禁止跨越的實線');
        else if(!checked||!signal)fail('跨線前還沒有打燈並確認安全');
        else if(early()&&x>=end)fail('本趟指定在白色實虛併列路段練習從虛線側換道');
      }
      lateral=next;
      if(!failed&&lateral>=.94){
        if(early()){finish();return;}
        if(!turning&&x>=(m.exit?470:354)){
          if(x>(m.exit?500:390))fail('已錯過指定入口，請提前完成準備');
          else if(sign()*steer>.25){turning=true;coachTip(hint,m.exit?'已進入下一個出口，沿匝道駛離。':'已進入允許左轉的路口，沿箭頭駛離對向車道。');}
        }
        if(turning){
          turnTravel+=speed*dt;
          if(turnTravel>=80){
            if(m.alternating){round++;reset();}else{finish();return;}
          }
        }
      }else if(!failed&&x>580)fail('已駛過指定路段，未完成換道');
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}

function circlePose(s){
  if(s<0)return [400+s,174,0];
  const r=74,angle=Math.min(s/r,Math.PI/2),past=Math.max(0,s-r*Math.PI/2);
  return [400+r*Math.sin(angle),100+r*Math.cos(angle)-past,-angle];
}
function paintCircleGround(circle,strip,poly){
  const ring=(r,angle)=>[400+r*Math.sin(angle),100+r*Math.cos(angle)];
  const paving='#465960',paint='#f0e7cc';
  strip(0,157,410,191,paving);strip(456,-350,492,106,paving);
  for(let i=0;i<88;i++){
    const a=i*2*Math.PI/88,b=(i+1)*2*Math.PI/88;
    poly([ring(88,a),ring(88,b),ring(39,b),ring(39,a)],paving);
    if(i%4<2)poly([ring(64,a),ring(64,b),ring(63,b),ring(63,a)],paint);
  }
  strip(356,157,358,191,paint);
  for(let s=-165;s<190;s+=20){
    if(circle.hold&&s>=-43)continue;
    const [px,py,angle]=circlePose(s),c=Math.cos(angle),d=Math.sin(angle);
    poly([[5,0],[-3,-5],[-6,-5],[-1,0],[-6,5],[-3,5]].map(([f,r])=>[px+c*f-d*r,py+d*f+c*r]),'#82daca');
  }
  if(circle.elapsed!==null&&circle.elapsed<6){
    const a=-1.35+circle.elapsed*.38,r=circle.inner?52+Math.min(1,Math.max(0,(circle.elapsed-2)/2))*22:74;
    const [px,py]=ring(r,a),c=Math.cos(a),d=-Math.sin(a);
    const car=(points,color)=>poly(points.map(([f,v,z])=>[px+f*c-v*d,py+f*d+v*c,z]),color);
    car([[-13,-7,2],[13,-7,2],[13,7,2],[-13,7,2]],'#303a3e');
    car([[-13,-7,2],[-13,7,2],[-13,7,10],[-13,-7,10]],'#598585');
    car([[-13,-7,10],[13,-7,10],[13,7,10],[-13,7,10]],'#87b6a9');
    car([[-10,-6,10],[-6,-5,14],[-6,5,14],[-10,6,10]],'#385962');
    car([[-6,-5,14],[6,-5,14],[6,5,14],[-6,5,14]],'#9bc2b9');
  }
}
missions.push(
  {title:'等環內車通過再進圓環',type:'circleDrive',ids:[510,527],tip:'接近無號誌圓環。觀察已在環內的車輛，從入口讓行後沿箭頭駛入。',lesson:'無號誌圓環入口要讓已進入圓環的車輛先行。'},
  {title:'多車道圓環的內側來車',type:'circleDrive',inner:true,ids:[550,604,721],tip:'你接近圓環外側，內側車輛正接近同一個出口。先讓它通過，再依外側動線前進。',lesson:'多車道圓環內，外側車道車輛應讓內側車道車輛先行。'}
);
function circleDriveTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),reading=node('span'),info=node('p',undefined,'road-info'),drive=node('div',undefined,'drive'),hint=node('p');
  hint.setAttribute('role','status');info.append(reading);box.append(info,drive,hint);
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint);
  let s,speed,elapsed,stopped,seen,failed,last;
  function reset(){s=m.inner?5:-185;speed=0;elapsed=m.inner?0:null;stopped=false;seen=false;failed=false;input.clear();coachTip(hint,m.tip);}
  const line=m.inner?45:-43;
  for(const [label,key] of [['煞車','KeyS'],['油門','KeyW']]){
    const b=button(label,()=>{});drive.append(b);input.bind(b,[key]);
  }
  const look=button('觀察環內來車',()=>{});drive.append(look);input.bind(look,['KeyR'],()=>{
    if(failed)return;
    if(elapsed===null||s<line-65){coachTip(hint,'接近會合點時再觀察環內車流。');return;}
    if(elapsed<5){coachTip(hint,m.inner?'內側車仍在接近出口，保持讓行。':'環內有車接近入口，先保持讓行。');return;}
    seen=true;coachTip(hint,'環內車已經通過。現在可沿箭頭駛向出口。');
  });
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function paint(){
    drawStreetCamera(canvas,s,camera(),{type:m.type,side:0,circle:{pose:circlePose(s),elapsed,inner:m.inner,hold:!seen}});
    reading.textContent=Math.round(speed*.45)+' km/h　'+(s<line?'距會合點 '+Math.ceil((line-s)/8)+' m':'圓環外側車道');
  }
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      if(elapsed===null&&s>=line-75)elapsed=0;else if(elapsed!==null)elapsed+=dt;
      speed=Math.max(0,Math.min(68,speed+(input.has('煞車')?-115:input.has('油門')?38:-10)*dt));s+=speed*dt;
      if(elapsed!==null&&elapsed<5&&s>=line-65&&s<=line&&speed===0&&input.has('煞車'))stopped=true;
      if(s>line&&(!stopped||!seen)){failed=true;input.clear();coachTip(hint,'未在衝突點前停讓並確認環內車已通過。重新起步再試。');}
      else if(s>180){finish();return;}
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}

const truckConflicts=[
  {title:'右轉大貨車旁的空隙',ids:[481,623,636,643,644,649,650,652],tip:'左前方大貨車亮右方向燈，車身與路邊之間看似有空間。保持在它後方，讓它完成轉彎再走。'},
  {title:'已開始轉彎的對向大貨車',opposite:true,ids:[635,639],tip:'對向大貨車已開始轉入交會路口，車身尚未完全通過。留在停止線前，等車尾離開。'},
  {title:'貨廂後方的紅燈',light:true,ids:[492,632],tip:'前方貨廂遮住部分路口，號誌正在變換。拉開距離，自己觀察號誌，再決定何時可以通過。'}
];
for(const job of truckConflicts)missions.push({...job,type:'truckConflict',lesson:job.light?'跟隨大型車仍須自行確認號誌，不能隨前車闖紅燈。':job.opposite?'對向大型車已進入路口轉彎，在停止線前讓它先行。':'內側後輪轉彎時比前輪更靠近路緣。停在大型車後方，避免進入右前方死角與內輪差範圍。'});
function truckConflictTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),reading=node('span'),controls=node('div',undefined,'drive'),hint=node('p');
  info.append(reading);box.append(info,controls,hint);hint.setAttribute('role','status');
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint);
  let x,v,event,stopped,checked,failed,last;
  const cleared=()=>event!==null&&event>=(m.light?9:6);
  function reset(){x=56;v=0;event=null;stopped=false;checked=false;failed=false;input.clear();coachTip(hint,m.tip);}
  const action=(label,key,fn)=>{const b=button(label,()=>{});controls.append(b);input.bind(b,[key],fn);};
  action('油門','KeyW');action('煞車','KeyS');
  action(m.light?'確認號誌':'觀察車尾','KeyR',()=>{
    if(failed)return;
    checked=stopped&&cleared();coachTip(hint,checked?'路口可安全通過，現在可以起步。':m.light?'請在停止線前停妥，看清自己的號誌轉綠。':'確認車已停妥，再等大型車的尾端完全通過。');
  });
  if(!m.opposite&&!m.light)action('從右側鑽過','KeyD',()=>{if(!cleared())fail('右側空隙位於貨車的右轉動線，應留在後方');});
  function fail(text){failed=true;input.clear();coachTip(hint,text+'。請重新起步。');}
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function paint(){
    const signal=!m.light?null:event===null?'green':event<1.5?'yellow':event<9?'red':'green';
    drawStreetCamera(canvas,x,camera(),{type:m.type,side:0,truckScene:{opposite:m.opposite,motion:Math.max(0,(event??0)-1)*26,blink:Math.floor((event??0)*3)%2===0,hold:!checked,signal}});
    reading.textContent=Math.round(v*.45)+' km/h　距停止線 '+Math.max(0,Math.ceil((319-x-23)/8))+' m';
  }
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      v=Math.max(0,Math.min(85,v+(input.has('煞車')?-110:input.has('油門')?42:-12)*dt));x+=v*dt;
      if(event===null&&x>=155){event=0;coachTip(hint,m.light?'號誌開始變換，請減速並在停止線前停車。':'大型車即將占用前方動線，提早收油準備停車。');}
      else if(event!==null)event+=dt;
      if(event!==null&&!cleared()&&x>=172&&x+23<=319&&v===0)stopped=true;
      if(x+23>319&&!checked)fail(m.light?'通過停止線前還沒有確認號誌':'進路口前未停讓並確認車尾淨空');
      else if(x>=480){finish();return;}
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}

const nightRoutes=[
  {title:'路燈下的最後一班行人',city:true,ids:[461,816,845,895,1021],tip:'市區路燈很亮，前方是有號誌的穿越道。選好頭燈，留意路邊人物，停等時也要維持照明。'},
  {title:'夜路上的一對尾燈',front:true,ids:[844,852,187],tip:'從空曠暗路進入有前車的路段，開始時儀表顯示遠光。看到尾燈就調整燈光，保持視線與車距。'},
  {title:'光束突然照得更遠',slope:true,ids:[757,854],tip:'夜間山路沒有街燈。觀察原本落在路面的光束，留意照射範圍突變並提早減速。'},
  {title:'路面的光束中斷',broken:true,ids:[811],tip:'夜間接近小橋，車燈照到的路面突然中斷。先停穩查看，再決定如何處置。'}
];
for(const job of nightRoutes)missions.push({...job,type:'nightRoute',lesson:job.city?'夜間市區使用近光燈。停等紅燈維持頭燈，行人完全通過再起步。':job.front?'夜間接近前車要用近光，避免遠光經由照後鏡造成眩目。':job.slope?'光束照得更遠可能代表開始下坡。先減速，給自己留下反應空間。':'路面反射光消失可能是道路或橋面中斷，先停車查明，封閉路段應改道。'});
function nightRouteTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),reading=node('span'),controls=node('div',undefined,'drive'),hint=node('p');
  box.classList.add('works-drive');info.append(reading);box.append(info,controls,hint);hint.setAttribute('role','status');
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint);
  const indicator=node('img');indicator.src='signs/'+bank[186].images[0];indicator.alt='遠光指示燈';indicator.width=28;indicator.height=24;info.prepend(indicator);
  let x,v,beam,clock,trigger,stopped,seen,slowed,failed,last;
  function reset(){x=65;v=0;beam=m.city?0:m.front?2:1;clock=0;trigger=null;stopped=false;seen=false;slowed=false;failed=false;input.clear();coachTip(hint,m.tip);}
  function fail(text){failed=true;input.clear();coachTip(hint,text+'。可重新起步。');}
  const action=(name,key,fn)=>{const b=button(name,()=>{});controls.append(b);input.bind(b,[key],fn);return b;};
  action('煞車','KeyS');action('油門','KeyW');
  const lights=['關頭燈','近光燈','遠光燈'].map((name,i)=>action(name,['KeyL','KeyJ','KeyK'][i],()=>{
    if(failed)return;beam=i;
    if(m.city&&trigger!==null&&beam!==1)fail('市區夜間停等與讓行都要保持近光照明');
    else paint();
  }));
  if(m.city||m.broken)action(m.city?'確認穿越道':'查看橋面','KeyR',()=>{
    if(failed)return;
    if(!stopped||v>0){coachTip(hint,'在路口前完全停穩，再察看現場。');return;}
    if(m.city&&clock-trigger<6){coachTip(hint,'行人還在穿越，先保持停車。');return;}
    seen=true;coachTip(hint,m.city?'已確認綠燈及行人淨空。可以起步。':'橋面已中斷。保持停車並改道路線。');
  });
  if(m.broken)action('改道繞行','KeyE',()=>{if(seen&&!failed&&v===0)finish();else coachTip(hint,'先停在斷面前查明狀況。');});
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function paint(){
    indicator.hidden=beam!==2;
    const elapsed=trigger===null?0:clock-trigger;
    drawStreetCamera(canvas,x,camera(),{type:m.type,side:0,finished:m.broken||m.city&&!seen,nightRun:{
      city:m.city,front:m.front&&x>=135,slope:m.slope,broken:m.broken,beam,clock,red:elapsed<6,personY:trigger===null?192:192-Math.min(6,elapsed)*22}});
    reading.textContent=Math.ceil(v*.45)+' km/h　'+['頭燈關','近光','遠光'][beam]+(m.city||m.broken?'　距停車位置 '+Math.max(0,Math.ceil((293-x)/8))+' m':'');
    lights.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===beam)));
  }
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      const old=v;v=Math.max(0,Math.min(88,v+(input.has('煞車')?-110:input.has('油門')?42:-13)*dt));x+=v*dt;clock+=dt;
      if(trigger===null&&x>=135){
        trigger=clock;coachTip(hint,m.front?'看見前車尾燈。請避免光束直射前車。':m.broken?'橋面反光中斷，前方狀況不明。先煞停查看。':m.city?'前方紅燈，路旁有人。請在穿越道前停讓。':'光束突然延伸到遠方，準備下坡。收油或煞車減速。');
      }
      if(trigger!==null&&x<293&&old>v&&v*.45<=20)slowed=true;
      if(trigger!==null&&x>=170&&x<=293&&v===0)stopped=true;
      if(m.city&&v>0&&beam!==1)fail('市區有路燈仍須使用近光燈');
      else if(!m.city&&v>0&&beam===0)fail('夜間行車要開頭燈保持視距');
      else if(m.front&&x>215&&beam!==1)fail('接近前車仍未使用近光燈');
      else if(m.slope&&x>260&&(!slowed||v*.45>20))fail('光束變遠後未平順減速至本關練習目標 20 km/h');
      else if((m.broken||m.city&&!seen)&&x>293)fail(m.broken?'未停妥查看就駛近斷面':'還未停讓並確認穿越道淨空');
      else if(x>450){finish();return;}
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}
