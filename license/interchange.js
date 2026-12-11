const interchangeDrills=[
  {title:'從加速車道匯入車流',enter:true,ids:[726,730,807,809,945],tip:'在右側加速車道逐漸加速，打左方向燈，察看左後方及前車。等主線出現空檔，再匯入外側車道。'},
  {title:'跟前車駛出交流道',ids:[227,714,716,750,777,810,709,387],tip:'你在主線外側車道。打右方向燈，從開口進減速車道，跟在前車後面減速駛離。'},
  {title:'動力下降後的最近出口',weak:true,ids:[806],tip:'動力下降，車輛無法達到 60 km/h。保持在右側，打燈使用最近的減速車道駛離國道。'}
];
for(const job of interchangeDrills)missions.push({...job,type:'interchange',lesson:job.tip});
function interchangeOffset(s){
  return 191+Math.max(0,s-420)*.23;
}
function interchangeGround(state,poly){
  for(let s=0;s<800;s+=12){
    const t=s+12,a=interchangeOffset(s),b=interchangeOffset(t);
    const band=(y,z,yy,zz,color)=>poly([[s,y],[t,yy],[t,zz],[s,z]],color);
    band(63,175,63,175,'#4b6064');band(65,66,65,66,'#efd272');
    if(s%36!==0){band(112,114,112,114,'#eeeddd');}
    band(a-17,a+20,b-17,b+20,'#4b6064');band(a+17,a+18,b+17,b+18,'#f3eedd');
    if(s<168||s>420||s%36!==0)band(174,176,174,176,'#f3eedd');
    if(s%36===0){
      const f=Math.min(1,Math.max(0,(s-220)/140));
      const y=state.enter?a+(152-a)*f:152+(a-152)*f;
      poly([[s+6,y],[s-3,y-6],[s-6,y-6],[s,y],[s-6,y+6],[s-3,y+6]],'#7fe2d0');
    }
  }
}
function interchangeTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),out=node('span'),drive=node('div',undefined,'drive'),hint=node('p');
  info.append(out);box.append(info,drive,hint);hint.setAttribute('role','status');box.classList.add('works-drive');
  const keys=drivingInput(box),camera=streetCameraControl(info,keys,paint);
  let x,y,v,other,signal,checked,failed,started,last,clock,crossed;
  function reset(){
    x=50;y=m.enter?191:152;v=m.enter?40:m.weak?53:86;other=m.enter?-30:225;clock=0;
    signal=false;checked=false;failed=false;started=false;crossed=false;keys.clear();coachTip(hint,m.tip+'　輕點油門接手行駛。');paint();
  }
  function control(label,key,fn){
    const b=node('button',label);drive.append(b);keys.bind(b,[key],fn);return b;
  }
  for(const [label,key] of [['向左','KeyA'],['向右','KeyD'],['煞車','KeyS'],['油門','KeyW']])control(label,key);
  const lamp=control(m.enter?'左方向燈':'右方向燈',m.enter?'KeyQ':'KeyE',()=>{if(!failed){signal=!signal;paint();}});
  const tilt=tiltSteering(box,drive,hint);
  if(m.enter)control('照鏡並看左後方','KeyR',()=>{
    if(failed)return;
    checked=signal&&other-x>68;
    coachTip(hint,checked?'左後方已淨空，前方也有空間。確認速度後匯入。':!signal?'先打左方向燈再察看車流。':'左側車正在接近或並行，保持加速車道，讓它先通過。');
  });
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function fail(msg){failed=true;keys.clear();coachTip(hint,msg+'。請重新起步。');}
  function paint(){
    if(!Number.isFinite(x))return;
    drawStreetCamera(canvas,x,camera(),{type:m.type,side:m.enter?-1:1,lit:signal&&Math.floor(clock*3)%2===0,grip:{pose:[x,y,0],ramp:true,enter:m.enter,other}});
    const lane=y<175?'外側主線':m.enter?'加速車道':'減速車道';
    out.textContent=Math.round(v)+' km/h　'+lane+'　'+(x<168?'距開口 '+Math.ceil((168-x)/4)+' m':x<420?'開口剩 '+Math.ceil((420-x)/4)+' m':'已過開口');
    lamp.setAttribute('aria-pressed',signal);
  }
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      const gas=keys.has('油門'),brake=keys.has('煞車');
      if(gas)started=true;
      if(started){
        clock+=dt;const prev=x;
        v=Math.max(0,Math.min(m.weak?54:100,v+(brake?-20:gas?10:-1.3)*dt));x+=v*dt*.64;
        other+=dt*(m.enter?86:31);
        const steering=Number(keys.has('向右'))-Number(keys.has('向左'))||tilt();
        if(!m.enter&&crossed&&y>175)y+=interchangeOffset(x)-interchangeOffset(prev);
        y+=steering*Math.min(29,v*.8)*dt;
        const moved=m.enter?y<175:y>=175;
        if(!crossed&&moved){
          if(x<168||x>420)fail('只能從虛線開口進出');
          else if(!signal)fail('變換車道前須顯示方向燈');
          else if(m.enter&&(!checked||other-x<=68))fail('側後方或前方安全距離未確認');
          else if(m.enter&&v<65)fail('尚未在加速車道提速至本關匯流目標 65 km/h');
          else{crossed=true;coachTip(hint,m.enter?'已匯入，回正方向、保持車距。':'已進減速車道。保持次序，在出口前逐漸降至本關目標 50 km/h 以下。');}
        }
        if(!failed){
          if(!m.enter&&x+44>=other&&y>172)fail('無法在減速車道超越前車，請保留車距');
          else if(y<124||y>interchangeOffset(x)+15||crossed&&!moved)fail('請循路面箭頭保持在目標車道');
          else if(x>420&&(!crossed||!m.enter&&v>50))fail(!crossed?'已錯過車道開口':'匝道入口速度過高，請提前逐漸減速');
          else if(x>590){keys.clear();finish();return;}
        }
      }
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}

const lanePatrols=[
 {title:'七十五公里的外側巡航',slow:true,ids:[381,729,790,943],tip:'本段最高速限 100 km/h。你的車只能維持約 75 km/h，內側有車準備超越。打燈察看，安全移入外側車道。'},
 {title:'內側超車道的流速',fast:true,ids:[83,390,735],tip:'晴天國道限速 100。先駛在外側，等後方快車通過，安全進入最內側車道，以路段容許最高速率行進，保持車流暢通。'},
 {title:'外側車道上的機車',bike:true,ids:[944,782,700],tip:'你和前方機車原在同一車道。教練指定這次要超車，請確認內側空間，從左邊超越，別從外側或慢車道搶過。'},
 {title:'市區穩定車道送件',city:true,ids:[10,13,58,586,695,698,791],tip:'多車道路段，車隊流速正常，內外側都有合法行駛空間。這趟可任選一條；保持安全間隔，避免頻繁變換車道逼迫前車。'}
];
for(const m of lanePatrols)missions.push({...m,type:'lanePatrol',lesson:m.tip});
function lanePatrol(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),out=node('span'),controls=node('div',undefined,'drive'),hint=node('p');
  box.classList.add('works-drive');info.append(out);box.append(info,controls,hint);hint.setAttribute('role','status');
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint);
  let x,y,v,other,lead,signal,checked,last,clock,started,failed,lane,changes,stable,cruise;
  function reset(){
    x=40;y=m.slow?128:171;lane=y<149?0:1;v=m.city?40:m.bike?45:m.slow?75:86;other=-40;lead=156;
    signal=0;checked=false;clock=0;started=false;failed=false;changes=0;stable=0;cruise=false;input.clear();coachTip(hint,m.tip+'　輕點油門接手。');
  }
  function bind(name,key,fn){const b=node('button',name);controls.append(b);input.bind(b,[key],fn);return b;}
  for(const [name,key] of [['向左','KeyA'],['向右','KeyD'],['煞車','KeyS'],['油門','KeyW']])bind(name,key);
  const lamps=[-1,1].map(d=>bind(d<0?'左方向燈':'右方向燈',d<0?'KeyQ':'KeyE',()=>{
    if(!failed){signal=signal===d?0:d;checked=false;paint();}
  }));
  bind('察看相鄰車道','KeyR',()=>{
    checked=signal!==0&&Math.abs(other-x)>48;
    coachTip(hint,checked?'相鄰車道目前有空間，確認間隔後再換道。':'側後方仍有車或尚未打燈，先保持原車道。');
  });
  if(m.fast)bind('定速 100','KeyJ',()=>{
    if(v>=95&&lane===0&&!failed){cruise=true;coachTip(hint,'已設定 100 km/h，踏煞車即可解除。');}
    else coachTip(hint,'先安全匯入內側並接近目標車速，再設定巡航。');
  });
  const tilt=tiltSteering(box,controls,hint);
  function fail(s){failed=true;input.clear();coachTip(hint,s+'。請重新起步。');}
  function paint(){
    const path=x%800;
    drawStreetCamera(canvas,path,camera(),{type:m.type,side:signal,lit:signal&&Math.floor(clock*3)%2===0,grip:{pose:[path,y,0],patrol:true,goal:m.slow?171:m.city?y:128,other:path+other-x,otherY:m.slow?171:128,lead:path+lead-x,bike:m.bike,city:m.city}});
    out.textContent=Math.round(v)+' km/h　'+(lane?'外側車道':'內側車道')+'　速限 '+(m.city||m.bike?60:100)+' km/h';
    lamps.forEach((b,i)=>b.setAttribute('aria-pressed',signal===(i?1:-1)));
  }
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      const gas=input.has('油門'),brake=input.has('煞車');if(gas)started=true;
      if(started){
        clock+=dt;if(brake||gas)cruise=false;v=cruise?Math.min(100,v+4*dt):Math.max(0,Math.min(m.slow?76:115,v+(brake?-16:gas?6:-1.3)*dt));x+=v*dt*.57;
        other+=dt*(m.city||m.bike?51:73);lead+=dt*(m.bike?16:m.city?24:55);
        y+=(Number(input.has('向右'))-Number(input.has('向左'))||tilt())*Math.min(23,v)*dt;
        const next=y<149?0:1,limit=m.city||m.bike?60:100;
        if(y<110||y>191)fail('車身跨出可行車道');
        else if(v>limit+.01)fail('不得為了維持車流或競駛超出速限');
        else if(next!==lane){
          if(signal!==(next?1:-1)||!checked||Math.abs(other-x)<45)fail('換道前須打對方向燈、察看前後並保留安全距離');
          else{changes++;lane=next;checked=false;if(changes>1)fail('本段沒有再換道的需要，反覆穿插會影響其他車流');}
        }else if(lane===1&&Math.abs(lead-x)<35)fail('同車道車距不足，不可迫近或從右方擠過');
        else if(m.slow&&x>330&&lane===0)fail('慢速車持續佔用內側，請安全移回外側');
        else{
          const ok=m.city?v>=26:m.slow?lane===1&&v>=65:m.bike?lane===0&&x-lead>45:lane===0&&Math.round(v)===100;
          stable=ok?stable+dt:0;
          if(stable>2&&x>350){finish();return;}
        }
      }
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}
