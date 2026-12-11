const signTours=[
 {title:'三座不同牌面的檢查哨',ids:[184],stops:[
   [184,0,'海關檢查哨','stop'],[184,1,'臨時檢查哨','stop'],[184,2,'收費稽查哨','stop']]},
 {title:'校門與視線受阻的號誌',ids:[517,540,544],stops:[
   [434,0,'學校與幼兒園出入口','slow'],[431,0,'樹蔭遮住路口號誌','signal']]},
 {title:'岔路與山區未明危險',ids:[515,548,603,613],stops:[
   [249,0,'山區的交岔路','look'],[885,0,'山區危險路段，沒有附牌','look'],[570,0,'前方急彎','slow']]},
 {title:'路面突起與連續顛簸',ids:[755],stops:[
   [659,0,'只有一處凸起的鋪面','slow'],[657,0,'接連起伏的鋪面','slow']]},
 {title:'左側斷崖的右側車轍',ids:[535,795],stops:[[429,0,'無分向標線，左側斷崖','right']]},
 {title:'施工改道與分隔島',ids:[734,752,759,769],stops:[
   [668,0,'施工改道，依箭頭向右','right'],[104,0,'分隔島駛近端，靠右通過','right'],[104,0,'分隔島駛離端，回到原車道','left']]},
 {title:'進入圓環前的預告',ids:[596],stops:[[574,0,'前方是圓環入口，察看環內車流','look']]}
];
for(const m of signTours)missions.push({...m,type:'signTour',tip:'觀察原題牌面及路面導航，逐站調整速度、車位或停等。',lesson:'已完成沿線標誌對應的駕駛操作。'});
function signTourTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),read=node('span'),image=node('img'),controls=node('div',undefined,'drive'),hint=node('p');
  box.classList.add('works-drive');image.className='gesture-picture';info.append(image,read);box.append(info,controls,hint);hint.setAttribute('role','status');
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint);
  let index=0,x,v,y,stopped,looked,started,failed,last,clock,stopTime;
  function station(){
    const [id,i,name,kind]=m.stops[index];image.src='signs/'+bank[id-1].images[i];image.alt=name;image.style.transform=kind==='left'?'scaleX(-1)':'';
    x=35;v=31;y=153;stopped=false;looked=false;started=false;failed=false;clock=0;stopTime=null;input.clear();
    coachTip(hint,name+'。'+(kind==='stop'?'在線前停妥並交驗，待放行。':kind==='signal'?'接近時先減速；前方紅燈，在線前停穩等候轉綠。':kind==='look'?'降速後察看周邊，再慢行通過。':kind==='right'?'降速，向右進入箭頭導引區。':kind==='left'?'降速，向左循箭頭返回原車道。':'提早減速，慢行通過。')+'　本場慢行目標 20 km/h。輕點油門接手。');
  }
  for(const [label,key] of [['向左','KeyA'],['向右','KeyD'],['煞車','KeyS'],['油門','KeyW']]){
    const b=node('button',label);controls.append(b);input.bind(b,[key]);
  }
  const inspect=node('button','觀察／交驗');controls.append(inspect);input.bind(inspect,['KeyR'],()=>{
    if(failed)return;const kind=m.stops[index][3];
    if(kind==='stop'&&stopped&&v===0){looked=true;coachTip(hint,'檢查完成，現在放行。');}
    else if(kind==='look'&&x>=105&&x<=225&&v<=20){looked=true;coachTip(hint,'已察看側方及前方，慢行通過。');}
    else coachTip(hint,kind==='stop'?'到檢查線前完全停妥再交驗。':'接近牌面時先減速，再確認道路動態。');
  });
  const tilt=tiltSteering(box,controls,hint);
  const retry=button('重新起步',station);retry.className='reset-drive';box.append(retry);
  function paint(){
    const kind=m.stops[index][3],green=stopped&&stopTime!==null&&clock-stopTime>2.5;
    drawStreetCamera(canvas,x,camera(),{type:m.type,side:0,grip:{pose:[x,y,0],tour:true,image,kind,green,clear:kind==='stop'?looked:kind==='signal'?green:true}});
    read.textContent=(index+1)+'／'+m.stops.length+'　'+Math.ceil(v)+' km/h　距現場 '+Math.max(0,Math.ceil((225-x)/4))+' m'+(kind==='signal'?(green?'　綠燈':'　紅燈'):'');
  }
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      const gas=input.has('油門');if(gas)started=true;
      if(started){
        clock+=dt;v=Math.max(0,Math.min(48,v+(input.has('煞車')?-16:gas?6:-1.7)*dt));x+=v*dt*1.12;
        y+=(Number(input.has('向右'))-Number(input.has('向左'))||tilt())*Math.min(20,v)*dt;
        const kind=m.stops[index][3],atLine=x>=225;
        if((kind==='stop'||kind==='signal')&&v===0&&x>=167&&!atLine&&!stopped){stopped=true;stopTime=clock;coachTip(hint,kind==='stop'?'已停妥，請交驗。':'已停妥，等候綠燈。');}
        let msg='';
        if(y<126||y>181)msg='已離開本車道';
        else if(x>=180&&x<=290&&v>20)msg='請在到達前減速，本關以 20 km/h 以下通過';
        else if(atLine&&kind==='stop'&&!looked)msg='還沒停妥交驗就越線';
        else if(atLine&&kind==='signal'&&(!stopped||clock-stopTime<=2.5))msg='尚未停妥等候綠燈就越線';
        else if(atLine&&kind==='look'&&!looked)msg='尚未減速察看周圍';
        else if(atLine&&x<290&&(kind==='right'&&y<163||kind==='left'&&y>143))msg='車身位置與牌面方向不符';
        if(msg){failed=true;input.clear();coachTip(hint,msg+'。請重新起步。');}
        else if(x>320){if(++index===m.stops.length){finish();return;}station();}
      }
    }
    paint();requestAnimationFrame(tick);
  }
  station();requestAnimationFrame(tick);
}
