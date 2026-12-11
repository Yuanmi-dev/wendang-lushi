// Low-speed manoeuvring exercises. Distances are game units.
function driveExercise(mode, complete) {
  const panel = document.createElement('section');
  panel.innerHTML = '<canvas class="steering-canvas" width="600" height="270" aria-label="俯視練習道路"></canvas><p role="status"></p><div class="drive"></div><button class="reset-drive" type="button">回到練習起點</button>';
  const canvas = panel.querySelector('canvas'), ctx = canvas.getContext('2d');
  const message = panel.querySelector('p'), pedals = panel.querySelector('.drive');
  const held = drivingInput(panel);
  let brakeTime=0, movingForward=false;
  const curve = mode === 'curve', bay = mode === 'bay', stop = mode === 'stop', lane = mode === 'lane';
  let signalStart=0;
  let signal = false, checked = false, changedLane = false;
  const mid = x => curve ? 135 + 47 * Math.sin((x-65)/70) : 130;
  let car, reversed, lastDirection, last, done;
  function reset() {
    signal = null;for(const btn of Object.values(lamps))btn.setAttribute('aria-pressed','false'); checked = false; changedLane = false; movingForward=false; brakeTime=0;
    car = lane ? {x:60,y:176,a:0} : curve ? {x:65,y:mid(65),a:Math.atan(47/70)} : stop ? {x:82,y:135,a:0} : {x:390,y:125,a:0};
    lastDirection = 0; reversed = false; done = false; held.clear();
    coachTip(message,lane ? '在原車道打左方向燈、看鏡並確認死角，再往左換道，回正停入黃色區。' : curve ? '沿彎道到前方黃色區，再倒車回到起點。' : stop ? '往前行駛，在白線前的黃色區停車。' : '倒車進入黃色車格，整車停妥。');
  }
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
  let view=lane?1:0;
  canvas.setAttribute('aria-label',lane?'車後視角換道路線':'俯視練習道路');
  function draw() {
    if(view){
      drawStreetCamera(canvas,car.x,view===2,{type:'yard',side:signal==='left'?-1:signal==='right'?1:0,
        lit:signal&&signalLampLit(signalStart,last??performance.now()),yard:{car,mode,mid,reversed}});
      return;
    }
    roadView(canvas,600,270,car.x);
    rect(0,0,600,270,'#b7cea8');ctx.lineCap='round';ctx.lineWidth=curve?74:100;ctx.strokeStyle='#516766';
    ctx.beginPath();for(let x=20;x<=580;x+=4) {if(x===20)ctx.moveTo(x,mid(x));else ctx.lineTo(x,mid(x));}ctx.stroke();
    if(lane){
      rect(0,60,600,142,'#516766');
      for(let x=0;x<600;x+=40)rect(x,130,21,2,'#f6e9cd');
    }
    if(bay)rect(248,174,54,75,'#526867');
    if(!lane&&!curve&&!stop&&!bay)rect(193,172,96,38,'#526867');
    ctx.strokeStyle='#f9d475';ctx.lineWidth=3;ctx.setLineDash([7,4]);
    if(lane)ctx.strokeRect(420,78,100,42);else if(curve)ctx.strokeRect(reversed?38:498,mid(reversed?65:524)-30,52,60);
    else if(stop){ctx.strokeRect(405,106,80,58);rect(488,84,5,96,'#fff6de');for(let i=0;i<6;i++)rect(510,86+i*15,29,7,'#e4e9dd');}
    else if(bay)ctx.strokeRect(248,174,54,75);else ctx.strokeRect(193,172,96,38);
    ctx.setLineDash([]);ctx.save();ctx.translate(car.x,car.y);ctx.rotate(car.a);
    rect(-18,-9,36,18,'#f3be59');rect(3,-7,7,14,'#426965');rect(-12,-7,5,14,'#658a80');rect(15,-8,3,4,'#fff8dd');rect(15,4,3,4,'#fff8dd');if(signal && signalLampLit(signalStart,last??performance.now())){const side=signal==='left'?-12:9;rect(10,side,7,3,'#ffc835');rect(-14,side,6,3,'#ffc835');}ctx.restore();
  }
  function corners(){return [-17,17].flatMap(x=>[-8,8].map(y=>[car.x+x*Math.cos(car.a)-y*Math.sin(car.a),car.y+x*Math.sin(car.a)+y*Math.cos(car.a)]));}
  function update(t){
    if(!panel.isConnected){window.removeEventListener('blur',clear);return;}
    const dt=Math.min((t-(last||t))/1000,.04);last=t;
    if(!done){
      const gas=held.has('前進'), brake=held.has('煞車／倒車');
      if(brake && movingForward)brakeTime=.35;
      movingForward=gas && !brake;
      brakeTime=brake?Math.max(0,brakeTime-dt):0;
      const speed=movingForward?66:brake&&!gas&&brakeTime===0?-66:0;
      if(speed)lastDirection=Math.sign(speed);
      const steering=held.has('向右')||held.has('向左') ? Number(held.has('向右'))-Number(held.has('向左')) : tilt();
      car.a+=speed*steering*.025*dt;
      car.x+=speed*Math.cos(car.a)*dt;car.y+=speed*Math.sin(car.a)*dt;
      const pts=corners();
      const offPavement = ([x,y]) => {
        if(lane)return y<60 || y>202;
        if(stop)return y<80 || y>180;
        if(curve || (y>=80 && y<=180))return false;
        return bay ? x<248 || x>302 || y<174 || y>249 : x<193 || x>289 || y<172 || y>210;
      };
      if(lane && !changedLane && pts.some(([,y])=>y<130) && (signal!=='left' || !checked)){
        reset();coachTip(message,'換道前要先顯示方向燈、察看後方及死角。再試一次。');
      }else if(pts.some(offPavement)||pts.some(([x,y])=>x<0||x>600||y<0||y>270||(curve&&Math.abs(y-mid(x))>39)||(stop&&x>488))){
        reset();coachTip(message,'超出練習範圍，已回起點。提前收踏板，分段修正方向。');
      }else{
        if(curve&&car.x>515) {reversed=true;coachTip(message,'現在倒車，沿原彎道回到黃色區。');}
        if(!curve&&speed<0)reversed=true;
        if(lane && signal==='left' && checked && pts.every(([,y])=>y<130))changedLane=true;
        const inside=lane ? changedLane && checked && !signal && Math.abs(Math.sin(car.a))<.18 && pts.every(([x,y])=>x>=420&&x<=520&&y>=78&&y<=120) : curve ? reversed&&lastDirection<0&&car.x<=80 : stop ? pts.every(([x,y])=>x>=405&&x<=485&&y>=106&&y<=164) : reversed&&lastDirection<0&&pts.every(([x,y])=>bay?x>=248&&x<=302&&y>=174&&y<=249:x>=193&&x<=289&&y>=172&&y<=210);
        if(inside&&!speed){done=true;clear();window.removeEventListener('blur',clear);draw();complete();return;}
      }
    }
    draw();requestAnimationFrame(update);
  }
  function clear(){held.clear();}
  for(const [name,key,arrow] of [['向左','KeyA','ArrowLeft'],['向右','KeyD','ArrowRight'],['煞車／倒車','KeyS','ArrowDown'],['前進','KeyW','ArrowUp']]){
    const b=document.createElement('button');b.textContent=name;pedals.append(b);held.bind(b,[key,arrow]);
  }
  const actions=document.createElement('div');actions.className='row accessories';
  function accessory(name,key,action){
    const b=document.createElement('button');b.textContent=name;actions.append(b);held.bind(b,[key],action);return b;
  }
  const viewNames=['俯視','車後','駕駛座'];
  const camera=accessory('視角：'+viewNames[view],'KeyC',()=>{
    view=(view+1)%viewNames.length;
    camera.textContent='視角：'+viewNames[view];
    canvas.setAttribute('aria-label',viewNames[view]+'練習道路');
    draw();
  });
  const lamps={};
  function toggle(side){
    signal=signal===side?null:side;if(lane&&!changedLane)checked=false;signalStart=last??performance.now();
    for(const [id,btn] of Object.entries(lamps))btn.setAttribute('aria-pressed',String(signal===id));
    coachTip(message,signal?(signal==='left'?'左':'右')+'方向燈已開。':'方向燈已關。');
  }
  lamps.left=accessory('左方向燈','KeyQ',()=>toggle('left'));
  lamps.right=accessory('右方向燈','KeyE',()=>toggle('right'));
  if(lane)accessory('看鏡並轉頭','KeyR',()=>{
    if(signal!=='left'){coachTip(message,'要往左換道，先打左方向燈，讓鄰車有反應時間，再看鏡並轉頭確認死角。');return;}
    checked=true;coachTip(message,'已確認前後安全距離及左側死角，保持方向燈到整車完成換道。');
  });
  accessory('喇叭','KeyH',()=>{shortHorn();coachTip(message,'已短鳴一聲。');});
  const tilt=tiltSteering(panel,actions,message);
  panel.insertBefore(actions,pedals);
  panel.tabIndex=0;panel.lastElementChild.onclick=reset;
  reset();requestAnimationFrame(update);return panel;
}

// Render the same coordinates used by the wheel-boundary and finish checks.
function drawYardGround({mode,mid,reversed},strip,poly){
  const curve=mode==='curve',lane=mode==='lane',stop=mode==='stop',bay=mode==='bay';
  const pavement='#516766',paint='#f7f0d8',route='#83e4d8',goal='#ffcf65';
  if(curve){
    for(let x=0;x<600;x+=8){
      const l=mid(x),r=mid(x+8);
      poly([[x,l-39],[x+8,r-39],[x+8,r+39],[x,l+39]],pavement);
    }
  }else{
    strip(0,lane?60:80,600,lane?202:180,pavement);
    if(lane)for(let x=0;x<600;x+=40)strip(x,130,x+21,132,paint);
  }
  const [gx,gy,gw,gh]=lane?[420,78,100,42]:curve?[reversed?38:498,mid(reversed?65:524)-30,52,60]:stop?[405,106,80,58]:bay?[248,174,54,75]:[193,172,96,38];
  if(!curve&&!lane&&!stop)strip(gx,gy,gx+gw,gy+gh,pavement);
  strip(gx,gy,gx+gw,gy+2,goal);strip(gx,gy+gh-2,gx+gw,gy+gh,goal);
  strip(gx,gy,gx+2,gy+gh,goal);strip(gx+gw-2,gy,gx+gw,gy+gh,goal);
  if(stop){
    strip(488,80,493,180,paint);
    for(let y=86;y<176;y+=15)strip(510,y,539,y+7,paint);
  }
  function arrow(x,y,angle){
    const c=Math.cos(angle),s=Math.sin(angle);
    poly([[-7,-4],[0,0],[-7,4],[-3,4],[5,0],[-3,-4]].map(([f,r])=>[x+f*c-r*s,y+f*s+r*c]),route);
  }
  if(curve)for(let x=85;x<510;x+=36)arrow(x,mid(x),Math.atan2(mid(x+1)-mid(x),1)+(reversed?Math.PI:0));
  else if(lane||stop){
    for(let x=110;x<420;x+=38){
      const ratio=Math.max(0,Math.min(1,(x-175)/160));
      arrow(x,lane?176-77*ratio:135,lane&&ratio>0&&ratio<1?-.45:0);
    }
  }else{
    const end=gx+gw/2;
    for(let x=375;x>end+14;x-=24)arrow(x,128,Math.PI);
    arrow(end+6,149,2.1);arrow(end,174,Math.PI/2);
  }
}
