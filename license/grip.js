const gripDrills=[
  {title:'右後輪滑出的瞬間',mode:'skid',ids:[191,602],tip:'彎中車尾向右甩出。鬆開油門，向右修正，車頭對正後回正方向盤。'},
  {title:'一聲爆響後靠邊',mode:'tire',ids:[693],tip:'前進中輪胎突然爆裂。先握穩方向盤、收油，待車身穩定再慢慢靠到右側停妥。'},
  {title:'胎紋與雨天積水',mode:'water',ids:[692,706],tip:'先檢查用車的輪胎。進入濕路後提早收油，經過積水時保持方向穩定。'}
];
for(const job of gripDrills)missions.push({...job,type:'grip',lesson:job.tip});
function gripCenter(s,curve){return curve?24*Math.sin(s/240):0;}
function paintGripRoad(scene,poly){
  const center=s=>gripCenter(s,scene.curve);
  for(let s=0;s<800;s+=16){
    const a=center(s),b=center(s+16);
    const patch=(left,right,color)=>poly([[s,a+left],[s+16,b+left],[s+16,b+right],[s,a+right]],color);
    patch(57,195,'#d0c7a9');patch(66,183,scene.wet?'#495e67':'#4b5f62');
    if(s%48!==0)patch(124,126,'#f0d078');
    if(scene.braking==='snow'||scene.braking==='ice'){
      patch(55,195,'#dbe5e4');patch(69,180,'#b1c3c5');patch(143,148,'#788f94');patch(161,168,'#788f94');
      if(scene.braking==='ice'&&s>=248&&s<=368)patch(130,156,'#d3e8ef');
    }
    if(scene.patrol){
      patch(91,196,'#52666a');patch(93,95,'#edd17b');if(s%48)patch(148,150,'#f1ebd5');
    }
    if(scene.water&&s>=224&&s<352)patch(134,180,s%48?'#7eabb7':'#98bec6');
    if(scene.shoulderCourse){patch(178,208,'#627171');patch(176,178,'#f1eedd');}
    if(scene.shoulder&&s>=256)patch(174,211,'#81948c');
    if(['queue','truck','fence'].includes(scene.neighborhood)&&s===304){
      for(let py=74;py<182;py+=12)patch(py,py+6,'#efe9d8');
    }
    if(scene.tour&&(scene.kind==='stop'||scene.kind==='signal')&&s===240)patch(130,180,'#eee7cc');
    if(s%48===0&&!(scene.neighborhood&&!scene.clear&&s>scene.boundary)&&!(scene.tour&&!scene.clear&&s>=225)){
      const detour=scene.shoulderCourse&&scene.divert?Math.min(1,Math.max(0,(s-180)/110),Math.max(0,(570-s)/130)):0;
      const tourOffset=scene.tour?(scene.kind==='right'?14:scene.kind==='left'?-14:0)*Math.max(0,Math.min(1,(s-100)/100)):0;
      const y=a+tourOffset+(scene.horn==='yield'&&!scene.passed?170:scene.patrol?scene.goal:scene.braking==='ice'&&s>=200&&s<=380?166:scene.braking==='abs'&&s>=150?180:scene.breakdown?153+Math.min(36,s*.3):scene.shoulder&&s>=256?188:153)+detour*33;
      poly([[s+7,y],[s-3,y-5],[s-6,y-5],[s,y],[s-6,y+5],[s-3,y+5]],'#87ded1');
    }
  }
}
function gripTask(box,m,finish){
  const skid=m.mode==='skid',water=m.mode==='water';
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),reading=node('span'),drive=node('div',undefined,'drive'),hint=node('p');
  info.append(reading);hint.setAttribute('role','status');box.append(info,drive,hint);
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint);
  let distance,speed,offset,yaw,phase,last,throttle,reaction,probed,replaced;
  const probe=water?button('量胎紋',()=>{if(phase==='prepare'){probed=true;coachTip(hint,'這組輪胎磨耗已到指示點，請在出發前更換。');}}):null;
  const replace=water?button('更換輪胎',()=>{if(phase!=='prepare')return;if(probed){replaced=true;coachTip(hint,'新胎已檢查。按住油門出發，注意前方積水。');}else coachTip(hint,'請先用深度規確認胎紋。');}):null;
  if(water)drive.append(probe,replace);
  for(const [label,key] of [['向左','KeyA'],['向右','KeyD'],['煞車','KeyS'],['油門','KeyW']]){
    const b=button(label,()=>{});drive.append(b);input.bind(b,[key]);
  }
  const tilt=tiltSteering(box,drive,hint);
  function reset(){distance=60;speed=42;offset=0;yaw=0;phase='prepare';throttle=0;reaction=0;probed=false;replaced=false;input.clear();coachTip(hint,m.tip);}
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function fail(text){phase='failed';input.clear();coachTip(hint,text+'。重新起步再試。');}
  function paint(){
    const heading=skid?Math.atan(.1*Math.cos(distance/240)):0;
    drawStreetCamera(canvas,distance,camera(),{type:m.type,side:0,grip:{pose:[distance,153+gripCenter(distance,skid)+offset,heading+yaw],curve:skid,wet:water||skid,water,shoulder:m.mode==='tire'}});
    reading.textContent=Math.round(speed)+' km/h　'+(phase==='prepare'?'待出發':phase==='hazard'?(skid?'車尾向右滑':water?'正在通過積水':'輪胎失壓'):phase==='stable'?'車身已穩定':phase==='failed'?'請重試':'前方 '+Math.max(0,Math.ceil((224-distance)/4))+' m');
  }
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    const gas=input.has('油門'),brake=input.has('煞車'),steer=Number(input.has('向右'))-Number(input.has('向左'))||tilt();
    if(phase==='prepare'&&gas){
      if(water&&!replaced){coachTip(hint,'本車輪胎待檢修，先完成胎紋檢查。');input.clear();}
      else{phase='approach';coachTip(hint,water?'距積水約 40 公尺。提早收油，本關以 35 km/h 以下進入積水區。':'保持車道前進，注意輪胎與車身動態。');}
    }
    if(!document.hidden&&phase!=='prepare'&&phase!=='failed'){
      throttle=Math.max(0,Math.min(1,throttle+(gas?2:-2)*dt));
      speed=Math.max(0,Math.min(55,speed+(brake?-18:throttle*7-(phase==='hazard'&&water?1:4))*dt));
      distance+=speed*dt/3.6*4;
      if(phase==='approach'&&distance>=224){
        if(water&&speed>35)fail('入水前車速仍偏高');
        else{phase='hazard';yaw=skid?-.18:0;coachTip(hint,skid?'車尾向右甩出。收油，向右修正。':water?'方向盤變輕。保持直線，平順收油。':'輪胎爆響。先收油穩住方向，避免急煞。');}
      }
      if(phase==='hazard'){
        reaction+=dt;
        if(brake)fail('車身仍不穩，急踩煞車會增加失控風險');
        else if(reaction>.9&&gas)fail('異常發生後仍持續加油');
        else if(skid){
          yaw+=steer*.24*dt;
          if(yaw<-.30||yaw>.14||reaction>3)fail('車頭未及時回正');
          else if(Math.abs(yaw)<.055&&!gas&&Math.abs(steer)<.25){phase='stable';yaw=0;coachTip(hint,'車身已回正，平順通過彎道。');}
        }else if(Math.abs(steer)>.45)fail('車輪失去抓地時轉向過大');
        else if(!gas&&reaction>1.3&&(!water||distance>=350)){
          phase='stable';coachTip(hint,water?'已離開水面，保持平穩駛出。':'車身已穩定。緩慢向右靠邊，進入路肩後煞停。');
        }
      }
      if(phase==='stable'){
        if(m.mode==='tire'){
          offset=Math.max(-10,Math.min(46,offset+steer*dt*Math.min(21,speed*1.4)));
          if(offset>=31&&speed===0){finish();return;}
          if(distance>720)fail('已錯過安全停靠區');
        }else if(distance>=390){finish();return;}
      }
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}

const visibilityDrills=[
  {title:'霧帶前的高速公路',ids:[195,386,850],tip:'前方濃霧使能見度極低。開啟頭燈與危險警告燈，入霧前降到 40 km/h 以下，維持到霧帶出口。'},
  {title:'對向強光下的路緣',glare:true,ids:[853],tip:'對向車的遠光照來。保持在車道內，向右側調整、降低車速，確認右前方路況，再通過會車區。'}
];
for(const job of visibilityDrills)missions.push({...job,type:'visibility',lesson:job.tip});
function visibilityTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),reading=node('span'),controls=node('div',undefined,'drive'),hint=node('p');
  info.append(reading);box.append(info,controls,hint);hint.setAttribute('role','status');
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint);
  let x,speed,offset,started,failed,lights,hazards,observed,last,clock;
  function reset(){
    x=64;speed=m.glare?42:62;offset=0;started=false;failed=false;lights=!!m.glare;hazards=false;observed=false;clock=0;
    input.clear();coachTip(hint,m.tip+'　輕點油門接手行駛。');paint();
  }
  function action(label,key,fn){
    const b=node('button',label);controls.append(b);input.bind(b,[key],fn);return b;
  }
  action('煞車','KeyS');action('油門','KeyW');
  let lamp,warn;
  if(m.glare){
    action('向左','KeyA');action('向右','KeyD');action('察看路緣','KeyR',()=>{
      if(failed)return;
      if(!started||x<170||offset<6||speed>30){coachTip(hint,'接近會車區時收油、靠右。本關觀察目標為 30 km/h 以下。');return;}
      observed=true;coachTip(hint,'右前方路緣淨空。保持車道和低速，直到來車通過。');
    });
  }else{
    lamp=action('頭燈','KeyJ',()=>{if(!failed){lights=!lights;paint();}});
    warn=action('警告燈','KeyH',()=>{if(!failed){hazards=!hazards;paint();}});
  }
  const tilt=m.glare?tiltSteering(box,controls,hint):()=>0;
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function paint(){
    if(!Number.isFinite(x))return;
    const active=x>=180&&x<500;
    drawStreetCamera(canvas,x,camera(),{type:m.type,side:0,grip:{pose:[x,153+offset,0],visibility:true,glare:m.glare,wet:!m.glare,lamps:lights,clock,active,hazards}});
    const target=m.glare?'會車區':'濃霧區',distance=x<300?(300-x)/4:(500-x)/4;
    reading.textContent=Math.ceil(speed)+' km/h　'+(x<300?'距'+target:'距出口')+' '+Math.max(0,Math.ceil(distance))+' m　'+(m.glare?(observed?'路緣已確認':'近光'):(lights?'頭燈開':'頭燈關')+'・'+(hazards?'警告燈開':'警告燈關'));
    if(lamp){lamp.setAttribute('aria-pressed',lights);warn.setAttribute('aria-pressed',hazards);}
  }
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      const gas=input.has('油門'),brake=input.has('煞車');
      if(gas)started=true;
      if(started){
        clock+=dt;speed=Math.max(0,Math.min(80,speed+(brake?-20:gas?9:-1.4)*dt));
        const steering=Number(input.has('向右'))-Number(input.has('向左'))||tilt();
        offset+=steering*Math.min(speed,35)*.6*dt;x+=speed*dt/3.6*4;
        let problem='';
        if(m.glare&&(offset>19||offset< -18))problem='車身已離開本車道。只在車道內向右微調';
        else if(x>=300&&x<500){
          if(m.glare&&(!observed||offset<6||speed>30))problem='進入會車區前須降速、靠右並察看路緣';
          if(!m.glare&&(!lights||!hazards||speed>=40))problem='進入能見度極低的路段，須開頭燈與危險警告燈，時速保持低於 40';
        }
        if(problem){failed=true;input.clear();coachTip(hint,problem+'。請重新起步。');}
        else if(x>=500){input.clear();finish();return;}
      }
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}

const shoulderDrills=[
  {title:'壅塞主線旁的空路肩',ids:[37,161,384,908,917],tip:'前車正在排隊，右邊的路肩未開放。收油或煞車保留車距，等前車起步，依序駛離。'},
  {title:'施工區限段開放的路肩',divert:true,ids:[411],tip:'主線施工。看到「暫行路肩」才能往右；沿施工箭頭通過後，依「禁行路肩」預告回主線。'}
];
for(const job of shoulderDrills)missions.push({...job,type:'shoulderCourse',lesson:job.tip});
function shoulderCourse(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),reading=node('span'),controls=node('div',undefined,'drive'),hint=node('p');
  info.append(reading);box.append(info,controls,hint);hint.setAttribute('role','status');
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint);
  for(const [name,key] of [['向左','KeyA'],['向右','KeyD'],['煞車','KeyS'],['油門','KeyW']]){
    const b=node('button',name);controls.append(b);input.bind(b,[key]);
  }
  const tilt=tiltSteering(box,controls,hint);let x,speed,offset,lead,hold,failed,last,started,queued;
  function reset(){
    x=64;speed=22;offset=0;lead=268;hold=0;failed=false;started=false;queued=false;
    input.clear();coachTip(hint,m.tip+'　輕點油門接手行駛。');paint();
  }
  function paint(){
    if(!Number.isFinite(x))return;
    drawStreetCamera(canvas,x,camera(),{type:m.type,side:0,grip:{pose:[x,153+offset,0],shoulderCourse:true,divert:m.divert,lead}});
    reading.textContent=Math.round(speed)+' km/h　'+(m.divert?(x<180?'距暫行路肩 '+Math.ceil((180-x)/4)+' m':x<440?'暫行路肩':'回主線・前方禁行路肩'):'距前車 '+Math.max(0,Math.floor((lead-x-44)/4))+' m');
  }
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      const gas=input.has('油門'),brake=input.has('煞車');
      if(gas)started=true;
      if(started){
        speed=Math.max(0,Math.min(42,speed+(brake?-15:gas?8:-1.3)*dt));
        const steer=Number(input.has('向右'))-Number(input.has('向左'))||tilt();
        offset+=steer*Math.min(24,speed*1.3)*dt;
        x+=speed*dt*4/3.6;
        let problem='';
        if(offset< -18||offset>42)problem='車身已經偏離可行駛範圍';
        else if(!m.divert){
          if(offset>16)problem='路肩未開放，不能藉路肩繞過等候車隊';
          const gap=(lead-x-44)/4;
          if(gap<3)problem='太靠近前車。提早收油，預留停車空間';
          if(gap<=14&&speed===0&&!queued){
            hold+=dt;coachTip(hint,'已在車隊後停穩。等前車起步，再依序前進。');
            if(hold>=1.5){queued=true;coachTip(hint,'前車開始移動。留出間距，跟著車隊前進。');}
          }else if(!queued)hold=0;
          if(queued)lead+=dt*37;
        }else if(offset>16&&(x<180||x>570))problem='已在禁行範圍使用路肩，請依牌面決定進出位置';
        else if(x>=305&&x<=428&&offset<28)problem='前方主線已封閉，請在暫行路肩區內提前向右';
        if(problem){failed=true;input.clear();coachTip(hint,problem+'。請重新起步。');}
        else if(x>620&&(m.divert||queued)){input.clear();finish();return;}
      }
    }
    paint();requestAnimationFrame(tick);
  }
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);reset();requestAnimationFrame(tick);
}

const narrowCourses=[
 {title:'狹路的會車空間',ids:[638,783,798,732],tip:'已設禁止會車標誌，無分向標線的狹路有對向車。減速，在右側較寬處停妥，等車身完全交錯後再開。'},
 {title:'靠山壁的避車彎',wall:true,ids:[770],tip:'你靠山壁行駛，來車靠道路外緣。前方有避車彎，讓外緣車先通過。'},
 {title:'下坡車遇見上坡車',down:true,ids:[797],tip:'你正在下坡，上坡車已經駛上狹坡。進入寬處停讓，等它通過再下坡。'},
 {title:'貨車和迎面的小客車',truck:true,ids:[637],tip:'駕駛大貨車進入狹路；小客車已在窄口中，你的右側有較寬處。減速、停讓。'}
];
for(const job of narrowCourses)missions.push({...job,type:'narrowCourse',lesson:job.tip});
function narrowGround(scene,poly){
  const width=s=>Math.max(0,Math.min(1,(s-175)/48,(355-s)/48));
  for(let s=0;s<760;s+=12){
    const t=s+12,a=width(s),b=width(t);
    poly([[s,120],[t,120],[t,163+b*35],[s,163+a*35]],'#556467');
    if(scene.wall)poly([[s,175+a*35],[t,175+b*35],[t,175+b*35,24],[s,175+a*35,24]],s%36?'#858778':'#969687');
    if(scene.down&&s%48===0)poly([[s,111,6],[s+5,111,6],[s+5,111],[s,111]],'#d8c9a9');
    if(s%36===0){
      const y=146+(scene.clear?0:a*34);
      poly([[s+7,y],[s-3,y-5],[s-6,y-5],[s,y],[s-6,y+5],[s-3,y+5]],'#94e6d5');
    }
  }
}
function narrowTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),read=node('span'),controls=node('div',undefined,'drive'),hint=node('p');
  info.append(read);box.append(info,controls,hint);hint.setAttribute('role','status');
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint);
  for(const [name,key] of [['向左','KeyA'],['向右','KeyD'],['煞車','KeyS'],['油門','KeyW']]){
    const b=node('button',name);controls.append(b);input.bind(b,[key]);
  }
  const tilt=tiltSteering(box,controls,hint);let x,y,v,other,started,failed,yielding,clear,last;
  function reset(){
    x=65;y=146;v=27;other=465;started=false;failed=false;yielding=false;clear=false;input.clear();coachTip(hint,m.tip+'　輕點油門接手。');paint();
  }
  function paint(){
    if(!Number.isFinite(x))return;
    drawStreetCamera(canvas,x,camera(),{type:m.type,side:0,grip:{narrow:true,pose:[x,y,0],other,clear,wall:m.wall,down:m.down,truck:m.truck}});
    read.textContent=Math.round(v)+' km/h　'+(clear?'來車已通過':yielding?'保持停等':'距避車彎 '+Math.max(0,Math.ceil((238-x)/4))+' m');
  }
  function fail(msg){failed=true;input.clear();coachTip(hint,msg+'。請重新起步。');}
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      const gas=input.has('油門'),brake=input.has('煞車');
      if(gas)started=true;
      if(started){
        v=Math.max(0,Math.min(42,v+(brake?-16:gas?8:-1.8)*dt));x+=v*dt*1.12;
        const steer=Number(input.has('向右'))-Number(input.has('向左'))||tilt();
        y+=steer*Math.min(26,v*1.3)*dt;
        if(!yielding&&other>337)other=Math.max(337,other-dt*18);
        if(!clear&&x>=218&&x<=312&&y>=172&&v===0){yielding=true;coachTip(hint,'停妥了，讓對向車先經過。');}
        if(yielding){other-=dt*45;if(other<x-54&&!clear){clear=true;coachTip(hint,'來車車尾已過。回正前先向左慢慢駛回原車道。');}}
        const outer=163+35*Math.max(0,Math.min(1,(x-175)/48,(355-x)/48));
        if(y<129||y+8>outer)fail('車身已超出鋪面，請沿避車彎內側移動');
        else if(!clear&&((x>310&&!yielding)||(x>=220&&v>22)))fail('進入狹段前須減速，利用寬處停妥避讓。本關入彎目標為 22 km/h 以下');
        else if(yielding&&!clear&&v>0)fail('對向車尚未完全通過，請保持停車');
        else if(clear&&x>465){input.clear();finish();return;}
      }
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}
