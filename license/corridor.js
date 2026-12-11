const corridorRuns=[
  {title:'後照鏡裡的消防車',mode:'fire',ids:[67,350,1064],tip:'同方向後方有消防車執勤。察看後方，打燈向右讓路。等消防車通過再恢復行駛，勿尾隨急駛。'},
  {title:'車陣中間的救護通道',mode:'ambulance',left:true,ids:[702],tip:'你在內側車道，外側車輛正往右靠。你要靠向左側，和鄰車一起讓出中間通道。'},
  {title:'後車連續閃燈',mode:'car',ids:[319],tip:'後車持續迫近閃燈。先看鏡確認，適當減速，確認右側安全再讓後車先走。'},
  {title:'離開輕軌共用車道',mode:'tram',ids:[294],tip:'後方輕軌列車接近，右側有一般車道。看鏡、打燈，讓出共用車道，別跟在列車後方迫近。'}
];
for(const job of corridorRuns)missions.push({...job,type:'corridor',lesson:job.tip});
function corridorGround(s,poly){
  const base=s.left?130:150,sign=s.left?-1:1;
  for(let x=-100;x<1200;x+=20){
    const band=(a,b,color)=>poly([[x,a],[x+20,a],[x+20,b],[x,b]],color);
    band(81,211,'#4c6267');band(81,83,'#e4c675');band(208,210,'#eae9d4');
    if(x%60)band(s.left?149:168,s.left?151:170,'#f5f1dd');
    if(s.tram){band(base-6,base-5,'#becac8');band(base+5,base+6,'#becac8');}
    if(x%40===0){
      const y=base+sign*(s.passed?30:Math.max(0,Math.min(30,(x-s.x-24)/2)));
      poly([[x+6,y],[x-4,y-5],[x-6,y-5],[x,y],[x-6,y+5],[x-4,y+5]],'#85e1cf');
    }
  }
}
function corridorVehicle(ctx,mode,clock){
  const tram=mode==='tram',car=mode==='car';
  ctx.fillStyle=car?'#47708a':tram?'#2f8678':mode==='fire'?'#c55242':'#e8e7d8';
  ctx.fillRect(-11,tram?-23:-16,22,tram?22:15);ctx.fillStyle='#344e57';ctx.fillRect(-8,tram?-20:-13,16,6);
  ctx.fillStyle=car&&Math.floor(clock*4)%2||tram?'#ffedac':'#d5d7c6';ctx.fillRect(-10,-6,4,3);ctx.fillRect(6,-6,4,3);
  if(!car&&!tram){ctx.fillStyle=Math.floor(clock*4)%2?'#ff5451':'#a11f22';ctx.fillRect(-7,-19,14,3);}
}
function corridorTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),reading=node('span'),controls=node('div',undefined,'drive'),hint=node('p');
  box.classList.add('works-drive');info.append(reading);box.append(info,controls,hint);hint.setAttribute('role','status');
  const keys=drivingInput(box),camera=streetCameraControl(info,keys,paint),sign=m.left?-1:1,base=m.left?130:150;
  let x,offset,v,other,clock,checked,signal,started,failed,passed,mirrored,last;
  function reset(){
    x=70;offset=0;v=32;other=-130;clock=0;checked=false;signal=0;started=false;failed=false;passed=false;mirrored=0;
    keys.clear();coachTip(hint,m.tip+'　輕點油門接手。');paint();
  }
  function bind(label,code,fn){const b=node('button',label);controls.append(b);keys.bind(b,[code],fn);return b;}
  for(const [label,key] of [['向左','KeyA'],['向右','KeyD'],['煞車','KeyS'],['油門','KeyW']])bind(label,key);
  const left=bind('左方向燈','KeyQ',()=>toggle(-1)),right=bind('右方向燈','KeyE',()=>toggle(1));
  bind('看後照鏡','KeyR',()=>{
    if(failed)return;checked=true;mirrored=clock+3;
    coachTip(hint,passed?'後車已駛過，依速限繼續行程。':m.left?'救護車從中間接近，左側有避讓空間。':'後車正接近，右側已確認有避讓空間。');paint();
  });
  const tilt=tiltSteering(box,controls,hint);
  function toggle(n){if(!failed){signal=signal===n?0:n;paint();}}
  function paint(){
    if(!Number.isFinite(x))return;
    const scene={corridor:true,x,pose:[x,base+offset,0],left:m.left,tram:m.mode==='tram',mode:m.mode,other,clock,passed,mirror:mirrored>clock};
    drawStreetCamera(canvas,x,camera(),{type:m.type,side:signal,lit:!!signal&&Math.floor(clock*3)%2===0,grip:scene});
    reading.textContent=Math.round(v)+' km/h　'+(passed?'後車已通過':other<x?'後車距離 '+Math.ceil((x-other)/4)+' m':'後車正在通過');
    left.setAttribute('aria-pressed',signal===-1);right.setAttribute('aria-pressed',signal===1);
  }
  function fail(msg){failed=true;keys.clear();coachTip(hint,msg+'。請重新起步。');}
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      const gas=keys.has('油門'),brake=keys.has('煞車');if(gas)started=true;
      if(started){
        clock+=dt;v=Math.max(0,Math.min(70,v+(brake?-15:gas?9:-1.8)*dt));x+=v*dt*.9;
        other+=dt*47;offset+=(Number(keys.has('向右'))-Number(keys.has('向左'))||tilt())*Math.min(26,v*1.2)*dt;
        const lateral=sign*offset;
        if(lateral< -12||lateral>45)fail('車身偏離安全避讓空間');
        else if(!passed&&lateral>12&&(!checked||signal!==sign))fail('變換位置前請察看後方，並顯示正確方向燈');
        else if(!passed&&Math.abs(other-x)<40&&(lateral<24||v>25))fail('後車已抵達，通道尚未讓出或車速仍過高');
        else if(v>50&&other>=x-40)fail('請按本段速限 50 km/h 行駛，避免尾隨急駛');
        else if(other>x+52&&!passed){passed=true;coachTip(hint,'車尾已通過。在避讓後的車道正常行駛，保持安全距離。');}
        else if(passed&&other-x<55&&lateral<18)fail('切回後車後方的距離不足');
        else if(passed&&x>480){keys.clear();finish();return;}
      }
    }
    paint();requestAnimationFrame(tick);
  }
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);reset();requestAnimationFrame(tick);
}
