const stoppingTrials=[
  {title:'ABS 制動轉向試驗',mode:'abs',ids:[399,994,1014,1024],tip:'封閉試驗場先量煞車油並補到上下限之間。比較鎖死與 ABS 的轉向反應，再踩住煞車避開泡棉障礙並停妥。'},
  {title:'前車突煞的距離預算',mode:'follow',ids:[771,794,813,818,837,904],tip:'跟車進入測試段。先留足反應與煞車距離；前車突然煞車時立即制動，車頭要在前車車尾前停穩。'},
  {title:'高山雪鏈與前車',mode:'snow',ids:[417,418,983],tip:'雪鏈管制路段。先裝妥雪鏈，再以輕油門起步。本關以 25 km/h 以下通過，與前車保留至少 15 公尺練習間距。'},
  {title:'結冰彎道外的車轍',mode:'ice',ids:[419],tip:'車已裝妥雪鏈。彎前分次輕踩煞車，沿右側無冰車轍避開內側積冰。本關入彎練習目標為 20 km/h 以下。'}
];
for(const m of stoppingTrials)missions.push({...m,type:'stoppingTrial',lesson:m.tip});
function stoppingTrial(box,m,finish){
  const abs=m.mode==='abs',follow=m.mode==='follow',ice=m.mode==='ice',snow=ice||m.mode==='snow';
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),reading=node('span'),drive=node('div',undefined,'drive'),hint=node('p');
  box.classList.add('works-drive');info.append(reading);box.append(info,drive,hint);hint.setAttribute('role','status');
  const keys=drivingInput(box),camera=streetCameraControl(info,keys,paint);
  let x,v,y,lead,leadV,last,started,failed,chains,level,absOn,measured,ranLocked,steered,startedBrake,wasBrake,pulses,clock;
  function reset(){
    x=55;v=abs?64:follow?52:ice?32:0;y=153;lead=follow?161:217;leadV=follow?52:22;clock=0;
    started=false;failed=false;chains=ice;level=8;absOn=false;measured=false;ranLocked=false;steered=false;startedBrake=false;wasBrake=false;pulses=0;
    keys.clear();coachTip(hint,m.tip);
  }
  function add(label,key,fn){const b=node('button',label);drive.append(b);keys.bind(b,[key],fn);return b;}
  if(abs){
    add('量煞車油','KeyM',()=>{if(!started){measured=true;coachTip(hint,'檢測窗 '+level+' 格，下限 10、上限 20。按一下添加 4 格。');}});
    add('補充煞車油','KeyB',()=>{if(!started&&measured){level+=4;coachTip(hint,'目前 '+level+' 格。保持在 10～20 格之間。');}});
    add('啟用 ABS','KeyJ',()=>{if(!started&&ranLocked){absOn=true;coachTip(hint,'已啟用 ABS，接手後踩住煞車，同時向右避開障礙並停穩。');}});
  }
  if(m.mode==='snow')add('安裝雪鏈','KeyJ',()=>{if(!started){chains=true;coachTip(hint,'雪鏈已裝妥。緩慢起步、保持車距。');}});
  if(abs||ice){add('向左','KeyA');add('向右','KeyD');}
  add(snow?'輕踩油門':'油門','KeyW');add(snow?'輕煞':'煞車','KeyS');
  if(snow){add('重踩油門','KeyF');add('急煞','Space');}
  const tilt=abs||ice?tiltSteering(box,drive,hint):()=>0;
  function fail(msg){failed=true;keys.clear();coachTip(hint,msg+'。請重新起步。');}
  function paint(){
    const curve=ice,center=gripCenter(x,curve);
    drawStreetCamera(canvas,x,camera(),{type:m.type,side:0,grip:{pose:[x,center+y,curve?Math.atan(.1*Math.cos(x/240)):0],curve,braking:m.mode,other:lead,brakeLight:leadV<50}});
    reading.textContent=Math.ceil(v)+' km/h　'+(abs?(absOn?'ABS 開':'ABS 關')+'　距障礙 '+Math.max(0,Math.ceil((234-x-17)/4))+' m':follow||!ice?'車距 '+Math.max(0,Math.floor((lead-x-40)/4))+' m':'距結冰彎 '+Math.max(0,Math.ceil((255-x)/4))+' m');
  }
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    const gas=keys.has(snow?'輕踩油門':'油門'),brake=keys.has(snow?'輕煞':'煞車'),hard=keys.has('重踩油門')||keys.has('急煞');
    const steer=Number(keys.has('向右'))-Number(keys.has('向左'))||tilt();
    if(!failed&&!document.hidden){
      if(!started&&(gas||hard)){
        if(abs&&(!measured||level<=10||level>=20)){coachTip(hint,'先量油面並把油量補到上下限之間。');keys.clear();}
        else if(snow&&!chains){coachTip(hint,'雪鏈尚未安裝，先留在管制點。');keys.clear();}
        else started=true;
      }
      if(started){
        clock+=dt;
        v=Math.max(0,Math.min(80,v+(brake?(snow?-6:abs?-14:-24):gas?(snow?4:5):-1.25)*dt));
        x+=v*1.12*dt;
        if(abs){
          if(brake&&Math.abs(steer)>.3){
            if(!absOn&&v>15){
              ranLocked=true;started=false;x=55;v=64;y=153;keys.clear();
              coachTip(hint,'無 ABS 對照：車輪鎖死，雖然轉動方向盤，車仍沿原方向滑行。已回到起點，啟用 ABS 再做一次。');
            }else if(absOn&&v>1){y+=steer*Math.min(23,v)*dt;steered=true;}
          }
          if(y<134||y>193||x>210&&x<260&&y<171)fail('車身擦到障礙或場地邊界，需保持制動並轉入右側通道');
          else if(started&&v===0){
            if(absOn&&steered&&y>=171&&x>130){finish();return;}
            fail('請在制動中操作方向盤並停在右側安全區');
          }
        }else if(follow){
          if(x>=240)leadV=Math.max(0,leadV-24*dt);
          lead+=leadV*dt*1.12;
          const gap=(lead-x-40)/4;
          if(x>=240&&!startedBrake&&brake)startedBrake=true;
          if(gap<=0)fail('未能在前車前停住。保持車距，看到煞車燈立即制動');
          else if(x<240&&gap<6)fail('跟車間隔已不足以應付前車急煞');
          else if(leadV===0&&v===0&&startedBrake){finish();return;}
          else if(x>=240&&!startedBrake)coachTip(hint,'前車突然煞車。立即制動，留在本車道。');
        }else{
          lead+=leadV*dt*1.12;
          if(brake&&!wasBrake&&x>=110&&x<255)pulses++;
          wasBrake=brake;
          y+=steer*Math.min(16,v)*dt;
          if(hard)fail('雪地上踏板動作太急，請輕踩控制');
          else if(ice&&(y<132||y>176||x>=255&&x<=370&&(pulses<2||v>20||y<161)))fail('彎前分次輕煞並降速，從無冰的右側車轍通過');
          else if(!ice&&(v>25||(lead-x-40)/4<15))fail('已超過本關雪地練習速度或車距過短');
          else if(x>440){finish();return;}
        }
      }
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}
