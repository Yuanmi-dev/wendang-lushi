// Relative fuel use for comparisons on the same training car and fixed route.
const economyTests=[
  {title:'車速與風阻的定速台',mode:'speed',ids:[270,394],tip:'替同一輛教練車跑兩次相同里程。先依工單測 105 km/h，再調到題庫的 80～90 km/h 區間，測試並交付較省油的設定。'},
  {title:'發電機上的額外負載',mode:'load',ids:[988,996,1051],tip:'接妥啟動和運轉電源，在相同車速下比較加裝電器開、關時的燃料消耗。保留行車必需設備。'},
  {title:'冷車到工作溫度',mode:'warm',ids:[979,981,985],tip:'電腦噴射汽油車冷車起動。保持油門放開，觀察排氣，在相同車速下分別量測冷車與工作溫度的油耗。'},
  {title:'怠速中的交車區',mode:'idle',ids:[292],tip:'車已停妥等候交車。比較引擎怠速與熄火等待的油耗及廢氣，完成等候設定。'}
];
for(const m of economyTests)missions.push({...m,type:'economyLab',lesson:m.tip});
function economyLab(box,m,finish){
  const bench=node('section',undefined,'case-desk'),order=node('strong'),meter=node('output'),log=node('ol'),controls=node('div',undefined,'row'),hint=node('p');
  hint.setAttribute('role','status');bench.append(order,meter);box.append(bench,controls,log,hint);
  const speedTest=m.mode==='speed',load=m.mode==='load',warm=m.mode==='warm',idle=m.mode==='idle';
  let v=speedTest?105:idle?0:45,extra=true,hot=!warm,engine=!warm&&!load,pedal=false,observed=false,battery=false,generator=false;
  const readings=[];
  const fuel=()=>!engine?0:(idle?1:3.8+3*(85/Math.max(20,v))**2+2*(v/85)**3)*(extra&&load?1.21:1)*(hot?1:1.25);
  function update(){
    order.textContent=readings.length===2?'比對同一工單的兩筆紀錄':(readings.length?'第二趟':'第一趟')+(idle?'・定時等候':'・等里程測試');
    meter.textContent=(engine?'引擎運轉':'引擎停止')+'　'+v+' km/h'+(load?'　加裝電器'+(extra?'開':'關'):'')+(warm?'　'+(hot?'已達工作溫度':'冷車')+'　油門'+(pedal?'踩下':'鬆開'):'');
  }
  function action(label,fn){controls.append(button(label,()=>{fn();update();}));}
  function msg(s){coachTip(hint,s);}
  if(speedTest){
    const wrap=node('label','定速台車速　'),slider=node('input');slider.type='range';slider.min=60;slider.max=110;slider.step=1;slider.value=v;
    slider.oninput=()=>{v=Number(slider.value);update();};wrap.append(slider);bench.append(wrap);
  }
  if(load){
    action('接電瓶至起動馬達',()=>{battery=true;msg('起動電源已接妥。');});
    action('接發電機至運轉電路',()=>{generator=true;msg('引擎運轉時，發電機供應車上用電。');});
    action('切換加裝電器',()=>{extra=!extra;});
  }
  if(warm){
    action('切換油門踏板',()=>{pedal=!pedal;});
    action('查看排氣出口',()=>{if(engine&&!hot){observed=true;msg('冷車排氣出口滴下少量清水。暖機後會消失。');}else msg('請在低溫發動後查看排氣出口。');});
    action('以輕負載運轉至工作溫度',()=>{if(readings.length===1){hot=true;msg('水溫已穩定，使用同一里程重新量測。');}else msg('先保留低溫測試紀錄。');});
  }
  if(load||warm)action('發動引擎',()=>{
    if(load&&(!battery||!generator))msg('請先接好起動馬達的電源與運轉時的供電回路。');
    else if(warm&&pedal)msg('這部噴射汽油車低溫起動不必踩油門，先放開。');
    else{engine=true;msg('引擎已開始運轉。');}
  });
  if(idle)action('切換點火開關',()=>{engine=!engine;});
  function setting(){return speedTest?v:load?Number(extra):warm?Number(hot):Number(engine);}
  action(idle?'記錄等候一分鐘':'記錄一趟測試',()=>{
    if(readings.length>=2){msg('兩筆紀錄已齊，請交付設定。');return;}
    const first=!readings.length;
    if(!idle&&!engine||warm&&!observed||speedTest&&(first?v!==105:v<80||v>90)||load&&extra!==first||warm&&hot===first||idle&&engine!==first){
      msg(m.tip);return;
    }
    const value=fuel();readings.push({value,setting:setting()});
    log.append(node('li',(idle?(engine?'怠速':'熄火'):v+' km/h')+(load?(extra?'・電器開':'・電器關'):warm?(hot?'・工作溫度':'・冷車'):'')+'　相對耗油 '+value.toFixed(2)+(idle?(engine?'・有排氣':'・無引擎排氣'):'')));
    msg(first?'已保存基準，調整工單上的條件後再量一次。':'已完成對照，可交付較省油的設定。');
  });
  action('交付節能設定',()=>{
    if(readings.length!==2||setting()!==readings[1].setting||readings[1].value>=readings[0].value){msg('請完成兩趟對照，並把設備留在較省油的設定。');return;}finish();
  });update();msg(m.tip);
}

const ecoStreets=[
  {title:'前車尾燈與滑行距離',ids:[155,186,628],tip:'前車將減速。提早收油，留出車距，平順降速後再跟上。'},
  {title:'尖峰時間的節能送件',plan:true,ids:[231,300,307,761],tip:'先用導航選一條少走停的路線，再平順起步。留意前車與瞬時油耗，避免反覆急加速、急煞。'}
];
for(const m of ecoStreets)missions.push({...m,type:'ecoStreet',lesson:m.tip});
function ecoStreet(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),reading=node('span'),controls=node('div',undefined,'drive'),hint=node('p');
  info.append(reading);box.append(info,controls,hint);hint.setAttribute('role','status');
  const keys=drivingInput(box),camera=streetCameraControl(info,keys,paint);
  let x,v,lead,leaderV,started,last,failed,coasted,slowed,route,stress;
  function reset(){
    x=60;v=m.plan?0:32;lead=205;leaderV=30;started=false;failed=false;coasted=false;slowed=false;route='';stress=0;keys.clear();coachTip(hint,m.tip);paint();
  }
  for(const [name,key] of [['輕踩油門','KeyW'],['緩煞','KeyS'],['重踩油門','KeyF'],['急煞','Space']]){
    const b=node('button',name);controls.append(b);keys.bind(b,[key]);
  }
  if(m.plan)for(const [name,tag] of [['市中心・回堵','jam'],['河濱路・順暢','open']]){
    controls.append(button(name,()=>{
      if(started||failed)return;route=tag;coachTip(hint,tag==='jam'?'市中心一路走停。出發前可重新規劃。':'已採用車流較順暢的路線，輕踩油門起步。');
    }));
  }
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function paint(){
    if(!Number.isFinite(x))return;
    drawStreetCamera(canvas,x,camera(),{type:m.type,side:0,grip:{pose:[x,153,0],eco:true,other:lead,slow:leaderV<28}});
    reading.textContent=Math.round(v)+' km/h　車距 '+Math.max(0,Math.round((lead-x-41)/4))+' m　'+(keys.has('重踩油門')?'瞬時耗油高':keys.has('輕踩油門')?'平順供油':'收油')+(m.plan&&route?'　'+(route==='jam'?'市中心':'河濱路'):'');
  }
  function fail(reason){failed=true;keys.clear();coachTip(hint,reason+'。重新起步再試。');}
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      const gas=keys.has('輕踩油門'),hard=keys.has('重踩油門'),brake=keys.has('緩煞'),slam=keys.has('急煞');
      if(!started&&(gas||hard)){
        if(m.plan&&route!=='open'){keys.clear();coachTip(hint,'先比較兩條路線的壅塞情況，規劃減少走停的行程。');}
        else started=true;
      }
      if(started){
        const previous=v;
        v=Math.max(0,Math.min(48,v+(slam?-28:brake?-9:hard?18:gas?5:-2.6)*dt));x+=v*dt*1.08;
        const slowing=x>=170&&x<350;
        leaderV+=Math.max(-8*dt,Math.min(6*dt,(slowing?19:30)-leaderV));lead+=leaderV*1.08*dt;
        if(slowing&&!gas&&!hard&&previous>v){coasted=true;if(v<25)slowed=true;}
        if(hard||slam)stress+=dt;
        if(stress>.42)fail('急加速或急煞會增加這趟行程的耗油與排放。觀察前車，提早收油');
        else if(lead-x-41<28)fail('車距不足，看到前車減速時就應收油');
        else if(x>350&&(!coasted||!slowed))fail('前車減速期間未完成平順減速。本關練習目標為 25 km/h 以下');
        else if(x>525){keys.clear();finish();return;}
        else if(slowing&&!slowed)coachTip(hint,'前車開始減速。先收油滑行，必要時緩煞，本關練習目標為 25 km/h 以下。');
      }
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}
