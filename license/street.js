// Street distances use eight world units per metre, matching the approach courses.
function streetTask(box,m,finish){
  const curb=m.type==='curb', hydrant=m.type==='hydrant', tunnel=m.type==='tunnel', turn=m.type==='rightTurn'||m.type==='leftTurn';
  const school=m.type==='school',bus=m.type==='busStop';
  const left=m.type==='leftTurn',side=left?-1:1,dir=left?'左':'右';
  const bendStart=left?530:430,bendEnd=bendStart+(left?30:70)*Math.PI/2;
  let signalStart=0;
  const canvas=roadCanvas(box,m.tip);
  const info=node('p',undefined,'road-info'),status=node('p'),controls=node('div',undefined,'drive');
  status.setAttribute('role','status');box.append(info,controls,status);
  const input=drivingInput(box);
  const reading=node('span');info.append(reading);
  const cameraMode=streetCameraControl(info,input,paint);
  let x,v,failed,lights,signal,last,turned,walkTime,walkChecked;
  function reset(){guide.reset();input.clear();walkTime=0;walkChecked=false;x=m.crosswalk?350:45;v=0;failed=false;lights=false;signal=false;turned=false;
    coachTip(status,m.tip);
    for(const b of controls.querySelectorAll('[aria-pressed]'))b.setAttribute('aria-pressed','false');
  }
  function fail(text){failed=true;input.clear();coachTip(status,text);}
  function bind(label,code,action,alias){
    const b=button(label,()=>{});controls.append(b);
    input.bind(b,alias?[code,alias]:[code],action);
    return b;
  }
  bind('煞車','KeyS',null,'ArrowDown');bind('油門','KeyW',null,'ArrowUp');
  if(tunnel){
    const b=bind('頭燈','KeyJ',()=>{if(failed)return;lights=!lights;b.setAttribute('aria-pressed',String(lights));coachTip(status,lights?'頭燈已開。觀察入口的速限牌。':'頭燈已關。進隧道需要開燈。');});b.setAttribute('aria-pressed','false');
  }else if(turn){
    const b=bind(dir+'方向燈',left?'KeyQ':'KeyE',()=>{if(failed)return;signal=!signal;signalStart=last??performance.now();b.setAttribute('aria-pressed',String(signal));if(!signal&&x+23>=190&&!turned)fail(dir+'方向燈關得太早。通過三十公尺標記後要保持亮燈到出彎。');else if(!signal&&turned){finish();}else coachTip(status,signal?dir+'方向燈已開。保持亮燈，沿箭頭'+dir+'轉。':m.tip);});b.setAttribute('aria-pressed','false');
    if(m.crosswalk)bind('察看穿越道','KeyR',()=>{
      if(failed)return;
      walkChecked=walkTime>=5;
      coachTip(status,walkChecked?'行人已經通過。保持方向燈，沿箭頭左轉。':'行人仍在穿越，保持停車，待行人離開後再確認。');
    });
    bind('向'+dir,left?'KeyA':'KeyD',null,left?'ArrowLeft':'ArrowRight');
  }else if(school){
    bind('喇叭','KeyH',()=>{if(!failed){shortHorn();fail('孩子在路旁等候，現場沒有緊急危險。收油慢行，避免鳴按喇叭。');}});
  }else{
    bind('接乘客','KeyR',()=>{
      if(failed)return;
      if(v>0){coachTip(status,'車子還在動。先完全停穩，才讓乘客上車。');return;}
      if(x<245||x>538){coachTip(status,'還沒停在接送區。沿路尋找乘客旁的路緣。');return;}
      if(curb&&x-23<=392){fail('車身仍在紅線範圍。讓整台車駛離紅線再停。');return;}
      if(bus&&Math.abs(x-352)-23<=80){fail('車身距站牌仍在十公尺內。駛出禁停範圍再接人。');return;}
      if(hydrant&&Math.abs(x-352)-23<=40){fail('車身離消防栓太近。讓最靠近的車身位置離消防栓超過五公尺。');return;}
      finish();
    });
  }
  controls.style.gridTemplateColumns='repeat('+Math.min(4,controls.children.length)+',1fr)';
  const tilt=turn?tiltSteering(box,controls,status):()=>0;
  const guide=approachCoach(status);
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  box.tabIndex=0;box.focus();
  function paint(){
    drawStreetCamera(canvas,x,cameraMode(),{type:m.type,side:turn?side:0,lit:signal&&signalLampLit(signalStart,last??performance.now()),finished:turned||(m.crosswalk&&!walkChecked),walkTime:m.crosswalk?walkTime:undefined,lights});
    const km=Math.round(v*.45);
    let metric;
    if(turn)metric=turned?'已出彎，請關燈':x>=bendStart?'沿箭頭'+dir+'轉':dir+'轉　'+Math.max(0,Math.ceil((bendStart-x-23)/8))+' m';
    else if(tunnel)metric='本關速限 30 km/h　'+(lights?'頭燈開':'頭燈關');
    else if(curb)metric=x-23>392?'已離開紅線':'車尾離開紅線尚需 '+Math.ceil((392-x+23)/8)+' m';
    else if(school)metric=x+23<250?'距校門路段 '+Math.ceil((250-x-23)/8)+' m':'校門路段・練習目標 15 km/h 以下';
    else metric=(bus?'車身距站牌 ':'車身距消防栓 ')+(Math.max(0,Math.abs(x-352)-23)/8).toFixed(1)+' m';
    reading.textContent=km+' km/h　'+metric;
  }
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.04,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      walkTime+=dt;
      if(m.crosswalk&&input.has('油門')&&(!signal||!walkChecked)){
        fail(signal?'還沒確認穿越道淨空就起步。請重新起步。':'起步左轉前先顯示左方向燈。請重新起步。');paint();requestAnimationFrame(tick);return;
      }
      const old=x;v=Math.max(0,Math.min(96,v+(input.has('煞車')?-115:input.has('油門')?40:-10)*dt));x+=v*dt;
      if(turn){
        if(old+23<190&&x+23>=190&&!signal)fail('到三十公尺標記時還沒有打燈。提早按'+dir+'方向燈。');
        else if(x>=bendStart&&x<bendEnd&&!input.has('向'+dir)&&side*tilt()<.25)fail('到了路口卻沒有沿彎道'+dir+'轉。接近轉彎點時持續轉向直到出彎。');
        else if(x>=bendEnd){turned=true;x=bendEnd;v=0;coachTip(status,'已完成'+dir+'轉。現在可以關閉方向燈。');}
      }else if(tunnel){
        guide.update(v,250-x-23,30/.45,115,'隧道口');
        if(x+23>=250&&x-23<=485&&(!lights||v*.45>30))fail(!lights?'未開頭燈就進了隧道。入口前先開燈。':'超過這座隧道標示的速限。提早收油，必要時踩煞車。');
        else if(x>=540){finish();return;}
      }else if(school){
        guide.update(v,250-x-23,15/.45,115,'校門路段');
        if(x+23>=250&&x-23<=485&&v*.45>15)fail('進入校門路段時太快。這一關以 15 km/h 以下練習慢行，提早收油或輕踩煞車。');
        else if(x>=540){finish();return;}
      }else if(x>538)fail('已駛過接送區。提早減速，停妥後按接乘客。');
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}
