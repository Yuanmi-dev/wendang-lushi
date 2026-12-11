// The scene is surveyed from a safe viewpoint. The distance control deploys a
// warning remotely in the exercise and never asks the player to walk in traffic.
const incidentScenes=[
  {title:'夜間國道擦撞',ids:[889,890,894,896,897,901,903,905,906,907,910,953,954,966,968],highway:true,injury:false,
    tip:'夜間兩車已在國道停下，無人傷亡，兩車均可行駛。先警示後車，保留跡證，再淨空車道。'},
  {title:'國道傷者等待救援',ids:[902,918,920,923,937,939,965,260,967],highway:true,injury:true,
    tip:'國道碰撞，有人受傷，兩車均無法移動。你已停車，現場有人可以協助通報。'},
  {title:'巷口擦撞的紀錄',ids:[896,907,910,953,954,957,961],highway:false,injury:false,
    tip:'時速 30 公里的道路上發生擦撞，車已停下。雙方無人受傷、車仍可行駛，路旁有目擊者。'}
];
for(const scene of incidentScenes)missions.push({...scene,type:'incident',lesson:scene.injury?'已請求救護、通報警方並保留現場，等待救援人員接手。':'已記錄車輛位置與碰撞痕跡，車輛移到安全處，等候處理。'});
function incidentTask(box,m,finish){
  const plan=node('section',undefined,'incident-plan'),display=node('output'),status=node('p');
  const controls=node('div',undefined,'row'),tool=node('div',undefined,'incident-tools');
  status.setAttribute('role','status');plan.setAttribute('aria-label','由安全處觀察事故位置');
  const carA=node('span','甲車','crash-car car-a'),carB=node('span','乙車','crash-car car-b');
  const warning=node('span','△','incident-warning'),guard=node('span','安全區','incident-guard');
  warning.hidden=true;plan.append(carA,carB,warning,guard);
  box.append(node('p',m.tip),plan,display,tool,controls,status);
  const flags=new Set(),shots=new Set(),targets=[];
  const hint=text=>coachTip(status,text);
  const marker=node('input');marker.type='range';marker.min=0;marker.max=m.highway?150:50;marker.step=1;marker.value=0;
  const meter=node('output'),label=node('label','三角牌距車尾 ');label.append(meter,marker);tool.append(label);
  function distance(){meter.textContent=marker.value+' 公尺';}marker.oninput=distance;distance();
  function update(){
    display.textContent=(m.injury?'有人受傷':'無人傷亡')+'　｜　'+(flags.has('safe')?'人員已退避':'等待退避')+'　｜　'+(flags.has('moved')?'車道已淨空':'車輛在現場');
    plan.classList.toggle('warn-on',flags.has('flash'));plan.classList.toggle('road-clear',flags.has('moved'));
  }
  function add(label,fn){
    const b=button(label,()=>{fn();update();});controls.append(b);return b;
  }
  add('開啟危險警告燈',()=>{flags.add('flash');hint('雙黃燈已開。確認自身安全後設置警告標誌。');});
  add('放置三角牌',()=>{
    const d=Number(marker.value);
    if(!flags.has('flash')){hint('先開啟危險警告燈，讓後方車輛及早發現事故。');return;}
    if(m.highway?d!==100:d<5||d>30){hint(m.highway?'本事故題設定在車後 100 公尺處。調整標誌的位置。':'這段低速道路的放置範圍為車後 5 至 30 公尺。');return;}
    flags.add('marker');warning.hidden=false;warning.setAttribute('aria-label','車後 '+d+' 公尺');hint('後方已有警示。請可自行移動的人員退避到安全處。');
  });
  add('人員退避至安全處',()=>{flags.add('safe');hint('可自行移動的人員已離開車道，在安全處通報及等候。');});
  add(m.highway?'1968 App 警政報案':'模擬撥打 110',()=>{
    flags.add('police');hint(m.highway?'已模擬通報國道公路警察，提供位置、行車方向及傷亡狀況。':'警方已收到模擬通報。');
  });
  if(m.injury)add('通知 119 請求救護',()=>{flags.add('rescue');hint('已模擬通知消防救護並回報傷者位置，依派遣員指示協助。');});
  if(!m.highway)add('尋訪目擊者',()=>{flags.add('witness');hint('已在安全處記下目擊者聯絡方式，可提供現場員警。');});
  if(!m.injury){
    for(const [id,name] of [['a','甲車位置'],['b','乙車位置'],['impact','碰撞痕跡']]){
      const b=button(name,()=>{
        if(!flags.has('safe')){hint('先退避到安全處，再從安全位置取景。');return;}
        shots.add(id);b.setAttribute('aria-pressed','true');hint('已記錄'+name+'。已記錄 '+shots.size+' / 3 處。');
      });b.className='evidence evidence-'+id;b.setAttribute('aria-pressed','false');plan.append(b);targets.push(b);
    }
  }
  add('移車到路旁',()=>{
    if(m.injury){hint('兩車無法移動且有人受傷。留下車輛及跡證，通報並等候救護。');return;}
    if(!flags.has('flash')||!flags.has('marker')||shots.size<3){hint('移車前要先做好警示，從安全處記錄兩車位置與衝撞處。');return;}
    flags.add('moved');targets.forEach(b=>b.hidden=true);hint('車輛已移到不妨礙交通處。人員在安全區等候警方。');
  });
  add('在安全處交接現場',()=>{
    if(!flags.has('safe')||!flags.has('flash')||!flags.has('marker')){hint('請確認人員已退避，危險警告燈和車後警示都已就位。');return;}
    if(!flags.has('police')||m.injury&&!flags.has('rescue')){hint('檢查通報紀錄。有人受傷要請求救護，事故也要通報警方。');return;}
    if(!m.injury&&!flags.has('moved')){hint('車仍停在車道上。安全記錄跡證後，將可行駛的車移到路旁。');return;}
    if(!m.highway&&!flags.has('witness')){hint('路旁有目擊者。請在安全處取得聯絡資料供交接。');return;}
    finish();
  });
  hint('事故現場已停車。請依路段與傷亡狀況處置；通報按鍵只用於本關模擬。');update();
}

missions.push(
  {title:'車輪卡在平交道',type:'railRescue',ids:[142,144,146,152],tip:'模擬演練：車已熄火，乘客在安全處。從平交道旁的設備通報，依列車位置決定能否移車。',lesson:'按下緊急按鈕，安全許可時設法移車。列車接近就要放棄車輛，立即往兩側空曠處避難。'},
  {title:'護欄外的平交道通報',type:'railRescue',phone:true,ids:[165],tip:'人員已撤到護欄外，目前無法接近平交道緊急鈕。請在模擬手機撥鐵路緊急通報專線，報出位置與障礙。',lesson:'軌道有障礙可用平交道緊急按鈕，或撥打免付費緊急通報電話 1933。'}
);
function railRescueTask(box,m,finish){
  const diagram=node('div',undefined,'rail-site'),controls=node('div',undefined,'row'),hint=node('p');
  hint.setAttribute('role','status');
  const vehicle=node('span','故障車','rail-stall'),train=node('span','列車','rail-train'),notice=node('output');
  diagram.append(vehicle,train);box.append(diagram,notice,controls,hint);
  let notified=false,attempted=false,near=false;
  function state(){
    diagram.classList.toggle('approaching',near);diagram.classList.toggle('pushing',attempted);
    notice.textContent='平交道 A17　｜　'+(notified?'行控已收到警示':'尚未通報')+'　｜　'+(near?'列車接近':'列車尚遠');
  }
  if(m.phone){
    const phone=numericEntry('模擬電話號碼','','tel');phone.input.type='tel';controls.append(phone.group);
    controls.append(button('模擬撥號',()=>{
      notified=phone.digits()==='1933';phone.mark(notified?'':'請核對鐵路緊急通報號碼。');if(!notified)phone.input.focus();state();coachTip(hint,notified?'行控中心已接通。請回報現場位置與障礙。':'未接通鐵路緊急通報專線。請確認號碼。');
    }),button('回報 A17 軌道有故障車',()=>{if(notified)finish();else coachTip(hint,'先接通鐵路緊急通報專線。');}));
  }else{
    const alarm=button('緊急按鈕',()=>{notified=true;state();coachTip(hint,'行控已收到警示。現場回報列車仍遠，可嘗試移車，隨時注意來車。');});
    alarm.className='track-alarm';diagram.append(alarm);
    controls.append(button('嘗試將車推離軌道',()=>{
      if(!notified){coachTip(hint,'先按下軌道旁的緊急按鈕，讓行控收到警示。');return;}
      if(near){coachTip(hint,'列車已接近！立刻放棄移車，撤往兩側空曠處。');return;}
      attempted=true;near=true;state();coachTip(hint,'車輪仍卡住，列車已接近！立即停止推車，撤到兩側空曠處。');
    }),button('撤到兩側空曠處',()=>{
      if(near){finish();return;}
      coachTip(hint,'人員已退出軌道。'+(notified?'演練下一步由現場人員確認安全後嘗試移車。':'從安全處按下緊急按鈕通報。'));
    }));
  }
  state();coachTip(hint,m.tip);
}

const breakdownRuns=[
  {title:'失去動力後的國道路肩',ids:[171,206,686,893,900,938],tip:'車失去動力。開雙黃燈，利用餘速往右滑到路肩，停妥後處理人員與警示標誌。'},
  {title:'市區拋錨的車尾警示',city:true,ids:[642,993],tip:'車輛已在擁擠的市區道路拋錨，無法移動。處置現場並安排救援。'}
];
for(const m of breakdownRuns)missions.push({...m,type:'breakdown',lesson:m.tip});
function breakdownTask(box,m,finish){
  const hint=node('p');hint.setAttribute('role','status');
  let hazards=false,secured=false,x=25,y=153,speed=46,started=false,failed=false,last,clock=0;
  let canvas,reading,keys,camera,tilt,flash;
  if(m.city){setupSite();return;}
  box.classList.add('works-drive');canvas=roadCanvas(box,m.tip);
  const info=node('p',undefined,'road-info'),controls=node('div',undefined,'drive');reading=node('span');info.append(reading);box.append(info,controls,hint);
  keys=drivingInput(box);camera=streetCameraControl(info,keys,paint);
  for(const [name,key] of [['向左','KeyA'],['向右','KeyD'],['煞車','KeyS']]){
    const b=node('button',name);controls.append(b);keys.bind(b,[key]);
  }
  flash=node('button','危險警告燈');controls.append(flash);keys.bind(flash,['KeyH'],()=>{
    if(failed)return;hazards=!hazards;flash.setAttribute('aria-pressed',hazards);paint();
  });
  tilt=tiltSteering(box,controls,hint);
  const take=button('接手方向盤',()=>{if(!failed){started=true;take.disabled=true;coachTip(hint,'車輛正在滑行。注意右側路肩，開啟警告燈後再移入。');}});
  controls.append(take);const retry=button('重新起步',()=>playMission(missions.indexOf(m)));retry.className='reset-drive';box.append(retry);
  function paint(){
    drawStreetCamera(canvas,x,camera(),{type:m.type,side:0,grip:{pose:[x,y,0],shoulderCourse:true,lead:1400,hazards,clock,breakdown:true}});
    reading.textContent=Math.round(speed)+' km/h　'+(y<180?'主線':'路肩')+'　雙黃燈'+(hazards?'開':'關');
  }
  function tick(t){
    if(!box.isConnected||secured)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&started&&!document.hidden){
      clock+=dt;speed=Math.max(0,speed-(keys.has('煞車')?17:2.4)*dt);x+=speed*1.1*dt;
      y+=(Number(keys.has('向右'))-Number(keys.has('向左'))||tilt())*Math.min(speed,24)*dt;
      if(y<132||y>203||y>174&&!hazards||speed===0&&(y<183||!hazards)){
        failed=true;keys.clear();coachTip(hint,'車輛尚未安全停靠。開雙黃燈、利用餘速進入路肩，再平穩煞停。');
      }else if(speed===0){
        secured=true;keys.clear();canvas.remove();info.remove();controls.remove();retry.remove();setupSite();return;
      }
    }
    paint();requestAnimationFrame(tick);
  }
  coachTip(hint,m.tip);paint();requestAnimationFrame(tick);
  function setupSite(){
    let passengers=false,placed=false;
    const plan=node('section',undefined,'incident-plan'),truck=node('span','故障車','crash-car car-a'),guard=node('span',m.city?'路側安全處':'護欄外','incident-guard'),marker=node('img'),read=node('output');
    marker.src='signs/'+bank[685].images[0];marker.alt='車輛故障標誌';marker.width=37;marker.style.position='absolute';marker.style.top='45%';marker.hidden=true;
    plan.append(truck,guard,marker);box.append(plan,read,hint);
    const controls=node('div',undefined,'row');box.append(controls);
    const update=()=>{plan.classList.toggle('warn-on',hazards);read.textContent=(passengers?'人員已退避':'人員待退避')+'　'+(placed?'故障標誌已就位':'故障標誌待設置');};
    function act(label,fn){controls.append(button(label,()=>{fn();update();}));}
    if(m.city)act('開啟危險警告燈',()=>{hazards=true;coachTip(hint,'已警示後方，現在確認人員和標誌位置。');});
    act(m.city?'移到路側安全處':'全員移至護欄外',()=>{passengers=true;guard.textContent='全員已退避';});
    let slider;
    if(!m.city){
      const label=node('label','從安全處部署・距車尾 '),d=node('output');slider=node('input');slider.type='range';slider.min=0;slider.max=150;slider.step=1;slider.value=0;
      slider.oninput=()=>d.textContent=slider.value+' m';slider.oninput();label.append(d,slider);box.insertBefore(label,controls);
    }
    function setMarker(correct){
      if(!hazards||!correct){coachTip(hint,m.city?'開啟雙黃燈。交通擁擠且無法移車，本關標誌要掛在車尾。':'本關為故障車；將標誌部署在車尾後方 50～100 公尺。');return;}
      placed=true;marker.hidden=false;marker.style.left=m.city?'40%':(35-Number(slider.value)*.25)+'%';coachTip(hint,'警示位置已驗收。確認人員安全，安排拖救。');
    }
    if(m.city){act('立在車頭前',()=>setMarker(false));act('懸掛於車身後部',()=>setMarker(true));}
    else act('部署故障標誌',()=>setMarker(Number(slider.value)>=50&&Number(slider.value)<=100));
    act('通報位置並安排拖救',()=>{
      if(!hazards||!placed||!passengers){coachTip(hint,'尚有人員或車輛未受防護。核對雙黃燈、故障標誌及人員位置。');return;}finish();
    });
    update();coachTip(hint,m.city?m.tip:'車已離開主線。人員退到護欄外，在模擬場景部署後方標誌並通報位置。');
  }
}
