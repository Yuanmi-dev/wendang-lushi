const tireJobs=[
  {title:'跑高速前的胎紋量測',ids:[970,1088],depths:[3.8,1.6,2.9],limit:1.6,atLimit:true,vehicle:'小客車',tip:'檢查準備上高速公路的輪胎。沿胎面測三點，留意是否已磨到磨耗指示點。'},
  {title:'大型重機出車檢查',ids:[1010],depths:[1.9,1.4,0.8],limit:1,vehicle:'排氣量 600 c.c. 大型重機',tip:'這次是準備上快速公路的重機。三個測點都必須達到 1 mm。'},
  {title:'從胎肩磨耗找出漏檢',ids:[1072,1073,1074],pressure:24,depths:[2.6,4.5,2.7],vehicle:'小客車',tip:'駕駛說方向盤變重、油耗增加。等輪胎冷卻後量三處胎紋，依車門標籤校正胎壓。'},
  {title:'胎面中央為何先磨平',ids:[1016,1077],pressure:40,depths:[4.4,2.3,4.4],vehicle:'小客車',tip:'駕駛反映抓地力下降。檢查胎面中央與兩側，再依冷胎標示調整。'}
];
for(const job of tireJobs)missions.push({...job,type:'tireBench',lesson:job.pressure?
  (job.pressure<32?'胎壓低時兩側磨耗較快，轉向較重且耗油。':'胎壓高時胎面中央磨耗較快，接地面積可能變小。')+'胎壓以車廠冷胎標示為準。':
  job.atLimit?'達任一胎面磨耗指示點就應更換。':'本題車種在高速及快速公路行駛時，胎紋任一點都不得不足 1 mm。'});
function tireBench(box,m,finish){
  const panel=node('section',undefined,'inspection'),reading=node('output'),strip=node('div',undefined,'tire-strip'),actions=node('div',undefined,'row'),hint=node('p');
  hint.setAttribute('role','status');box.append(panel,hint,actions);
  const pressureJob=m.pressure!==undefined,probed=new Set();
  let cold=false,measured=false,pressure=m.pressure,newTire=false;
  panel.append(node('strong',m.vehicle+'　輪胎檢查台'),node('small',pressureJob?'車門標籤　冷胎 32 psi':'量測單位　毫米'),strip,reading);
  const bands=['內側','中央','外側'].map((label,i)=>{
    const b=button(label,()=>{probed.add(i);b.textContent=label+' '+depth(i)+' mm';reading.textContent='深度規　'+depth(i)+' mm';});
    strip.append(b);return b;
  });
  function depth(i){return newTire?7:m.depths[i];}
  const tool=(label,fn)=>actions.append(button(label,fn));
  if(pressureJob){
    tool('停放至常溫',()=>{cold=true;reading.textContent='輪胎已冷卻，可量測冷胎壓。';});
    tool('接上胎壓計',()=>{if(!cold){coachTip(hint,'剛行駛過的輪胎受熱，先停放至常溫。');return;}measured=true;reading.textContent=pressure+' psi';});
    for(const [label,change] of [['充氣 +2 psi',2],['洩氣 −2 psi',-2]])tool(label,()=>{
      if(!measured){coachTip(hint,'先接上胎壓計，讀取冷胎壓。');return;}
      pressure=Math.max(16,Math.min(48,pressure+change));reading.textContent=pressure+' psi';
    });
  }else tool('更換輪胎',()=>{
    if(probed.size<3){coachTip(hint,'沿胎面量完三點，才能決定是否更換。');return;}
    if(newTire){coachTip(hint,'新胎已裝妥，請完成複測。');return;}
    newTire=true;probed.clear();bands.forEach((b,i)=>b.textContent=['內側','中央','外側'][i]);
    reading.textContent='已裝妥新胎，複測三點即可放行。';
  });
  tool('檢查完畢放行',()=>{
    if(probed.size!==3){coachTip(hint,'胎面還有測點未檢查。');return;}
    if(pressureJob&&(!measured||pressure!==32)){coachTip(hint,'依這輛車的冷胎標示校正後再放行。');return;}
    if(!pressureJob&&m.depths.some((d,i)=>m.atLimit?depth(i)<=m.limit:depth(i)<m.limit)){coachTip(hint,'其中一點已達更換條件。更換後要重新量測。');return;}
    finish();
  });
  coachTip(hint,m.tip);
}
missions.push({title:'車隊消防裝備調度',type:'fleetEquipment',ids:[1034],tip:'庫房有五具已檢驗合格的滅火器。優先裝到依法須隨車配備的五輛車，再放行車隊。',lesson:'大客車、大貨車、曳引車、幼童專用車及小型車附掛的廂式拖車，均須配備合規滅火器。'});
function fleetEquipment(box,m,finish){
  const fleet=['大客車','自用小客車（無附掛）','大貨車','曳引車','幼童專用車','小型車附掛的廂式拖車'];
  const installed=new Set(),rack=node('div',undefined,'dispatch-board'),stock=node('output','庫存 5 具'),hint=node('p');
  hint.setAttribute('role','status');box.append(stock,rack,hint);coachTip(hint,m.tip);
  fleet.forEach((name,i)=>{
    const b=button(name,()=>{
      if(installed.has(i))installed.delete(i);
      else if(installed.size<5)installed.add(i);
      else{coachTip(hint,'庫存已用完，可從已安裝車輛取回調度。');return;}
      b.textContent=name+(installed.has(i)?'　已裝設':'');b.setAttribute('aria-pressed',String(installed.has(i)));
      stock.textContent='庫存 '+(5-installed.size)+' 具';
    });rack.append(b);
  });
  box.append(button('放行車隊',()=>installed.size===5&&!installed.has(1)?finish():coachTip(hint,'尚有依法應配備的車輛未領到滅火器。')));
}

missions.push(
  {title:'自排車庫的兩次停車',type:'transmission',ids:[998,1028,1067,1068,1069,1071],tip:'車已停在 P 檔。踩住煞車發動，前進到金色區停穩，再倒回綠色車格停車離座。',lesson:'離開 P 檔前要踩住煞車。改變行駛方向或排入 P 檔前先停穩，離座前排入 P 檔、拉緊駐車煞車。'},
  {title:'熄火後的排檔聯鎖',type:'transmission',restart:true,ids:[217,984],tip:'車已停穩並拉起駐車煞車，排檔還在 R。這輛教練車可在 N 或 P 發動。恢復動力後，開到金色區停妥交車。',lesson:'教練車在 R 或 D 檔不能發動。停穩並踩住煞車，在 P 或 N 檔發動。'}
);
function transmissionTask(box,m,finish){
  const panel=node('section',undefined,'transmission'),readout=node('output'),strip=node('div',undefined,'shift-track'),car=node('span',undefined,'shift-car');
  const gears=node('div',undefined,'shift-controls'),controls=node('div',undefined,'shift-controls'),hint=node('p');
  hint.setAttribute('role','status');strip.append(car);panel.append(strip,readout,gears,controls);box.append(panel,hint);
  const input=drivingInput(box);
  let gear=m.restart?'R':'P',engine=false,parking=true,x=16,speed=0,last,returning=false;
  const gearButtons=new Map();
  function advise(text){coachTip(hint,text);}
  function engage(next){
    if(next===gear)return;
    if(gear==='P'&&!input.has('煞車')){advise('先按住煞車，再移出 P 檔。');return;}
    if(speed!==0&&(next==='P'||next==='R'&&speed>0||next==='D'&&speed<0)){
      advise('車還在動。保持目前檔位，煞停後再換檔。');return;
    }
    gear=next;paint();
  }
  function control(parent,label,key,action){
    const b=button(label,()=>{});parent.append(b);input.bind(b,[key],action);return b;
  }
  for(const [idx,g] of ['P','R','N','D'].entries())gearButtons.set(g,control(gears,g,'Digit'+(idx+1),()=>engage(g)));
  const ignition=control(controls,'發動','KeyI',()=>{
    if(!['N','P'].includes(gear)){advise(gear+' 檔啟動聯鎖中。停穩後換到 P 或 N。');return;}
    if(!input.has('煞車')){advise('按住煞車再按發動。');return;}
    engine=true;advise('引擎已發動。踩住煞車排入 D，解除駐車煞車後前往金色區。');paint();
  });
  const hand=control(controls,'駐車煞車','KeyB',()=>{
    if(speed!==0){advise('車輛仍在移動，請用腳煞車停穩。');return;}
    parking=!parking;paint();
  });
  control(controls,'煞車','KeyS');control(controls,'油門','KeyW');
  control(controls,'停妥離座','KeyF',()=>{
    if(!engine||speed!==0||gear!=='P'||!parking){advise('停穩、排入 P 並拉起駐車煞車後才能交車。');return;}
    if(m.restart?x<62||x>80:!returning||x<8||x>25){advise('請先完成指定路線，將車停在目標區。');return;}
    finish();
  });
  function paint(){
    car.style.left=x+'%';hand.setAttribute('aria-pressed',String(parking));ignition.disabled=engine;
    gearButtons.forEach((b,g)=>b.setAttribute('aria-pressed',String(gear===g)));
    readout.textContent=gear+' 檔　'+Math.round(Math.abs(speed))+' km/h　'+(engine?'引擎運轉':'引擎熄火')+'　駐車煞車'+(parking?'已拉起':'已解除');
  }
  function tick(time){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(time-(last??time))/1000);last=time;
    if(!document.hidden){
      const brake=input.has('煞車'),gas=input.has('油門'),dir=gear==='D'?1:gear==='R'?-1:0;
      if(gas&&engine&&!parking&&!brake&&dir)speed=dir*Math.min(15,Math.abs(speed)+12*dt);
      else speed=Math.sign(speed)*Math.max(0,Math.abs(speed)-(brake?35:5)*dt);
      x+=speed*dt;
      if(x<2||x>98){x=Math.max(2,Math.min(98,x));speed=0;advise('已到場地邊界。停穩後換檔，回到標示區。');}
      if(!m.restart&&!returning&&speed===0&&x>=62&&x<=80){returning=true;advise('金色區停妥。踩住煞車排入 R，倒回綠色車格再離座。');}
      paint();
    }
    requestAnimationFrame(tick);
  }
  advise(m.tip);paint();requestAnimationFrame(tick);
}

for(const [id,title,limit] of [[405,'靠右停車量輪距',40],[406,'巷口臨停接乘客',60]]){
  missions.push({title,type:'curbGauge',limit,ids:id===405?[405,933]:[406],tip:'順著車流慢速向右靠攏，再向左回正。停下時，右側前後輪外緣都要在路緣 '+limit+' 公分內。',lesson:'以兩個右輪最外側量到路緣。本關'+(id===405?'停車':'臨時停車')+'的上限是 '+limit+' 公分。'});
}
function curbGauge(box,m,finish){
  const canvas=roadCanvas(box,'車頭朝上，右側為緣石。'),ctx=canvas.getContext('2d');
  const info=node('p',undefined,'road-info'),pedals=node('div',undefined,'drive'),hint=node('p');
  hint.setAttribute('role','status');box.append(info,pedals,hint);const input=drivingInput(box);
  let gap,angle,speed,distance,last;
  function reset(){gap=110;angle=0;speed=0;distance=0;input.clear();}
  function gaps(){const offset=120*Math.sin(angle);return [gap-offset,gap+offset];}
  for(const [label,key,arrow] of [['向左','KeyA','ArrowLeft'],['向右','KeyD','ArrowRight'],['煞車','KeyS','ArrowDown'],['油門','KeyW','ArrowUp']]){
    const b=button(label,()=>{});pedals.append(b);input.bind(b,[key,arrow]);
  }
  const tilt=tiltSteering(box,pedals,hint);
  box.append(button(m.limit===40?'確認停妥':'確認臨停',()=>{
    if(speed>0){coachTip(hint,'車輛仍在移動。先踩煞車停穩。');return;}
    const [front,rear]=gaps();
    if(Math.max(front,rear)>m.limit){coachTip(hint,(front>rear?'右前輪':'右後輪')+'距離路緣 '+Math.ceil(Math.max(front,rear))+' 公分。先慢慢前進調整，留意兩輪的讀值。');return;}
    if(Math.abs(angle)>.07){coachTip(hint,'輪距已足夠，讓車身順著車流回正再停穩。');return;}
    finish();
  }));
  function frame(time){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(time-(last??time))/1000);last=time;
    const throttle=input.has('油門'),brake=input.has('煞車');
    const steer=Number(input.has('向右'))-Number(input.has('向左'))||tilt();
    speed=Math.max(0,Math.min(135,speed+(brake?-220:throttle?80:-40)*dt));
    angle=Math.max(-.52,Math.min(.52,angle+steer*speed*.0028*dt));
    gap-=Math.sin(angle)*speed*dt;distance+=speed*Math.cos(angle)*dt;
    if(Math.min(...gaps())<0||gap>280){reset();coachTip(hint,'車輪碰到緣石或偏離練習區。已回到起點，這次提早回正。');}
    const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2);
    if(w&&h){
      if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
      ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
      const k=Math.min(w/560,h/475),kerb=w*.84,cy=h*.55;
      ctx.fillStyle='#46595c';ctx.fillRect(0,0,w,h);ctx.fillStyle='#d5cbb5';ctx.fillRect(kerb,0,w-kerb,h);
      ctx.fillStyle='#eae3c8';for(let y=(distance*k)%(100*k)-100*k;y<h;y+=100*k)ctx.fillRect(kerb-410*k,y,4*k,48*k);
      const cx=kerb-(gap+76*Math.cos(angle))*k;
      ctx.save();ctx.translate(cx,cy);ctx.rotate(angle);ctx.scale(k,k);
      ctx.fillStyle='#172b2d';for(const x of [-76,64])for(const y of [-135,105])ctx.fillRect(x,y,12,30);
      ctx.fillStyle='#f2b94e';ctx.fillRect(-68,-155,136,310);ctx.fillStyle='#46696e';ctx.fillRect(-58,-93,116,43);ctx.fillRect(-56,65,112,30);
      ctx.fillStyle='#fff2bd';ctx.fillRect(-58,-154,22,7);ctx.fillRect(36,-154,22,7);ctx.restore();
      for(const [i,g] of gaps().entries()){
        const y=cy+((i?120:-120)*Math.cos(angle)+76*Math.sin(angle))*k;
        ctx.fillStyle=g<=m.limit?'#9bdfb7':'#ffd373';ctx.fillRect(kerb-g*k,y,g*k,2);
      }
    }
    const [front,rear]=gaps();info.textContent='前輪 '+Math.ceil(front)+' cm　後輪 '+Math.ceil(rear)+' cm　'+Math.round(speed*.036)+' km/h';
    requestAnimationFrame(frame);
  }
  reset();coachTip(hint,m.tip);requestAnimationFrame(frame);
}

missions.push({title:'長下坡的煞車溫度',type:'descent',ids:[181,295,1003,1079,1080,1081],tip:'前一段長下坡已讓煞車升溫。換低速檔，以引擎煞車穩住車速，再用腳煞車降到本關坡底目標 25 km/h。',lesson:'長下坡使用低速檔協助控制車速，視需要搭配腳煞車。持續使用腳煞車會使煞車鼓、煞車油升溫，可能出現焦味與制動力下降。'});
function descentTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),reading=node('span'),drive=node('div',undefined,'drive'),hint=node('p');
  hint.setAttribute('role','status');info.append(reading);box.append(info,drive,hint);
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint);
  let speed,distance,heat,gear,failed,started,last,engineMetres,braked;
  function reset(){
    speed=36;distance=0;heat=.55;gear=4;started=false;failed=false;engineMetres=0;braked=false;input.clear();
    coachTip(hint,m.tip);paint();
  }
  function paint(){
    drawStreetCamera(canvas,55+distance*3,camera(),{type:'descent',side:0});
    reading.textContent=Math.round(speed)+' km/h　距坡底 '+Math.max(0,Math.ceil(140-distance))+' m　'+gear+' 檔　煞車'+(heat>.86?'有焦味':heat>.6?'偏熱':'正常');
  }
  function shift(g){
    if(failed)return;
    gear=g;started=true;coachTip(hint,g===2?'二檔已接合。留意坡底距離，接近時用腳煞車補足減速。':'四檔的引擎煞車較弱，留意車速是否持續上升。');paint();
  }
  for(const [label,key,action] of [['二檔','Digit2',()=>shift(2)],['四檔','Digit4',()=>shift(4)],['腳煞車','KeyS',undefined]]){
    const b=button(label,()=>{});drive.append(b);input.bind(b,[key],action);
  }
  box.append(button('重新下坡',reset));
  function fail(text){failed=true;input.clear();coachTip(hint,text+'。可重新下坡再試。');}
  function tick(time){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(time-(last??time))/1000);last=time;
    if(!failed&&!document.hidden){
      const brake=input.has('腳煞車');
      if(brake)started=true;
      if(started){
        heat=Math.min(1.1,Math.max(.12,heat+(brake&&speed>1?.16:-.075)*dt));
        const braking=brake?(heat>.84?4:10):0;
        speed=Math.max(0,speed+((gear===4?2.7:(27-speed)*.8)-braking)*dt);
        const moved=speed*dt/3.6;distance+=moved;
        if(gear===2){engineMetres+=moved;if(brake&&speed>1)braked=true;}
        if(heat>=1)fail('連續使用腳煞車，已出現焦味，制動力下降');
        else if(speed>52)fail('車速持續上升，未能在這段坡道控制車速');
        else if(distance>=140){
          if(engineMetres>=70&&braked&&speed<=25){finish();return;}
          fail('坡底車速 '+Math.round(speed)+' km/h。提早用二檔控制車速，接近坡底時配合腳煞車降到 25 km/h 以下');
        }else if(distance>=97&&distance<105&&!brake)coachTip(hint,'距坡底約 40 公尺。觀察目前車速，平順踩放煞車。');
      }
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}

missions.push({title:'車隊年度驗車月曆',type:'inspectionCalendar',ids:[332,355,995,1086,974],tip:'這五部自用小客車都使用汽油。依今年車齡安排每車至少需要的定檢次數，按下月份可預約或取消。',lesson:'一般汽油自用小客車未滿五年免定檢，滿五年未滿十年每年至少一次，滿十年每年至少兩次。'});
missions.push({title:'營業小客車的年度定檢',type:'inspectionCalendar',commercial:true,ids:[328],tip:'這批是營業小客車。請按車齡安排今年最低必要定檢次數。',lesson:'營業小客車未滿五年者每年至少檢驗一次，滿五年起每年至少兩次。'});
missions.push({title:'氣體燃料車的首次定檢',type:'inspectionCalendar',gasFuel:true,ids:[972],tip:'三輛自用小客車都未滿五年，分別使用 LPG 或 CNG。為每輛安排年度最低必要的定期檢驗。',lesson:'依本題，未滿五年的 LPG 或 CNG 自用小客車，每年至少要有一次定期檢驗。'});
function inspectionCalendar(box,m,finish){
  const fleet=m.gasFuel?[['LPG 小客車',2],['CNG 小客車',3],['LPG 旅行車',4]]:[['青色五門車',4],['銀色旅行車',5],['藍色小客車',9],['紅色旅行車',10],['白色小客車',12]];
  const calendar=node('section',undefined,'inspection'),dates=node('div',undefined,'inspection-dates'),record=node('output'),caption=node('strong'),hint=node('p');
  hint.setAttribute('role','status');calendar.append(caption,dates,record);box.append(calendar,hint);
  const bookings=fleet.map(()=>new Set());let index=0;
  function render(){
    const [vehicle,age]=fleet[index],active=bookings[index];
    caption.textContent=vehicle+'　出廠滿 '+age+' 年';dates.replaceChildren();
    for(let month=1;month<=12;month++){
      const day=button(month+' 月',()=>{active.has(month)?active.delete(month):active.add(month);render();dates.children[month-1].focus();});
      day.setAttribute('aria-pressed',String(active.has(month)));dates.append(day);
    }
    record.textContent='本年最低必要預約　已排 '+active.size+' 次';
  }
  box.append(button('確認本車年度排程',()=>{
    const age=fleet[index][1],needed=m.gasFuel?1:m.commercial?(age<5?1:2):age<5?0:age<10?1:2;
    if(bookings[index].size!==needed){coachTip(hint,'這部車已滿 '+age+' 年。請按最低定檢次數排程，核對車齡與用途的門檻。');return;}
    if(++index===fleet.length){finish();return;}
    render();coachTip(hint,'已記錄上一部車。請核對下一部車的車齡。');
  }));
  render();coachTip(hint,m.tip);
}

// Each incoming vehicle has an actual observation and a separate service destination.
const serviceBatches=[
  {title:'排氣管前的四輛車',ids:[204,981,1065,1066],
    tools:['觀察排氣','量胎壓'],bays:['放行','檢修燃燒系統','檢查機油消耗'],
    cars:[
      ['冷車剛發動的汽油車','觀察排氣','出口滴出透明水珠，暖車後消失。',0,'冷車排氣凝結的水滴是正常現象。'],
      ['顧客反映機油減少','觀察排氣','排氣持續出現藍白煙。',2,'藍白煙和機油減少都指向燃燒機油。'],
      ['已達工作溫度的汽油車','觀察排氣','沒有可見煙色，也沒有異味或其他異常。',0,'正常汽油引擎的排氣通常無色。'],
      ['加油後動力不順','觀察排氣','排氣出口冒黑煙。',1,'黑煙要查燃燒不完全的原因。']]},
  {title:'煞車檢測線的交車單',ids:[926,1082,1083,1084],
    tools:['量左右輪制動力','測踏板行程','檢查轉向連動'],bays:['放行','停駛・檢修前輪制動','停駛・檢查油路與排氣','停駛・檢修轉向'],
    cars:[
      ['煞車時車頭向左偏','量左右輪制動力','滾筒顯示左前輪正常，右前輪制動力偏低。',1,'前輪制動力不均會使車頭偏向一邊。'],
      ['煞車踏感變軟','測踏板行程','踏板鬆軟且行程偏長，須排查油路內空氣。',2,'請在維修工位檢查油路，修復後再測試。'],
      ['檢查煞車輔助器','測踏板行程','踩住踏板發動引擎時，踏板下降約一吋，其餘制動測試正常。',0,'踏板隨輔助作用略降是正常反應。'],
      ['出車前轉動方向盤異常','檢查轉向連動','方向盤轉動，車輪沒有跟著改變方向。',3,'轉向已失靈，應停止行駛並送修。']]},
  {title:'輪胎工位的偏向測試',ids:[1075,1076,1078],
    tools:['量四輪胎壓','量胎紋','查看胎側'],bays:['調回指定冷胎壓並複測','更換輪胎並複測','放行'],
    cars:[
      ['直線行駛時偏向一邊','量四輪胎壓','同軸兩輪的讀值不一致，偏低的一輪無漏氣。',0,'先依車廠指定值調整各輪胎壓，再確認行駛方向。'],
      ['轉向反應變差、煞停距離變長','量胎紋','主溝已磨到磨耗指示點。',1,'過度磨損會影響轉向和煞車距離。'],
      ['擦到路緣後回廠','查看胎側','胎紋足夠，胎邊有突起及割傷。',1,'胎邊是輪胎結構較弱的位置，不能只看胎紋。']]},
  {title:'水溫異常的兩張維修單',ids:[978,986,1001],
    tools:['等待冷車再讀水位','檢查風扇傳動','檢查冷卻液循環','比對水溫紀錄'],bays:['放行','修復風扇皮帶','檢修水幫浦'],
    cars:[
      ['山路重載後水溫較平地高','比對水溫紀錄','氣溫與負載升高時讀值略升，恢復巡航後回到正常工作範圍。',0,'氣溫及行駛狀況都會影響水溫。'],
      ['高溫警示，車已安全停妥','等待冷車再讀水位','已冷卻，水位正常；風扇沒有轉動。',1,'水量正常仍可能因皮帶斷裂而過熱。','檢查風扇傳動','風扇皮帶已斷裂。'],
      ['另一輛過熱的車，已停妥','等待冷車再讀水位','已冷卻，水位正常，風扇傳動完整。',2,'水幫浦失效會阻礙循環而造成過熱。','檢查冷卻液循環','測試台顯示水幫浦不能建立循環。']]},
  {title:'儀表亮燈後的維修分流',ids:[914,992,1009],
    tools:['讀取亮燈系統','檢查輪胎外觀'],bays:['引擎診斷台','充電系統工位','制動系統工位','ABS 診斷台'],
    cars:[
      ['行駛中出現這個圖示','讀取亮燈系統','儀表自檢已結束，圖示仍亮著。',0,'這是引擎故障警示燈。',null,null,914],
      ['儀表亮起電瓶圖案','讀取亮燈系統','發動後持續亮，量測發電機端充電輸出偏低。',1,'充電警示燈對應發電機與電瓶充電系統。'],
      ['紅色煞車警示未熄','讀取亮燈系統','駐車煞車已解除，制動油路的自檢仍報警。',2,'煞車警示燈應轉交制動系統工位。'],
      ['黃色 ABS 燈持續亮','讀取亮燈系統','未踩煞車仍持續亮，自檢未通過。',3,'ABS 持續亮燈須檢修，自檢異常時不能當作防鎖死功能正在介入。']]}
];
serviceBatches.push({title:'方向盤與前輪的連動',ids:[975,1057,1058],tools:['檢查動力轉向油路','比較方向盤與前輪角度','比較輔助力'],bays:['檢修動力轉向','校正轉向間隙','放行'],
  cars:[
    ['方向仍能改變，但轉起來特別吃力','檢查動力轉向油路','液壓式動力轉向系統漏油，輔助力不足。',0,'先修復油路再交車。'],
    ['走直線時方向不穩','比較方向盤與前輪角度','方向盤轉過一大段，前輪才開始轉動。',1,'方向盤間隙過大會使轉向不穩。'],
    ['修復後的複驗','比較輔助力','啟用動力輔助後轉動方向盤所需的力變小，轉向連動、油路均正常。',2,'已確認輔助裝置能降低轉向操作力。']]});
for(const job of serviceBatches)missions.push({...job,type:'serviceBench',tip:'為每輛進廠車實作檢測，再派送到對應工位。',lesson:'這批車的檢測結果與後續工位均已核對。'});
function serviceBench(box,m,finish){
  const panel=node('section',undefined,'case-desk'),number=node('strong'),photo=node('img'),report=node('output');
  photo.width=80;photo.alt='進廠車輛的警示圖示';panel.append(number,photo,report);
  const tools=node('div',undefined,'row'),bays=node('div',undefined,'row'),hint=node('p');
  hint.setAttribute('role','status');box.append(panel,node('small','檢測工具'),tools,node('small','工位派送'),bays,hint);
  let index=0,step=0;
  function load(){
    const car=m.cars[index];step=0;number.textContent='進廠 '+(index+1)+'／'+m.cars.length+'　'+car[0];
    photo.hidden=!car[8];if(car[8])photo.src='signs/'+bank[car[8]-1].images[0];
    report.textContent='等待檢測結果';
  }
  for(const tool of m.tools)tools.append(button(tool,()=>{
    const c=m.cars[index],next=step===0?1:5;
    if(step>=(c[5]?2:1)){coachTip(hint,'已有檢測結果，請派送到適當工位。');return;}
    if(tool!==c[next]){coachTip(hint,'這項檢查還不能釐清目前的狀況。依報修紀錄及量測結果選工具。');return;}
    report.textContent=c[next+1];step++;coachTip(hint,c[5]&&step===1?'已取得初步結果，再檢查異常部位。':'已取得檢測結果，請決定本車去向。');
  }));
  m.bays.forEach((bay,i)=>bays.append(button(bay,()=>{
    const car=m.cars[index];
    if(step!==(car[5]?2:1)){coachTip(hint,'檢測尚未完成，先取得足夠的車況資料。');return;}
    if(i!==car[3]){coachTip(hint,'這個工位與檢測結果不符。請核對觀察紀錄再派送。');return;}
    coachTip(hint,car[4]);if(++index===m.cars.length){finish();return;}load();
  })));
  load();coachTip(hint,m.tip);
}
