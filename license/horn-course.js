const hornCourses=[
 {title:'急彎前的一聲提醒',mode:'bend',ids:[601,792,793],tip:'教練指定在郊外視線受阻的急彎前，短鳴提醒。每次按住不超過半秒，勿連續鳴三次；減速通過彎道。'},
 {title:'市區車流中的喇叭',mode:'city',ids:[347],tip:'繁忙街道有慢車，沒有緊急危險。跟在後面依序行駛，切勿鳴按或搶越。'},
 {title:'後車請求超越的手勢',mode:'yield',ids:[349,676],tip:'郊外後車短鳴請求超越。確認前方無障礙後，用手勢允讓，減速靠右，等它通過。'},
 {title:'對向有車，放棄超車',mode:'abort',ids:[784,765],tip:'前方即將進入禁止超車路段，對向也出現來車。收油減速、留在原車道，等慢車繼續走。'}
];
for(const m of hornCourses)missions.push({...m,type:'hornCourse',lesson:m.tip});
function hornCourse(box,m,finish){
  const bend=m.mode==='bend',yielding=m.mode==='yield',abort=m.mode==='abort';
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),read=node('span'),controls=node('div',undefined,'drive'),hint=node('p');
  info.append(read);box.classList.add('works-drive');box.append(info,controls,hint);hint.setAttribute('role','status');
  const keys=drivingInput(box),camera=streetCameraControl(info,keys,paint);
  let x,v,y,other,last,clock,started,failed,held,count,valid,checked,gesture,signalAt;
  function reset(){
    x=50;v=30;y=153;other=yielding?-40:abort?460:178;clock=0;started=false;failed=false;held=0;count=0;valid=false;checked=false;gesture=false;signalAt=null;
    keys.clear();coachTip(hint,m.tip+'　輕點油門接手。');
  }
  function bind(label,code,fn){const b=node('button',label);controls.append(b);keys.bind(b,[code],fn);return b;}
  bind('煞車','KeyS');bind('油門','KeyW');bind('向左','KeyA');bind('向右','KeyD');bind('按住喇叭','KeyH');
  if(yielding){
    bind('察看前方','KeyR',()=>{if(started&&!failed){checked=true;coachTip(hint,'前方路段淨空，可以表示允讓。');}});
    for(const id of [581,676]){
      const q=bank[id-1],b=bind(id===676?'向後揮手':'舉臂示意','Digit'+(id===676?'2':'1'),()=>{
        if(failed)return;
        if(!checked||id!==676){coachTip(hint,'確認前方淨空，左臂向下四十五度、手掌向前，前後擺動表示允讓。');return;}
        gesture=true;coachTip(hint,'後車已看見允讓手勢，保持靠右低速。');
      });
      const img=node('img');img.src='signs/'+q.images[0];img.alt=q.options[q.answer-1];img.width=36;img.height=32;img.style.objectFit='contain';b.prepend(img);
    }
  }
  const tilt=tiltSteering(box,controls,hint);
  function fail(text){failed=true;keys.clear();coachTip(hint,text+'。請重新起步。');}
  function paint(){
    const curve=bend,cy=gripCenter(x,curve);drawStreetCamera(canvas,x,camera(),{type:m.type,side:0,grip:{pose:[x,cy+y,curve?Math.atan(.1*Math.cos(x/240)):0],curve,horn:m.mode,other,passed:other>x+45}});
    read.textContent=Math.ceil(v)+' km/h　'+(bend?'鳴響 '+held.toFixed(1)+' 秒・'+count+' 次':yielding?(other>x+45?'後車已通過':'後車請求超越'):abort?'對向來車':'市區車流');
  }
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function tick(t){
    if(!box.isConnected)return;const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      const gas=keys.has('油門');if(gas)started=true;
      if(started){
        clock+=dt;v=Math.max(0,Math.min(48,v+(keys.has('煞車')?-14:gas?6:-1.3)*dt));x+=v*dt*1.1;
        y+=(Number(keys.has('向右'))-Number(keys.has('向左'))||tilt())*Math.min(v,18)*dt;
        if(yielding)other+=dt*46;else if(abort)other-=dt*46;else other+=dt*21;
        if(keys.has('按住喇叭')){
          if(held===0){shortHorn();if(signalAt!==null&&clock-signalAt>2)count=0;count++;signalAt=clock;}
          held+=dt;
          if(!bend)fail('當前沒有需要鳴按的危險，請勿催促其他車輛');
          else if(held>.5||count>=3)fail('喇叭過長或過於密集');
        }else if(held>0){if(x<240&&bend)valid=true;held=0;}
        if(!failed){
          if(y<138||y>184)fail('車身已偏離本車道，切勿搶越');
          else if(yielding&&Math.abs(other-x)<40&&(!gesture||y<166||v>25))fail('後車接近時尚未減速靠右並完成允讓');
          else if(abort&&x>145&&x<300&&v>25)fail('對向來車時應放棄超車並減速，本關練習目標 25 km/h 以下');
          else if(bend&&x>240&&(!valid||x<330&&v>25))fail('進彎前需短鳴示警並降速到本關目標 25 km/h 以下');
          else if(m.mode==='city'&&other-x<44)fail('跟車距離不足，請先減速');
          else if(x>405){keys.clear();finish();return;}
        }
      }
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}
