// Junctions keep cross traffic horizontal. Distance first describes the approach,
// then the clearance from the conflict area; neither is an official exam score.
// Draw the walker as an upright illustrated sprite in both camera orientations.
function drawWalker(ctx,time,along,lateral,facing=1,rotateWithRoad=uprightRoad.matches){
  const pace = Math.sin(time * 5.4 + .7);
  ctx.save();
  ctx.translate(along,lateral);
  if(rotateWithRoad)ctx.rotate(Math.PI/2);
  ctx.scale(facing,1);
  ctx.lineCap='round';ctx.lineJoin='round';
  function limb(x,y,kneeX,kneeY,endX,endY,color,width){
    ctx.strokeStyle=color;ctx.lineWidth=width;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(kneeX,kneeY);ctx.lineTo(endX,endY);ctx.stroke();
  }
  ctx.fillStyle='rgba(34,54,47,.22)';ctx.beginPath();ctx.ellipse(0,1,10,2.4,0,0,2*Math.PI);ctx.fill();
  for(const side of [-1,1]){
    const stride=side*pace,foot=side*2+stride*4,sole=-Math.max(0,-stride)*2;
    limb(side*2,-12,side*2+stride*2,-6,foot,sole-1,side<0?'#384452':'#253644',3.5);
    limb(foot,sole-2,foot,sole,foot+2.5,sole,'#49392c',2.8);
  }
  ctx.translate(0,-Math.abs(pace)*.65);
  const swing=pace*3;
  limb(1,-21,4-swing,-17,6-swing,-18,'#865147',3.5);
  ctx.fillStyle='#d26a45';ctx.strokeStyle='#543d36';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(-4,-23);ctx.quadraticCurveTo(0,-25,4,-22);
  ctx.lineTo(6,-11);ctx.quadraticCurveTo(0,-9,-6,-11);ctx.closePath();ctx.fill();ctx.stroke();
  limb(-2,-21,-4+swing,-16,-3+swing,-14,'#974b39',3.5);
  ctx.fillStyle='#f0bb8b';ctx.beginPath();ctx.arc(-3+swing,-13.7,1.7,0,2*Math.PI);ctx.fill();
  ctx.beginPath();ctx.ellipse(1,-27,4.8,5.6,0,0,2*Math.PI);ctx.fill();ctx.stroke();
  ctx.fillStyle='#393734';ctx.fillRect(3,-28,1.2,1.5);
  ctx.fillStyle='#f2c15b';ctx.beginPath();ctx.moveTo(-6,-29);
  ctx.quadraticCurveTo(-5,-36,1,-35);ctx.quadraticCurveTo(5,-35,6,-31);
  ctx.lineTo(8,-30);ctx.quadraticCurveTo(3,-27,-6,-29);ctx.fill();ctx.stroke();
  ctx.restore();
}
function fieldTask(box,m,finish){
  const wet=m.type==='wetRoad', red=m.type==='redFlash', rescue=m.type==='ambulance';
  const right=m.type==='rightPriority',dark=m.type==='darkSignal',amber=m.type==='amberFlash';
  const green=m.type==='greenConflict',bike=m.type==='bikeConflict';
  const turning=m.type==='oncomingTurn';
  const stopRequired=red||right||green;
  const label=turning?'對向車左轉':green?'綠燈・橫車接近':bike?'無號誌・機車接近':red?'閃紅燈':amber?'閃黃燈':rescue?'綠燈・緊急車輛':right?'無號誌・同級道路':'號誌故障・支線道';
  const canvas=roadCanvas(box,m.tip);
  if(!wet)box.classList.add('junction');
  const info=node('p',undefined,'road-info'), status=node('p'), controls=node('div',undefined,'drive');
  status.setAttribute('role','status');controls.style.gridTemplateColumns='repeat('+ (wet?2:3)+',1fr)';
  box.append(info,controls,status);
  const guide=approachCoach(status);
  const input=drivingInput(box);
  const reading=node('span');info.append(reading);
  const cameraMode=streetCameraControl(info,input,paint);
  let x,speed,time,eventStart,stopped,checked,tested,failed,last,slowed;
  function reset(){
    guide.reset();input.clear();slowed=false;x=green?244:44;speed=0;time=0;eventStart=green?0:null;stopped=false;checked=false;tested=false;failed=false;
    coachTip(status,m.tip);
  }
  for(const [label,codes] of [['煞車',['KeyS','ArrowDown']],['油門',['KeyW','ArrowUp']]]){
    const b=button(label,()=>{});controls.append(b);input.bind(b,codes);
  }
  if(!wet){
    const look=button('左右察看',()=>{});controls.prepend(look);
    input.bind(look,['KeyR'],()=>{
      if(failed)return;
      if(x<160){coachTip(status,'路口還很遠。接近停止線時再左右察看。');return;}
      if(turning&&(eventStart===null||time-eventStart<5.4)){coachTip(status,'對向車還在接近或轉彎。等它通過後再確認。');return;}
      if(green&&(!stopped||time<5.4)){coachTip(status,'橫向車接近中，保持煞車，通過後再確認。');return;}
      if(stopRequired&&!stopped){coachTip(status,right?'右方直行車有優先權。先在線前停讓，再察看車流。':'閃紅燈，先在停止線前停穩再察看。');return;}
      checked=true;coachTip(status,eventStart!==null&&time-eventStart<5.4?(right?'右方直行車仍接近路口。':rescue?'救護車正在通過。':'橫向車正接近，先讓它通過。'):'左右已確認，目前路口淨空。');
    });
  }
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function fail(reason){failed=true;input.clear();coachTip(status,reason+'　可重新起步再試。');}
  const line=270;
  function paint(){
    if(wet){
      drawStreetCamera(canvas,x,cameraMode(),{type:m.type,side:0,wetTime:time});
    }else{
      const elapsed=eventStart===null?null:time-eventStart;
      drawStreetCamera(canvas,x,cameraMode(),{type:m.type,side:0,junction:{
        line,time,elapsed,right:right||bike,dark,red,amber,rescue,green,bike,turning,
        hold:!checked || (stopRequired&&!stopped) || (elapsed!==null&&elapsed<5.4)
      }});
    }
    const front=x+23, rear=x-23;
    const distance=wet?(front<250?250-front:400-rear):line-front;
    const metric=wet?(front<250?'距積水':rear<=400?'距離開積水':'已離開積水'):label;
    reading.textContent=Math.round(speed*.45)+' km/h　'+metric+(distance>0?(wet?' ':'・距停止線 ')+Math.ceil(distance/8)+' m':'');
  }
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.04,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      const brake=input.has('煞車'),gas=input.has('油門');
      const oldSpeed=speed,oldX=x;time+=dt;
      speed=Math.max(0,Math.min(94,speed+(brake?-115:gas?42:-9)*dt));x+=speed*dt;
      if(wet){
        guide.update(speed,250-x-23,42,115,'積水');
        if(x+23>=250&&x-23<=400&&speed>42)fail('車速太快，車輪把積水濺到路邊。提早收油再靠近行人。');
        if(!failed&&x-23>400&&brake&&oldSpeed>3)tested=true;
        if(!failed&&x>424&&!tested)coachTip(status,'四輪已離開積水，行進中輕點煞車確認作用。');
      }else{
        if(eventStart===null&&x>=145){eventStart=time;coachTip(status,rescue?'救護車正從左側接近，保持路口通暢。':'接近路口，留意兩側來車。');}
        const yielding=eventStart!==null&&time-eventStart<5.4;
        if(!stopped && (stopRequired || yielding))guide.update(speed,line-x-23,0,115,'停止線');
        else if(amber&&!yielding)guide.update(speed,line-x-23,45,115,'路口');
        if(x>=160&&x+23<=line&&speed===0&&(!green||brake))stopped=true;
        if((bike||turning)&&eventStart!==null&&speed<oldSpeed&&speed<=45&&x+23<=line)slowed=true;
        if(oldX+23<=line&&x+23>line){
          if(green&&!stopped)fail('橫向車仍快速接近，先踩煞車並保持停車');
          else if(turning&&(!slowed||speed>45))fail('對向車進路口時，先減速並確認它已通過');
          else if(bike&&(!slowed||speed>45))fail('機車接近時要先收油減速，慢速確認路口');
          else if(stopRequired&&!stopped)fail(right?'兩車同為直行，右方車優先。請先在線前停讓。':'車頭越線前沒有完全停穩。下次提早踩煞車，停在線前再左右察看。');
          else if(!checked)fail('進路口前尚未確認左右車流。接近路口時按「左右察看」確認來車。');
          else if(time-eventStart<5.4)fail(rescue?'救護車還在接近路口，需要先讓它通過。':'橫向車還在通過，現在進入會交會。');
          else if(amber&&speed>45)fail('以過高的速度進入閃黃燈路口。提早減速。');
        }
      }
      if(!failed&&x>=600){
        if(wet&&!tested)fail('已離開積水，還沒確認煞車作用。等四輪離開水面，行進中輕點煞車。');
        else{finish();return;}
      }
    }
    paint();requestAnimationFrame(tick);
  }
  box.tabIndex=0;box.focus();reset();requestAnimationFrame(tick);
}

for(const [id,title,rear,extra] of [
  [1098,'右前車打燈切入',false,[830,851]],
  [1093,'右鏡裡的方向燈',true,[]]
])missions.push({title,type:'mergeHazard',ids:[id,...extra],rear,
  tip:rear?'右側照後鏡出現一輛接近的車。注意它的方向燈，鬆開油門讓出空間。':'右前方有車接近車道線。觀察方向燈與車距，及早收油以保留空間。',
  lesson:'看見鄰車打燈準備變換車道，主動收油減速並確認安全間距，待其安全匯入再跟上。'});
function mergeHazardTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),reading=node('span'),drive=node('div',undefined,'drive'),hint=node('p');
  info.append(reading);hint.setAttribute('role','status');box.append(info,drive,hint);
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint);
  let time,speed,gap,travel,seen,failed,started,released,last;
  const cue=2;
  function reset(){
    time=0;speed=60;gap=m.rear?-12:17;travel=0;seen=false;failed=false;started=false;released=false;input.clear();
    coachTip(hint,'按住油門以 60 km/h 巡航。'+m.tip);paint();
  }
  for(const [name,key] of [['油門','KeyW'],['煞車','KeyS'],[m.rear?'看右側照後鏡':'觀察鄰車','KeyR']]){
    const b=button(name,()=>{});drive.append(b);
    input.bind(b,[key],key==='KeyR'?()=>{
      if(failed)return;
      seen=time>=cue;
      coachTip(hint,seen?'鄰車左方向燈正閃爍，準備進入你的車道。留出足夠空間。':'鄰車還沒打燈，繼續留意。');
    }:undefined);
  }
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function paint(){
    const phase=Math.max(0,Math.min(1,(time-(m.rear?7:4))/3));
    const flash=time>=cue&&phase<1&&Math.floor(time*3)%2===0;
    drawStreetCamera(canvas,50+travel*2,camera(),{type:m.type,side:0,merge:{gap,y:215-phase*62,flash}});
    if(m.rear&&gap<2){
      const ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight;
      ctx.save();const mw=Math.min(w*.35,145),mh=mw*.43,mx=w-mw-9,my=h*.08;
      ctx.fillStyle='#243c40';ctx.fillRect(mx-3,my-3,mw+6,mh+6);
      ctx.fillStyle='#bbd5d7';ctx.fillRect(mx,my,mw,mh*.46);ctx.fillStyle='#586663';ctx.fillRect(mx,my+mh*.46,mw,mh*.54);
      const sz=mw*(.16+.13*Math.max(0,1+gap/20)),cx=mx+mw*.57,cy=my+mh*.73;
      ctx.fillStyle='#527e88';ctx.fillRect(cx-sz/2,cy-sz*.62,sz,sz*.62);ctx.fillStyle='#2b4249';ctx.fillRect(cx-sz*.36,cy-sz*.53,sz*.72,sz*.23);
      ctx.fillStyle=flash?'#ffd85c':'#ede8c5';ctx.fillRect(cx+sz*.25,cy-sz*.23,sz*.19,sz*.13);
      ctx.fillStyle='#fff';ctx.font='12px sans-serif';ctx.fillText('右鏡',mx+4,my+13);ctx.restore();
    }
    reading.textContent=Math.round(speed)+' km/h　鄰車'+(gap<0?'在側後方':'在前方')+' '+Math.round(Math.abs(gap))+' m';
  }
  function fail(text){failed=true;input.clear();coachTip(hint,text+'。可重新起步再試。');}
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      const gas=input.has('油門'),brake=input.has('煞車');
      if(gas)started=true;
      if(started){
        time+=dt;speed=Math.max(0,Math.min(60,speed+(brake?-11:gas?4:-3)*dt));travel+=speed*dt/3.6;
        const other=m.rear?(time<6?76:57):53;gap+=(other-speed)*dt/3.6;
        if(time>=cue&&time-dt<cue)coachTip(hint,m.rear?'右鏡中有車快速接近，察看它的方向燈。':'右前車已打左方向燈，觀察距離並提早收油。');
        if(time>=cue&&seen&&!gas&&speed<=56)released=true;
        const end=m.rear?10:7;
        if(time>=end){
          if(!seen||!released||gap<12)fail('鄰車已匯入。請在閃燈時觀察並減速，本次演練目標是留下至少 12 m 空間');
          else{finish();return;}
        }
      }
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}

function blindSpotTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),hint=node('p'),drive=node('div',undefined,'drive');
  const reading=node('span');info.append(reading);box.append(info,drive,hint);hint.setAttribute('role','status');
  const input=drivingInput(box),camera=streetCameraControl(info,input,draw);
  let edge,seen=false,elapsed=0,travel=0,last,cursor={x:.5,y:.5};
  function draw(){
    edge=drawStreetCamera(canvas,166+travel,camera(),{side:0,type:m.type,finished:!seen||elapsed<4,blind:{elapsed}});
    if(!edge)return;
    const ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight;
    if(!seen){
      const x=cursor.x*w,y=cursor.y*h;
      ctx.save();ctx.lineWidth=2;ctx.strokeStyle='#162d31';ctx.beginPath();ctx.arc(x,y,10,0,2*Math.PI);ctx.stroke();
      ctx.strokeStyle='#fff5c5';ctx.beginPath();ctx.moveTo(x-11,y);ctx.lineTo(x+11,y);ctx.moveTo(x,y-11);ctx.lineTo(x,y+11);ctx.stroke();ctx.restore();
    }
    reading.textContent=seen?(elapsed<4?'觀察遮蔽處來車':'路口視線已恢復'):'停車觀察　標記視線遮蔽處';
  }
  function mark(){
    if(seen||!edge)return;
    if(Math.hypot(cursor.x*canvas.clientWidth-edge.x,cursor.y*canvas.clientHeight-edge.y)>edge.r){
      coachTip(hint,'再看看對向車身遮住的街口。來車可能從哪一側露出？');return;
    }
    seen=true;coachTip(hint,'已找到對向車後方的遮蔽處。有機車從車後駛出，等它通過。');
  }
  canvas.onpointerdown=e=>{const r=canvas.getBoundingClientRect();cursor={x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};mark();draw();};
  canvas.tabIndex=0;canvas.setAttribute('aria-label','路口視線標記，方向鍵移動準星，空白鍵標記');
  canvas.onkeydown=e=>{
    if(e.code==='Space'){e.preventDefault();mark();return;}
    const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code];
    if(step){e.preventDefault();cursor.x=Math.max(0,Math.min(1,cursor.x+step[0]*.025));cursor.y=Math.max(0,Math.min(1,cursor.y+step[1]*.025));draw();}
  };
  const gas=button('前進',()=>{});drive.append(gas);input.bind(gas,['KeyW']);
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!document.hidden){
      if(seen)elapsed=Math.min(6,elapsed+dt);
      if(input.has('前進')){
        if(!seen||elapsed<4){input.clear();coachTip(hint,seen?'機車仍在穿越，等路口清空後再起步。':'視線仍受遮蔽，先標記可能出現車輛的位置。');}
        else if((travel+=65*dt)>200){finish();return;}
      }
      if(seen&&elapsed>=4&&elapsed-dt<4)coachTip(hint,'機車已通過。確認路口清空後，按住前進。');
    }
    draw();requestAnimationFrame(tick);
  }
  coachTip(hint,m.tip);draw();canvas.focus();requestAnimationFrame(tick);
}

function openRailTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),reading=node('span'),drive=node('div',undefined,'drive'),hint=node('p');
  info.append(reading);hint.setAttribute('role','status');box.append(info,drive,hint);
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint);
  const rail=459;let front,speed,failed,last;const checks=new Set();
  const gap=()=>(rail-front)/8;
  function reset(){front=230;speed=0;failed=false;checks.clear();input.clear();coachTip(hint,m.tip);}
  for(const [label,key,arrow] of [['煞車','KeyS','ArrowDown'],['油門','KeyW','ArrowUp']]){
    const b=button(label,()=>{});drive.append(b);input.bind(b,[key,arrow]);
  }
  for(const [label,key] of [['看聽左側','KeyQ'],['看聽右側','KeyE']]){
    const b=button(label,()=>{});drive.append(b);input.bind(b,[key],()=>{
      if(failed)return;
      if(speed!==0||gap()<3||gap()>6){coachTip(hint,'車頭距軌道 '+gap().toFixed(1)+' 公尺。請在 3～6 公尺處完全停車後，再看聽兩側。');return;}
      checks.add(label);coachTip(hint,checks.size===2?'兩端都沒有列車。保持低速一次通過軌道。':label.slice(-2)+'沒有列車聲，也沒有列車接近。再確認另一側。');
    });
  }
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function paint(){
    drawStreetCamera(canvas,front-23,camera(),{type:m.type,side:0,crossing:{rail:true,limit:rail-24,elapsed:0,active:checks.size!==2,duration:1}});
    reading.textContent=(speed*.45).toFixed(1)+' km/h　距鋼軌 '+Math.max(0,gap()).toFixed(1)+' m　已確認 '+checks.size+' / 2 側';
  }
  function fail(text){failed=true;input.clear();coachTip(hint,text+'。可重新起步。');}
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      speed=Math.max(0,Math.min(82,speed+(input.has('煞車')?-95:input.has('油門')?30:-12)*dt));front+=speed*dt;
      if(checks.size===1&&speed>0)checks.clear();
      if(front>=348&&front<550&&speed*.45>15)fail('通過鐵道標誌時車速超過 15 km/h');
      else if(gap()<3&&checks.size!==2)fail('太接近鋼軌，尚未在指定距離停妥並確認兩側');
      else if(front>=550){finish();return;}
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}

const speedRoutes=[
  ['沒有速限牌的三條路',[483,710,741,787,821],[
    ['有分向線的一般郊區道路','normal',50,63],['設快慢車道分隔線的慢車道','slow',40,53],['沒有車道線、分向線或分向限制線的巷道','unmarked',30,43]]],
  ['國道主線接匝道',[380,385,724,773],[
    ['主線前方的圓形速限牌','main',80,94],['出口匝道的新速限牌','ramp',40,58]]],
  ['工程縮道的兩面速限牌',[824],[
    ['第一段工程區','works',50,63],['第二段工程區','works',30,45]]]
];
for(const [title,ids,segments] of speedRoutes)missions.push({title,type:'speedZone',ids,segments,tip:'觀察下一段的標誌、標線和剩餘距離。進入前收油或踩煞車，並維持合規速度直到出口。',lesson:segments.map(([name,,max])=>name+' '+max+' km/h').join('、')+'。'});
function speedZoneTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),reading=node('span'),pedals=node('div',undefined,'drive'),hint=node('p');
  info.append(reading);hint.setAttribute('role','status');box.append(info,pedals,hint);
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint);
  let index=0,distance,speed,started,failed,last,approached;
  const segment=()=>m.segments[index],entry=65,exit=125;
  function reset(){
    distance=0;speed=segment()[3];started=false;failed=false;approached=false;input.clear();
    coachTip(hint,'前方是'+segment()[0]+'。按「進入接近段」開始。');
  }
  function signed(){return ['main','ramp','works'].includes(segment()[1]);}
  for(const [label,key,fn] of [['進入接近段','KeyR',()=>{if(failed||started)return;started=true;coachTip(hint,signed()?'觀察路旁速限牌，再決定何時收油。':'這一段沒有速限牌，依道路標線選擇適用的最高車速。');}],['油門','KeyW'],['煞車','KeyS']]){
    const b=button(label,()=>{});pedals.append(b);input.bind(b,[key],fn);
  }
  const retry=button('重試目前路段',reset);retry.className='reset-drive';box.append(retry);
  function paint(){
    const [name,kind,max]=segment();
    drawStreetCamera(canvas,270-23+(distance-entry)*3,camera(),{type:m.type,side:0,zone:{kind,max,signed:signed()}});
    const next=distance<entry?'距入口 '+Math.ceil(entry-distance):'距出口 '+Math.max(0,Math.ceil(exit-distance));
    reading.textContent=(index+1)+' / '+m.segments.length+'　'+name+'　'+Math.ceil(speed)+' km/h　'+next+' m';
  }
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(started&&!failed&&!document.hidden){
      speed=Math.max(0,Math.min(130,speed+(input.has('煞車')?-15:input.has('油門')?8:-1.5)*dt));distance+=speed*dt/3.6;
      const max=segment()[2];
      if(distance<entry&&!approached&&distance>=entry-35&&speed>max){approached=true;coachTip(hint,'距入口 '+Math.ceil(entry-distance)+' 公尺，目前 '+Math.ceil(speed)+' km/h。請現在減速。');}
      if(distance>=entry&&speed>max){failed=true;input.clear();coachTip(hint,'本段最高 '+max+' km/h，你以 '+Math.ceil(speed)+' km/h 行駛。重試時提早減速。');}
      else if(distance>=exit){
        if(index+1===m.segments.length){finish();return;}
        index++;reset();
      }
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}

missions.push({title:'國道前方的緩撞車',type:'roadworks',ids:[4,5,12,156,201,313,410,420,421,423,424,624,157,301],tip:'這輛車開著 ACC 與車道維持。觀察前方的靜止工程車，接手控制、打燈確認鄰車道，再減速靠左通過施工區。',lesson:'駕駛輔助可能無法及時辨識靜止工程車。駕駛要持續監督、主動接手，依錐筒與速限導引通過。'});
function roadworksTask(box,m,finish){
  box.classList.add('works-drive');
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),reading=node('span'),pedals=node('div',undefined,'drive'),hint=node('p');
  hint.setAttribute('role','status');info.append(reading);box.append(info,pedals,hint);
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint);
  let x,speed,lane,time,manual,signal,clear,failed,started,last;
  function reset(){
    x=40;speed=58;lane=1;time=0;manual=false;signal=false;clear=false;failed=false;started=false;input.clear();
    lamp.setAttribute('aria-pressed','false');coachTip(hint,m.tip);
  }
  function tool(label,key,fn){
    const b=button(label,()=>{});pedals.append(b);input.bind(b,[key],fn);return b;
  }
  tool('進入路段','KeyI',()=>{if(failed||started)return;started=true;coachTip(hint,'前方黃色緩撞裝置保護施工人員，右車道已封閉。請接手方向盤，提早避開工區。');});
  tool('接手方向盤','KeyT',()=>{if(failed)return;started=true;manual=true;coachTip(hint,'已手動控制。左方向燈、照鏡確認、減速，再向左換道。');});
  const lamp=tool('左方向燈','KeyQ',()=>{
    if(failed)return;signal=!signal;lamp.setAttribute('aria-pressed',String(signal));if(!signal)clear=false;
  });
  tool('照鏡看死角','KeyR',()=>{
    if(failed)return;
    clear=manual&&signal;coachTip(hint,clear?'左後方沒有來車。保持方向燈，提早向左換道。':'先接手並顯示左方向燈，再確認相鄰車道。');
  });
  for(const [label,key] of [['向左','KeyA'],['向右','KeyD'],['煞車','KeyS'],['油門','KeyW']])tool(label,key);
  const tilt=tiltSteering(box,pedals,hint);
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function fail(text){failed=true;input.clear();coachTip(hint,text+'。重試時請在錐筒前完成準備。');}
  function paint(){
    drawStreetCamera(canvas,x,camera(),{type:m.type,side:signal?-1:0,lit:signal&&Math.floor(time*3)%2===0,
      fork:{lane,gate:300},works:{time}});
    reading.textContent=Math.ceil(speed)+' km/h　'+(manual?'手動':'駕駛輔助中')+'　'+(x<280?'距施工區 '+Math.ceil((280-x)/3)+' m':'施工區・限速 40');
  }
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(started&&!failed&&!document.hidden){
      time+=dt;
      if(manual){
        speed=Math.max(0,Math.min(80,speed+(input.has('煞車')?-14:input.has('油門')?7:-1.8)*dt));
        const steer=Number(input.has('向右'))-Number(input.has('向左'))||tilt();
        const next=Math.max(-1,Math.min(1,lane+steer*dt*Math.min(1,speed/8)));
        if(lane>-.8&&next<lane&&(!signal||!clear))fail('開始換道前，要先顯示方向燈並察看左側死角');
        else lane=next;
      }
      x+=speed*dt/3.6*3;
      if(!failed&&x>=280&&(!manual||lane>-.8||speed>40))fail(!manual?'系統仍循原車道接近工程車，未及時接手':lane>-.8?'施工區已封閉右車道':'進施工區時仍超過公告速限 40 km/h');
      else if(!failed&&x>=530){finish();return;}
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}

for(const [dark,title,ids] of [
  [false,'輕軌路口的閃光',[150,537,566,567]],
  [true,'輕軌號誌故障',[565]]
]){
  missions.push({title,type:'tramCross',dark,ids,
    tip:dark?'聲光號誌故障，現場無人指揮。停在線前，看、聽兩側。':'前方輕軌路口亮起警示。停在停止線前，待列車通過再看、聽兩側。',
    lesson:'在線前停妥、確認兩側都安全後，一次駛離軌道區。'});
}
function tramCrossTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),reading=node('span');
  const controls=node('div',undefined,'drive'),status=node('p');
  status.setAttribute('role','status');info.append(reading);box.append(info,controls,status);
  const keys=drivingInput(box),guide=approachCoach(status),checked=new Set();
  let x,speed,elapsed,previous,failed,released;
  const camera=streetCameraControl(info,keys,render);
  function reset(){
    x=48;speed=0;elapsed=0;failed=false;released=false;checked.clear();keys.clear();guide.reset();
    coachTip(status,m.tip);render();
  }
  function scan(side){
    if(failed)return;
    if(speed>0||x<337||x+23>427){coachTip(status,'請先在線前觀察區停穩，再看、聽兩側。');return;}
    if(elapsed<7){coachTip(status,'列車還在接近或通過，保持停車。');return;}
    checked.add(side);released=checked.size===2;
    coachTip(status,released?'兩側已確認，現在一次駛過軌道。':side+'側淨空，再確認另一側。');
  }
  for(const [name,code,arrow] of [['煞車','KeyS','ArrowDown'],['油門','KeyW','ArrowUp']]){
    const b=node('button',name);controls.append(b);keys.bind(b,[code,arrow]);
  }
  for(const [side,code] of [['左','KeyQ'],['右','KeyE']]){
    const b=node('button','看聽'+side+'側');controls.append(b);keys.bind(b,[code],()=>scan(side));
  }
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function render(){
    if(!Number.isFinite(x))return;
    drawStreetCamera(canvas,x,camera(),{type:'tramCross',side:0,crossing:{rail:true,limit:427,elapsed,active:elapsed<7,dark:m.dark,duration:7}});
    const dist=Math.max(0,Math.round((404-x)/8));
    reading.textContent=Math.round(speed*.45)+' km/h　'+(x<=404?'距停止線 '+dist+' m':'軌道區')+'　'+(m.dark?'號誌故障':elapsed<7?'警示閃爍':'警示解除');
  }
  function fail(message){failed=true;keys.clear();coachTip(status,message);}
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.max(0,Math.min(.04,(t-(previous??t))/1000));previous=t;
    if(!failed&&!document.hidden){
      speed=Math.max(0,Math.min(80,speed+(keys.has('煞車')?-123:keys.has('油門')?40:-9)*dt));
      x+=speed*dt;if(x>=274)elapsed+=dt;
      if(!released&&speed>0)guide.update(speed,404-x,0,123,'輕軌停止線');
      if(!released&&x>404)fail('車頭越過停止線。請在線前停妥，等列車通過並確認左右兩側。');
      else if(released&&speed===0&&x>427&&x<532)fail('車身仍在軌道區內。確認出口淨空再一口氣通過。');
      else if(!released&&speed===0&&x>=337&&elapsed>=7&&!checked.size)coachTip(status,'列車已離開，保持停車，看、聽左右兩側。');
      render();
      if(x>=605&&!failed){keys.clear();finish();return;}
    }
    requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}

const signalCourses=[
  {title:'紅燈下慢慢走的行人',walker:true,ids:[473,507,1089],tip:'紅燈前有人正在走枕木紋穿越道。車頭與穿越道留足三公尺，直到綠燈且行人完全通過。'},
  {title:'車少的無號誌穿越道',quiet:true,ids:[474,479],tip:'穿越道上暫時沒有人。接近時收油，降低速度，觀察兩側後慢行通過。本關練習目標為 20 km/h 以下。'},
  {title:'無號誌斑馬紋上有人',zebra:true,ids:[539,557],tip:'前方有人正在穿越斑馬紋。提早減速、暫停讓行，等人走到路側再起步。'},
  {title:'回堵路口的下一次綠燈',ids:[199,318,486,547,775],queue:true,tip:'接近時號誌將變黃。讓整輛車停在線前，綠燈後還要看出口是否有位置。'},
  {title:'車身過線後才轉黃',ids:[487,489,521,552],past:true,tip:'前方綠燈，出口淨空。注意車身和停止線的位置；已通過停止線才轉黃時，要平穩駛離路口。'},
  {title:'紅燈前的枕木紋',ids:[488,490,502,530],tip:'前方紅燈。找出穿越道前的停止線，讓整輛車停在線後，待綠燈再通過。'}
];
for(const job of signalCourses)missions.push({...job,type:'signalCourse',lesson:job.tip});
function signalCourse(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),reading=node('span'),controls=node('div',undefined,'drive'),hint=node('p');
  info.append(reading);box.append(info,controls,hint);hint.setAttribute('role','status');
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint),guide=approachCoach(hint);
  for(const [name,key] of [['煞車','KeyS'],['油門','KeyW']]){
    const b=node('button',name);controls.append(b);input.bind(b,[key]);
  }
  let x,v,elapsed,last,failed,stopped,slowed;
  const line=300;
  function reset(){x=45;v=0;elapsed=null;failed=false;stopped=false;slowed=false;input.clear();guide.reset();coachTip(hint,m.tip);paint();}
  function light(){
    if(m.quiet||m.zebra)return '無號誌';
    if(m.past)return x<line+23?'綠':x<line+92?'黃':'紅';
    if(elapsed===null)return m.queue?'綠':'紅';
    if(m.queue&&elapsed<2)return '黃';
    return elapsed>=8?'綠':'紅';
  }
  function lead(){return m.queue?line+148+Math.max(0,(elapsed??0)-9)*27:1000;}
  function blocked(){return lead()-22-(line+110)<44;}
  function paint(){
    if(!Number.isFinite(x))return;
    const color=light(),ped=m.walker||m.zebra;drawStreetCamera(canvas,x,camera(),{type:m.type,side:0,junction:{signalCourse:true,line,color,zebra:m.zebra,person:ped?Math.max(54,190-(elapsed??0)*12):null,lead:m.queue?lead():null,hold:!m.past&&(color!=='綠'||blocked())}});
    reading.textContent=Math.round(v*.45)+' km/h　'+(color==='無號誌'?color:color+'燈')+'　'+(x+17<line?'距停止線 '+Math.ceil((line-x-17)/8)+' m':x-22<=line?'車身通過停止線中':'已過停止線')+(m.queue&&color==='綠'&&blocked()?'　出口回堵':'');
  }
  function fail(msg){failed=true;input.clear();coachTip(hint,msg+'。請重新起步。');}
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      const previousSpeed=v;
      v=Math.max(0,Math.min(80,v+(input.has('煞車')?-115:input.has('油門')?38:-9)*dt));x+=v*dt;
      if(!m.past&&x>=114){
        if(elapsed===null)coachTip(hint,m.walker||m.zebra||m.quiet?m.tip:m.queue?'黃燈亮起，出口正在回堵。提早收油，在停止線前停穩。':'紅燈，前方是枕木紋穿越道。在停止線前停妥。');
        elapsed=(elapsed??0)+dt;
      }
      if(elapsed!==null&&v<previousSpeed&&v*.45<=20&&x+17<line)slowed=true;
      if(m.quiet){
        if(x+17>=line-12&&x<line+45&&(!slowed||v*.45>20))fail('接近無號誌穿越道時，請提早減速並慢行通過');
      }else if(m.walker||m.zebra){
        const remaining=line+5-x-17,clear=elapsed!==null&&elapsed>=11.4;
        if(elapsed!==null&&!clear){
          guide.update(v,remaining-24,0,115,'行人停讓位置');
          if(v===0&&remaining>=24&&remaining<=104)stopped=true;
        }
        if(remaining<24&&(!stopped||!clear||m.walker&&light()!=='綠'))fail('穿越道尚未淨空或未在三公尺外停妥');
        else if(stopped&&clear)coachTip(hint,'行人已到另一側，確認安全後起步。');
      }else if(m.past){
        if(x-22>=line&&x<line+110&&v===0)fail('車身已越過停止線才轉黃，出口仍然淨空。請繼續駛離路口');
      }else{
        if(elapsed!==null&&light()!=='綠'){
          guide.update(v,line-x-17,0,115,'停止線');
          if(x>=line-115&&x+17<=line&&v===0)stopped=true;
        }
        if(x+17>line&&(!stopped||light()!=='綠'||blocked()))fail(light()==='綠'&&blocked()?'雖是綠燈，出口還放不下整輛車':'車頭越過停止線前，必須先停妥並等候綠燈');
        else if(stopped&&light()==='綠')coachTip(hint,blocked()?'綠燈已亮，前車仍堵在出口，保持停等。':'出口已淨空。確認路況後起步。');
      }
      if(!failed&&x>500){input.clear();finish();return;}
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}
