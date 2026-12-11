// Each task names the official items whose tested action is practiced here.
const missions = [
  {title:'巷口的人行道', type:'pedestrian', ids:[1090,1097,310], tip:'開往街口，留意行人的動向。', lesson:'行人踏上穿越道時，留出至少 3 公尺停讓；等行人通過再起步。'},
  {title:'末班列車', type:'rail', ids:[147,153], tip:'開過前方平交道，觀察警示燈和柵欄。', lesson:'紅燈閃爍就要在停止線前停下。即使柵欄還沒放平，也要等警示解除並確認安全。'},
  {title:'下一個車道', type:'lane', ids:[8,629,802,829,832,834,836,838], tip:'開到左側黃色區。用方向燈、照後鏡、轉向和踏板完成換道。', lesson:'變換車道要全程顯示方向燈；確認照後鏡與死角，完成後再關燈。'},
  {title:'故障的市區小車', type:'marker', ids:[931,911], limit:'行車時速 40 公里的路段', low:5,high:30,scale:50,tip:'車子拋錨無法移置。把三角牌設在能提醒後車的位置。',lesson:'本題的路段條件下，三角牌應在車後 5 至 30 公尺。'},
  {title:'雙向道路擦撞的警戒線',type:'marker',ids:[955],limit:'一般道路・事故現場・本段速限 60 km/h',low:50,high:50,scale:100,tip:'兩車擦撞，已開啟危險警告燈。依這段道路的速限，在車後部署事故警告標誌。',lesson:'本題事故發生在速限超過 50 至 60 公里的路段，車後警戒位置為 50 公尺。'},
  {title:'較快的車流', type:'marker', ids:[916], limit:'速限超過 40 公里的普通道路', low:30,high:100,scale:125,tip:'同一台車換了路段。觀察速限，再部署三角牌。',lesson:'本題指定速限超過 40 公里的普通道路，故障標誌設在車後 30 至 100 公尺。'},
  {title:'國道故障通報', type:'marker', ids:[888,891],limit:'國道高速公路・故障車無法滑離車道',low:100,high:Infinity,scale:150,tip:'故障車已開啟危險警告燈。從俯視圖標出後方警戒位置。',lesson:'本題的故障車無法滑離國道車道，應在車後至少 100 公尺設置故障標誌。'},
  {title:'山路上的兩束光',type:'lights',ids:[707,265,843,846,848],tip:'開過無照明的郊區路段，留意前方的光。',lesson:'無照明且前方無車時，遠光能增加視距；會車前改用近光，避免讓對向駕駛眩目。'},
  {title:'高速公路的空隙',type:'following',ids:[749,751],tip:'晴天，前車以 90 km/h 巡航。調整速度，拉出安全車距後跟上車流。',lesson:'正常天候下，小型車在高速或快速公路以 90 km/h 行駛，至少要留 45 公尺。'},
  {title:'閃紅燈的巷口',type:'redFlash',ids:[466,509],tip:'接近支道路口，觀察閃燈與橫向車流。',lesson:'閃紅燈先停車。停在線前，左右確認安全後再起步。'},
  {title:'閃黃燈的幹道',type:'amberFlash',ids:[562,509,476],tip:'前方是閃黃燈路口。控制車速，察看左右。',lesson:'閃黃燈要減速接近、左右察看，安全時小心通過。'},
  {title:'對向車的左方向燈',type:'oncomingTurn',ids:[1091],tip:'接近路口時留意對向車的方向燈與速度。提早減速，等它通過後再確認路口。',lesson:'看見方向燈仍要觀察實際車速與行進方向，確認安全後才通過。'},
  {title:'箱型車擋住了什麼',type:'blindSpot',ids:[1095],tip:'對向箱型車正擋住一部分路口視線。點一下可能有車駛出的遮蔽邊緣，再等視線恢復。鍵盤可用方向鍵移動準星、空白鍵標記。',lesson:'對向車輛後方可能有車駛出。找出遮蔽範圍，減速觀察到視線恢復後再前進。'},
  {title:'綠燈亮了，左車仍在動',type:'greenConflict',ids:[1094,561],tip:'你在停止線前等到綠燈，但左側來車仍快速接近。按住煞車等候，等路口淨空後再左右察看、起步。',lesson:'綠燈起步前先確認橫向車輛停下或已通過。'},
  {title:'無號誌街口的機車',type:'bikeConflict',ids:[1092],tip:'前方無號誌路口有機車從右側接近。放慢速度、準備停車，確認機車通過再進入。',lesson:'機車未減速接近路口時，要先減速並預作停車準備。'},
  {title:'綠燈下的救護車',type:'ambulance',ids:[160],tip:'綠燈路口傳來救護車警號，找出來車並留出通道。',lesson:'綠燈時遇執行任務的緊急車輛，仍應避讓，待其通過再行駛。'},
  {title:'雨後的積水路',type:'wetRoad',ids:[321,951,303],tip:'前方積水，路旁有行人。留意入水車速與離開積水後的煞車。',lesson:'經過行人旁的積水路段要減速，避免濺水。車輛完全離開積水後，輕踩煞車確認作用。'},
  {title:'紅線外接乘客',type:'curb',ids:[96,215],tip:'沿路找合法的臨停位置，將整台車停在紅線外。',lesson:'紅色實線路段連臨時停車也禁止。先駛離禁停區，再停妥讓乘客上下車。'},
  {title:'消防栓前留空',type:'hydrant',ids:[344],tip:'到街尾接人。停妥時，整台車都要避開消防栓的禁停範圍。',lesson:'消防栓五公尺以內不得臨時停車，要從最靠近消防栓的車身位置量距離。'},
  {title:'隧道入口的光',type:'tunnel',ids:[781,640],tip:'路上有限速牌。入隧道前開啟頭燈，控制車速駛到出口。',lesson:'在隧道內行駛應開亮頭燈，並遵守現場標示的速限。'},
  {title:'街口提前打燈',type:'rightTurn',ids:[7,833,835,589,611,612,847],tip:'你已在外側車道。提早打右方向燈，在路口向右轉，出彎後關燈。',lesson:'外側車道右轉時，距路口三十公尺前就要顯示方向燈，並持續到完成轉彎。'},
  {title:'隧道內的故障警戒',type:'marker',ids:[899],limit:'高速公路隧道・故障車已停妥待援',low:100,high:100,scale:125,tip:'在隧道俯視圖量距，為後方來車放置警告標誌。',lesson:'本題指定高快速公路隧道內的緊急停車，要在故障車後方一百公尺處設置標誌。'},
  {title:'柵欄升著的平交道',type:'railFlag',ids:[145],tip:'柵欄故障升著。前方看守員會舉旗，留意他的指揮。',lesson:'遮斷器故障時，仍須依看守人員的旗號減速停車，等候指揮通行。'},
  {title:'無柵欄的鄉間鐵道',type:'openRail',ids:[166,351,789],tip:'接近鐵道標誌後慢行，在距第一條鋼軌 3～6 公尺處停穩。看、聽兩側，再通過。',lesson:'無人看守且無警示設備的平交道，減速至時速 15 公里以下，於軌道外 3～6 公尺暫停，看、聽兩端確認安全。'},
  {title:'鐵軌另一側的車尾',type:'railQueue',ids:[151,788,317],tip:'前車正在過平交道。先看出口有沒有足夠空間容納整輛車。',lesson:'前車還沒駛離足夠距離時，停在停止線前等候，等出口能容納整車再通過。'},
  {title:'國道客運的乘車點名',type:'belts',bus:true,ids:[768],tip:'這班大客車上國道前，逐席協助駕駛及本班乘客扣上安全帶。',lesson:'本題的大客車駕駛及年滿四歲乘客都需繫安全帶。'},
  {title:'全車扣好再出發',type:'belts',ids:[93],tip:'今天有四人同行。點座位扣上安全帶，再試著出發。',lesson:'駕駛、前座與小客車後座乘客都要繫妥安全帶。'},
  {title:'上車調整頭枕',type:'headrest',ids:[1061],tip:'移動高度滑桿，對齊頭枕中心和耳朵上緣，再固定頭枕。',lesson:'調整駕駛座頭枕，讓中心點與耳朵上緣同高。'},
  {title:'胎壓警示亮了',type:'tires',ids:[703,143,163],tip:'你已停在安全處。逐輪接上胎壓計，對照這台車的標示調整後再上路。',lesson:'胎壓警示持續亮起時，盡快到安全處檢查四輪。平時也要定期量測，依車輛標示維持正常胎壓。'},
  {title:'路邊起步左轉的穿越道',type:'leftTurn',crosswalk:true,ids:[1100],tip:'在路邊準備左轉，先打左方向燈。路口有人過街，察看穿越道，等行人通過才沿箭頭起步。',lesson:'準備左轉時先顯示方向燈，確認穿越道沒有行人後再行駛。'},
  {title:'路口中心左轉',type:'leftTurn',ids:[614],tip:'沿導航箭頭前進，提前打左方向燈，到路口中心再向左轉。',lesson:'從內側車道左轉，應在路口三十公尺前顯示方向燈，行至路口中心處左轉。'},
  {title:'公車站外接人',type:'busStop',ids:[803],tip:'乘客在公車站附近。量好車身與站牌的距離，再停妥接人。',lesson:'公共汽車招呼站十公尺內不得臨時停車。'},
  {title:'放學時的校門口',type:'school',ids:[345,346],tip:'前方是校門口，孩子正在人行道上等候。本關慢行練習目標為 15 km/h 以下，請提早收油。',lesson:'行經學校標誌路段應減速慢行，準備隨時停車。除緊急或危險情況外，不得鳴按喇叭。'},
  {title:'綠燈亮了，人還在走',type:'greenCross',ids:[472],tip:'前方是紅燈，行人正在穿越。留意轉綠時行人走到哪裡。',lesson:'即使號誌已轉綠，仍應持續暫停，等行人安全通過才起步。'},
  {title:'白手杖經過巷口',type:'caneCross',ids:[447,465,508],tip:'前方路口沒有穿越道線。注意白手杖，提早停車並留出較寬的安全距離。',lesson:'即使路口沒有穿越道線，也要停讓。遇到持白手杖的行人，應留出較寬的安全距離。'},
  {title:'同時抵達，右側有車',type:'rightPriority',ids:[482,584,484,516],tip:'沒有號誌，兩條路的車道數相同。你和右方直行車同時接近路口，請判斷誰先走。',lesson:'未區分幹支線、車道數相同的無號誌路口，兩車同為直行時，左方車應讓右方車先行。'},
  {title:'號誌熄了的支線道',type:'darkSignal',ids:[555,496],tip:'號誌故障，沒有人指揮。你在設有讓路標誌的支線道上，幹線道有車接近。',lesson:'號誌故障且無人指揮時，支線道車輛應讓幹線道車輛先行。'},
  {title:'百公里的跟車間距',type:'following100',ids:[229],tip:'晴天高速公路，前車時速 100 公里。用踏板調整兩車間距，再穩定跟車。',lesson:'正常天候下，小型車以 100 km/h 行駛時，至少保持 50 公尺車距。'},
  {title:'前車揚起的水霧',type:'spray',ids:[828,633,696],tip:'前車激起水霧，視線變差。開啟頭燈，減速拉開車距。本關練習目標為 45 公尺。',lesson:'前車水霧影響視線時，要開頭燈並增加車距，留出隨時能煞停的空間。45 公尺是本情境的練習目標。'}
];

function missionKey(m){return m.type+':'+(m.saveId??m.ids[0]);}
function missionMenu(){
  const box=card('筆試實戰');
  const covered=new Set(missions.flatMap(m=>m.ids));
  box.append(node('p','已改編 '+covered.size+' / '+bank.length+' 題，共 '+missions.length+' 個操作關卡。完成後可翻看對應原題。'));
  const list=node('div',undefined,'choices');
  const search=node('input');search.type='search';search.className='mission-search';
  search.placeholder='搜尋關卡名稱或考題編號';search.setAttribute('aria-label',search.placeholder);
  function filter(){
    const query=search.value.trim(),id=Number(query);
    list.replaceChildren();
    missions.forEach((m,i)=>{
      if(query&&!m.title.includes(query)&&!m.ids.includes(id))return;
      list.append(button((progress.driven?.includes(missionKey(m))?'✓　':'')+m.title,()=>playMission(i)));
    });
    if(!list.childElementCount)list.append(node('p','找不到對應關卡，可換個名稱或題號。'));
  }
  search.oninput=filter;filter();box.append(search,list,button('回練習場',home));
}
function playMission(index){
  const m=missions[index], box=card(m.title);
  box.append(node('small','實戰 '+(index+1)+' / '+missions.length));
  function finish(){
    const key=missionKey(m);
    progress.driven=[...new Set([...(progress.driven||[]),key])];save();
    const result=card('完成・'+m.title);
    result.append(node('p',m.lesson));
    const detail=node('details');detail.append(node('summary','對照官方原題（'+m.ids.length+' 題）'));
    for(const id of m.ids){
      const q=bank[id-1];detail.append(node('h3',q.video?'危險感知 '+(id-1090):'第 '+id+' 題'),node('p',q.stem),node('p','官方答案：'+q.options[q.answer-1]));
      for(const [i,file] of (q.images||[]).entries()){
        const img=document.createElement('img');img.src='signs/'+file;img.alt='原題 '+id+' 圖 '+(i+1);img.width=96;detail.append(img);
      }
      if(q.video)detail.append(link('觀看官方影片',q.video));
    }
    result.append(detail);const actions=node('div',undefined,'row');
    actions.append(button('再練一次',()=>playMission(index)),button(index+1<missions.length?'下一個路況':'回實戰地圖',()=>index+1<missions.length?playMission(index+1):missionMenu()));result.append(actions);
  }
  if(m.type==='lane'){const p=driveExercise('lane',finish);box.append(node('small','按住前進，同時按左右轉向。鍵盤可按住 W＋A 或 W＋D。'),p);p.focus();}
  else if(['belts','headrest','tires'].includes(m.type))inspectionTask(box,m,finish);
  else if(['caseFile','handover','interlock'].includes(m.type))caseworkTask(box,m,finish);
  else if(m.type==='workshop'||m.type==='practiceJob')workshopTask(box,m,finish);
  else if(m.halt&&m.go)officerTask(box,m,finish);
  else if(m.type==='signCrew')signCrewTask(box,m,finish);
  else if(m.type==='signRoute')signRouteTask(box,m,finish);
  else if(m.type==='registryDesk')registryDesk(box,m,finish);
  else if(m.type==='railRescue')railRescueTask(box,m,finish);
  else if(m.type==='roadworks')roadworksTask(box,m,finish);
  else if(m.type==='nightRoute')nightRouteTask(box,m,finish);
  else if(m.type==='truckConflict')truckConflictTask(box,m,finish);
  else if(m.type==='circleDrive')circleDriveTask(box,m,finish);
  else if(m.type==='markedRoad')markedRoadTask(box,m,finish);
  else if(m.type==='overtake')overtakeTask(box,m,finish);
  else if(m.type==='curbRun')curbRunTask(box,m,finish);
  else if(m.type==='brakeTrack')brakeTrackTask(box,m,finish);
  else if(m.type==='inspectionCalendar')inspectionCalendar(box,m,finish);
  else if(m.type==='ecoStreet')ecoStreet(box,m,finish);
  else if(m.type==='economyLab')economyLab(box,m,finish);
  else if(m.type==='breakdown')breakdownTask(box,m,finish);
  else if(m.type==='gestureCourse')gestureCourse(box,m,finish);
  else if(m.type==='stoppingTrial')stoppingTrial(box,m,finish);
  else if(m.type==='approachTurn')approachTurnTask(box,m,finish);
  else if(m.type==='crossingFilm')crossingFilm(box,m,finish);
  else if(m.type==='measurement')measurementTask(box,m,finish);
  else if(m.type==='lanePatrol')lanePatrol(box,m,finish);
  else if(m.type==='signTour')signTourTask(box,m,finish);
  else if(m.type==='sharedStreet')sharedStreetTask(box,m,finish);
  else if(m.type==='tunnelEscape')tunnelEscapeTask(box,m,finish);
  else if(m.type==='routeBoard')routeBoardTask(box,m,finish);
  else if(m.type==='junctionOrder')junctionOrderTask(box,m,finish);
  else if(m.type==='driverLab')driverLab(box,m,finish);
  else if(m.type==='laneGate')laneGateTask(box,m,finish);
  else if(m.type==='walkIsland')walkIsland(box,m,finish);
  else if(m.type==='hornCourse')hornCourse(box,m,finish);
  else if(m.type==='corridor')corridorTask(box,m,finish);
  else if(m.type==='narrowCourse')narrowTask(box,m,finish);
  else if(m.type==='interchange')interchangeTask(box,m,finish);
  else if(m.type==='signalCourse')signalCourse(box,m,finish);
  else if(m.type==='serviceBench')serviceBench(box,m,finish);
  else if(m.type==='shoulderCourse')shoulderCourse(box,m,finish);
  else if(m.type==='visibility')visibilityTask(box,m,finish);
  else if(m.type==='grip')gripTask(box,m,finish);
  else if(m.type==='convoy')convoyTask(box,m,finish);
  else if(m.type==='speedZone')speedZoneTask(box,m,finish);
  else if(m.type==='tramCross')tramCrossTask(box,m,finish);
  else if(m.type==='openRail')openRailTask(box,m,finish);
  else if(m.type==='blindSpot')blindSpotTask(box,m,finish);
  else if(m.type==='mergeHazard')mergeHazardTask(box,m,finish);
  else if(m.type==='descent')descentTask(box,m,finish);
  else if(m.type==='curbGauge')curbGauge(box,m,finish);
  else if(m.type==='transmission')transmissionTask(box,m,finish);
  else if(m.type==='tireBench')tireBench(box,m,finish);
  else if(m.type==='fleetEquipment')fleetEquipment(box,m,finish);
  else if(dispatchOrders.includes(m))dispatchTask(box,m,finish);
  else if(m.type==='incident')incidentTask(box,m,finish);
  else if(m.type==='marker')markerTask(box,m,finish);
  else if(['lights','following','following100','spray'].includes(m.type))highwayTask(box,m,finish);
  else if(['oncomingTurn','greenConflict','bikeConflict','redFlash','amberFlash','ambulance','wetRoad','rightPriority','darkSignal'].includes(m.type))fieldTask(box,m,finish);
  else if(['curb','hydrant','tunnel','rightTurn','leftTurn','school','busStop'].includes(m.type))streetTask(box,m,finish);
  else crossingTask(box,m,finish);
  const back=button('實戰地圖',missionMenu);back.className='road-back';box.append(back);
}
function roadCanvas(box,label){
  const canvas=node('canvas');canvas.className='mission-canvas';canvas.width=640;canvas.height=252;canvas.setAttribute('aria-label',label);
  box.append(canvas);return canvas;
}
function roadside(ctx){
  ctx.fillStyle='#cad9b1';ctx.fillRect(0,0,640,252);
  ctx.fillStyle='#abc397';
  for(const x of [26,110,208,507,590]){
    ctx.beginPath();ctx.arc(x,25,17,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.arc(x+18,230,13,0,Math.PI*2);ctx.fill();
  }
  ctx.fillStyle='#e5dcc2';ctx.fillRect(0,66,640,125);
  ctx.fillStyle='#495d60';ctx.fillRect(0,73,640,111);
  ctx.fillStyle='#eee6c8';for(let x=0;x<640;x+=42)ctx.fillRect(x,126,22,3);
}
function yellowCar(ctx,x){
  ctx.save();ctx.translate(x,153);ctx.fillStyle='#233e3c';
  ctx.fillRect(-18,-12,9,24);ctx.fillRect(9,-12,9,24);
  ctx.fillStyle='#edb343';ctx.beginPath();ctx.roundRect(-23,-10,46,20,6);ctx.fill();
  ctx.fillStyle='#4c7b78';ctx.fillRect(5,-8,7,16);ctx.fillRect(-13,-7,5,14);
  ctx.fillStyle='#fff1bd';ctx.fillRect(19,-8,3,4);ctx.fillRect(19,4,3,4);ctx.restore();
}
function markerTask(box,m,finish){
  box.classList.add('warning-course');
  box.append(node('strong',m.limit));
  const canvas=roadCanvas(box,'路側警戒配置圖，圖上刻度從黃色車尾往後量。');
  const input=node('input');input.type='range';input.min=-15;input.max=m.scale;input.step=1;input.value=0;
  input.setAttribute('aria-label','三角牌距離車尾公尺數');
  const position=node('output',undefined,'distance'),status=node('p');status.setAttribute('role','status');
  const draw=warningScene(canvas,m,input);
  function update(){const d=Number(input.value);position.textContent=(d<0?'車尾前方 ':'距車尾後方 ')+Math.abs(d)+' 公尺';draw();}
  const confirm=button('確認警戒位置',event=>{
    event.preventDefault();
    const distance=Number(input.value);
    if(distance<m.low||distance>m.high){
      coachTip(status,distance<=0?'三角牌要設在後車接近的方向。':distance<m.low?'後車來不及反應，請把警示點往後移。':'警示點超過本路段範圍，往車尾移近。');return;
    }
    if(!m.ids.includes(888)){finish();return;}
    input.disabled=true;canvas.onpointermove=canvas.onpointerdown=null;
    const form=node('form',undefined,'warning-report');form.id='incident-location';form.noValidate=true;
    const direction=node('fieldset'),choices=node('div',undefined,'report-directions');
    direction.append(node('legend','行車方向'),choices);
    const kmLabel=node('label','所在里程'),entry=node('span',undefined,'report-km'),km=node('input');
    km.type='text';km.inputMode='decimal';km.enterKeyHint='done';km.placeholder='0.0';km.autocomplete='off';
    km.id='report-mileage';kmLabel.htmlFor=km.id;
    const unit=node('span','km');unit.setAttribute('aria-hidden','true');entry.append(km,unit);
    const mileage=node('div');mileage.append(kmLabel,entry);
    function feedback(parent,id){
      const note=node('small',undefined,'report-error');note.id=id;note.hidden=true;parent.append(note);return note;
    }
    const directionError=feedback(direction,'direction-error'),kmError=feedback(mileage,'mileage-error');
    const radios=['北向','南向'].map(text=>{
      const label=node('label'),radio=node('input');radio.type='radio';radio.name='travel-direction';radio.value=text;
      label.append(radio,node('span',text));choices.append(label);return radio;
    });
    function mark(fields,note,message){
      note.textContent=message;note.hidden=!message;
      for(const field of fields){
        if(message){field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby',note.id);}
        else{field.removeAttribute('aria-invalid');field.removeAttribute('aria-describedby');}
      }
    }
    choices.onchange=()=>mark(radios,directionError,'');km.oninput=()=>mark([km],kmError,'');
    form.append(direction,mileage);box.insertBefore(form,confirm);
    confirm.textContent='送出模擬通報';confirm.onclick=null;confirm.type='submit';confirm.setAttribute('form',form.id);
    form.onsubmit=e=>{
      e.preventDefault();
      const selected=radios.find(r=>r.checked),value=km.value.normalize('NFKC').trim().replace(',','.');
      const dirMessage=!selected?'請選行車方向。':selected.value!=='南向'?'再看圖上的行車方向。':'';
      const kmMessage=!value?'請填入公里數。':!/^\d+(?:\.\d+)?$/.test(value)?'請輸入數字，可含小數點。':Number(value)!==32.4?'請核對圖上的公里數。':'';
      mark(radios,directionError,dirMessage);mark([km],kmError,kmMessage);
      if(dirMessage||kmMessage){(dirMessage?(selected||radios[0]):km).focus();return;}
      finish();
    };
    coachTip(status,'警戒已部署。讀取圖左上角的行車方向與里程，從安全處通報。');
  });confirm.className='marker-confirm';
  box.append(position,input,confirm,status);input.oninput=update;
  coachTip(status,m.tip+'　點選配置圖或用滑桿量距。');update();
  const resize=new ResizeObserver(()=>{if(canvas.isConnected)draw();else resize.disconnect();});resize.observe(canvas);
}
function crossingTask(box,m,finish){
  const flag=m.type==='railFlag', queue=m.type==='railQueue';
  const rail=m.type==='rail'||flag||queue, cross=450, limit=rail?427:cross-(m.type==='caneCross'?40:24);
  const pedestrianVariant=m.type==='greenCross'||m.type==='caneCross';
  const duration=pedestrianVariant?10:7;
  const alert=flag?'看守員舉起紅旗。柵欄雖然升著，仍要停在線前。':queue?'前車停在軌道出口。先停在線前，等出口空出整輛車的位置。':rail?'平交道紅燈開始閃爍。':'行人開始穿越斑馬線。';
  const wait=flag?'已停妥。等看守員放行。':queue?'已停妥。留意前車尾端與鐵軌間的空間。':rail?'已停在停止線前，留意列車、柵欄和警示燈。':'已停讓，等行人走到另一側。';
  const release=flag?'看守員已放行。確認兩側安全後通過。':queue?'出口已經空出。確認能一次通過再起步。':rail?'警示解除，確認兩側安全後通過。':'行人已通過，可以起步。';
  const canvas=roadCanvas(box,rail?'平交道、停止線與列車':'斑馬線、行人與車頭距離');
  const info=node('p',undefined,'road-info'),status=node('p');status.setAttribute('role','status');
  const pedals=node('div',undefined,'drive');pedals.style.gridTemplateColumns='1fr 1fr';box.append(info,pedals,status);
  const guide=approachCoach(status);
  const keys=drivingInput(box);let x=48,speed=0,clock=0,start=null,previous=null,failed=false,stopped=false;
  const reading=node('span');info.append(reading);
  const cameraMode=streetCameraControl(info,keys,render);
  coachTip(status,flag||queue||pedestrianVariant?m.tip:'按住油門起步，放開滑行，按住煞車減速。鍵盤 W 油門、S 煞車。');
  function clear(){keys.clear();}
  box.tabIndex=0;box.focus();
  for(const [name,key,arrow] of [['煞車','KeyS','ArrowDown'],['油門','KeyW','ArrowUp']]){
    const b=node('button',name);pedals.append(b);keys.bind(b,[key,arrow]);
  }
  function reset(){guide.reset();x=48;speed=0;clock=0;start=null;failed=false;stopped=false;clear();coachTip(status,'再開一次。注意前方變化，提早收油。');}
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function render(){
    const elapsed=start===null?0:clock-start,active=start!==null&&elapsed<duration;
    drawStreetCamera(canvas,x,cameraMode(),{type:m.type,side:0,crossing:{rail,limit,elapsed,active,duration}});
    const landmark=rail?'距停止線 ':m.type==='caneCross'?'距路口 ':'距穿越道 ';
    reading.textContent=Math.round(speed*.45)+' km/h　'+landmark+Math.max(0,Math.round(((rail?limit:cross)-x-23)/8))+' m';
    if(m.type==='greenCross')reading.textContent+=elapsed<3?'　紅燈':active?'　綠燈・行人穿越中':'　綠燈';
  }
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.04,(t-(previous??t))/1000);previous=t;
    if(!failed&&!document.hidden){
      clock+=dt;
      const accel=keys.has('煞車')?-123:keys.has('油門')?40:-9;
      speed=Math.max(0,Math.min(89,speed+accel*dt));x+=speed*dt;
      if(start===null&&x>=165){start=clock;coachTip(status,m.type==='caneCross'?'白手杖行人開始穿越路口。提早煞停，留出較寬的空間。':alert);}
      const elapsed=start===null?0:clock-start, active=start!==null&&elapsed<duration;
      if(active&&!stopped)guide.update(speed,limit-x-23,0,123,rail?'停止線':'停讓位置');
      if(active&&speed===0&&x>165&&x+23<=limit&&!stopped){stopped=true;coachTip(status,wait);}
      if(m.type==='greenCross'&&active&&elapsed>=3&&stopped&&speed>0){
        failed=true;clear();coachTip(status,'燈已轉綠，行人還在車道上。維持停車直到行人安全通過。');
      }else if(active&&x+23>limit){
        failed=true;clear();coachTip(status,flag?'看守員仍在舉旗，你已越線。下次看到紅旗先停車。':queue?'出口還沒有整輛車的空間，你已越線。停在線前等前車駛離。':rail?'警示還在，車頭已越過停止線。再試時提早收油，等紅燈熄滅、柵欄升起再通過。':m.type==='caneCross'?'太接近白手杖行人。提前煞停，為他留出較寬的空間。':'行人仍在穿越，車頭已進入 3 公尺停讓距離。再試時提早煞車。');
      }else if(start!==null&&!active){coachTip(status,release);}
      render();
      if(x>=605&&!failed){
        clear();
        if(stopped){finish();return;}
        failed=true;coachTip(status,'已駛離路口。再練一次，本關要在警示或行人仍在時完成停讓，再重新起步。');
      }
    }else clear();
    requestAnimationFrame(tick);
  }
  render();requestAnimationFrame(tick);
}

function highwayTask(box,m,finish){
  const night=m.type==='lights', rain=m.type==='spray', canvas=roadCanvas(box,m.tip);
  const cruise=m.type==='following100'?100:rain?60:90, target=m.type==='following100'?50:45;
  const initialGap=rain?30:34;
  let headlights=false, travel=0;
  const info=node('p',undefined,'road-info'), status=node('p'), controls=node('div',undefined,'drive');
  status.setAttribute('role','status');
  controls.style.gridTemplateColumns='1fr 1fr';
  box.append(info,controls,status);
  let followingPhase;
  let high=false, inspected=false, speed=90, gap=34, time=0, steady=0, previous=null, playing=false, failed=false;
  function reset(){
    followingPhase=null;high=false;inspected=false;speed=cruise;gap=initialGap;headlights=false;travel=0;time=0;steady=0;failed=false;playing=false;
    previous=null;
    coachTip(status,night?'前方無照明、暫無來車。開啟遠光觀察，再注意對向車燈。':'前車 '+cruise+' km/h，起始車距 '+initialGap+' 公尺。'+(rain?'水霧遮擋視線，開頭燈並拉開距離。':'先減速拉開到 '+target+' 公尺。'));
  }
  function change(action){
    if(failed)return;
    playing=true;
    if(night){high=action==='遠光燈';}
    else speed=Math.max(cruise-30,Math.min(110,speed+(action==='加速'?5:-5)));
  }
  const labels=night?['近光燈','遠光燈']:['減速','加速'];
  const buttons=labels.map(label=>button(label,()=>change(label)));
  controls.append(...buttons);
  const input=drivingInput(box);
  buttons.forEach((b,i)=>input.bind(b,night?[i?'KeyK':'KeyJ',i?'ArrowUp':'ArrowDown']:[i?'KeyW':'KeyS',i?'ArrowUp':'ArrowDown'],()=>change(labels[i])));
  const reading=node('span');info.append(reading);
  const cameraMode=streetCameraControl(info,input,paint);
  let lamp;
  if(rain){
    lamp=button('頭燈',()=>{});controls.append(lamp);controls.style.gridTemplateColumns='repeat(3,1fr)';
    input.bind(lamp,['KeyJ'],()=>{if(!failed){headlights=!headlights;playing=true;paint();}});
  }
  box.tabIndex=0;box.focus();
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function paint(){
    const distance=90+travel%624;
    drawStreetCamera(canvas,distance,cameraMode(),{type:m.type,side:0,lights:headlights,
      highway:{night,rain,high,time,gap,target}});
    if(night){
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(high))));
      reading.textContent=high?'遠光燈　視距較遠':'近光燈';
    }else{
      if(lamp)lamp.setAttribute('aria-pressed',String(headlights));
      reading.textContent=speed+' km/h　車距 '+Math.floor(gap)+' m　'+(gap<target?'還差 '+Math.ceil(target-gap)+' m':'已達 '+target+' m')+(rain?(headlights?'　頭燈開':'　頭燈關'):'');
    }
  }
  function fail(message){failed=true;coachTip(status,message);}
  function tick(stamp){
    if(!box.isConnected)return;
    const dt=Math.min(.05,Math.max(0,(stamp-(previous??stamp))/1000));previous=stamp;
    if(playing&&!failed&&!document.hidden){
      time+=dt;travel+=(night?42:speed/3.6*4)*dt;
      if(night){
        if(time<3&&high)inspected=true;
        if(time>=3&&time<8.4)coachTip(status,'前方出現對向車燈，留意光束。');
        if(time>=8.4&&time<=11.3&&high)fail('遠光仍亮著，對向車已進入會車區。下次看到對向車燈就切回近光。');
        if(time>=12&&!failed){
          if(inspected){finish();return;}
          fail('已安全會車。再練一次，在無車的暗路先試遠光，觀察照明距離的變化。');
        }
      }else{
        gap+=(cruise-speed)*dt/3.6;
        if(gap<=3)fail('車距已經過近。重新起步後先減速，讓前車慢慢拉開。');
        const ready=speed===cruise&&gap>=target&&(!rain||headlights);
        steady=ready?steady+dt:0;
        const phase=gap<target?(speed>=cruise?'slow':'opening'):(speed===cruise?(rain&&!headlights?'lights':'steady'):speed>cruise?'tooFast':'match');
        if(!failed&&phase!==followingPhase){
          followingPhase=phase;
          const advice={lights:'車距已足夠，請開啟頭燈。',slow:'減速到比前車慢，才能拉開距離。',opening:'距離正在拉開，達到 '+target+' 公尺再回到 '+cruise+' km/h。',match:'距離足夠了，加速回到 '+cruise+' km/h。',tooFast:'你比前車快，減速回到 '+cruise+' km/h。',steady:'保持 '+cruise+' km/h，穩定跟車。'};
          const margin=gap<target?'距目標還差 '+Math.ceil(target-gap)+' 公尺':'已達 '+target+' 公尺目標';
          coachTip(status,'目前 '+speed+' km/h，'+margin+'。'+advice[phase]);
        }
        if(steady>=2){finish();return;}
      }
    }
    paint();requestAnimationFrame(tick);
  }
  reset();paint();requestAnimationFrame(tick);
}
