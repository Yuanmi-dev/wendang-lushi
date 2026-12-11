// Each fork pairs the official signs with a vehicle for which exactly one
// entrance is open. Both sides exchange positions between runs.
const signRoutes=[
  ['小客車送件路線','自用小客車',[[678,107],[679,1],[108,106],[855,136],[109,114]]],
  ['空車前往排班點','空計程車',[[677,59],[108,60],[679,202],[855,439]]],
  ['車道封閉改道','自用小客車',[[678,689],[677,669],[679,440],[108,529]],'detour']
];
for(const [title,vehicle,forks,saveId] of signRoutes){
  const ids=[...new Set(forks.flat())];
  missions.push({title,type:'signRoute',vehicle,forks,ids,saveId,tip:'觀察兩個入口的牌面，轉入可通行的車道。',lesson:vehicle+'必須依入口標誌、車道及車種限制選擇可通行的路線。'});
}
// Delivery instructions change at each fork. Only the sign used to reach the
// requested destination is attributed to that stop's official item.
const destinationRoutes=[
  ['沿途補給與救護',[
    [112,134,'車身有異音，找有維修服務的入口。'],[134,177,'修好車後，將車駛入公共停車處。'],
    [177,887,'乘客要用餐休息，尋找餐旅服務。'],[887,112,'有人受傷，依標誌前往救護站。']]],
  ['接駁渡口與車站',[
    [135,685,'第一位旅客搭公路客運，開往轉運站接送區。'],[685,135,'下一位旅客要轉乘捷運，開往車站接送區。'],
    [252,134,'下一段要搭船過河，駛向渡口。'],[306,112,'回程要用車輛渡船，尋找另一岸的渡口。']]],
  ['五種公路的轉接點',[
    [299,111,'第一段依國道路線編號行駛。'],[111,299,'離開國道，接上一般省道。'],
    [133,663,'接下來走省道快速公路。'],[663,132,'貨單指定走市、縣道。'],[132,663,'最後轉入區、鄉道送達。']]]
];
for(const [title,stops] of destinationRoutes){
  missions.push({title,type:'signRoute',vehicle:'自用小客車',forks:stops.map(([a,b])=>[a,b]),
    instructions:stops.map(s=>s[2]),ids:stops.map(s=>s[0]),tip:stops[0][2],lesson:'已依沿途設施及路線標誌，完成所有指定停靠點。'});
}
function signRouteTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),readout=node('span');
  const signs=node('div',undefined,'fork-signs'),controls=node('div',undefined,'drive'),status=node('p');
  status.setAttribute('role','status');info.append(readout);box.append(info,signs,controls,status);
  const input=drivingInput(box),cameraMode=streetCameraControl(info,input,paint);
  let index=0,advance=0,lane=0,speed=0,last=null,failed=false;
  let order;
  const images=[0,1].map(()=>{const img=document.createElement('img');signs.append(img);return img;});
  function stage(){
    const pair=m.forks[index];order=Math.random()<.5?pair:[pair[1],pair[0]];
    images.forEach((img,i)=>{const q=bank[order[i]-1];img.src='signs/'+q.images[0];img.alt=(i?'右':'左')+'側入口：'+q.options[q.answer-1];});
    advance=0;lane=0;speed=0;failed=false;input.clear();
    coachTip(status,m.instructions?.[index]||'駕駛'+m.vehicle+'。在分流點前靠向可通行的一側，按住油門通過。');
  }
  for(const [name,code,arrow] of [['向左','KeyA','ArrowLeft'],['向右','KeyD','ArrowRight'],['煞車','KeyS','ArrowDown'],['油門','KeyW','ArrowUp']]){
    const b=button(name,()=>{});controls.append(b);input.bind(b,[code,arrow]);
  }
  const tilt=tiltSteering(box,controls,status);
  const retry=button('重試這個入口',stage);retry.className='reset-drive';box.append(retry);
  function paint(){
    drawStreetCamera(canvas,advance+50,cameraMode(),{type:'signRoute',side:0,fork:{lane,gate:210}});
    readout.textContent=m.vehicle+'　入口 '+(index+1)+' / '+m.forks.length+'　距分流 '+Math.ceil(Math.max(0,160-advance)/8)+' m';
    signs.dataset.lane=lane<-.4?'left':lane>.4?'right':'middle';
  }
  function tick(time){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(time-(last??time))/1000);last=time;
    if(!failed&&!document.hidden){
      const steer=Number(input.has('向右'))-Number(input.has('向左'))||tilt();
      speed=Math.max(0,Math.min(42,speed+(input.has('煞車')?-90:input.has('油門')?28:-12)*dt));
      lane=Math.max(-1,Math.min(1,lane+steer*dt*Math.min(1,speed/8)));
      advance+=speed*dt;
      if(advance>=160){
        const chosen=lane<-.4?0:lane>.4?1:-1;
        if(chosen<0||order[chosen]!==m.forks[index][0]){
          failed=true;input.clear();
          const q=bank[order[Math.max(0,chosen)]-1];
          coachTip(status,chosen<0?'車身仍在分流線上。請提前轉入其中一側。':'這個入口的牌面表示「'+q.options[q.answer-1]+'」請重試這個入口。');
        }else if(++index===m.forks.length){finish();return;}else stage();
      }
    }
    paint();requestAnimationFrame(tick);
  }
  stage();paint();requestAnimationFrame(tick);
}
