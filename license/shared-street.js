const sharedStreets=[
 {title:'工地圍籬後的行人',mode:'fence',ids:[315,468,477,808],tip:'施工圍籬遮住巷口。收油減速、察看遮蔽處，注意可能突然走出的行人。'},
 {title:'牽著狗過馬路',mode:'dog',ids:[320],tip:'有人牽狗準備過街。提前停車，等行人和動物都離開車道。'},
 {title:'行人優先區的背影',mode:'priority',ids:[469,475,511],tip:'行人優先區內有人背對你走在車道中。慢行接近、保持距離並停車等候，不要鳴喇叭催促。'},
 {title:'通學區起點的校車',mode:'school',ids:[513,701],tip:'進入通學區後改以慢速行駛。幼童專用車正在校門口駛出，減速並禮讓。'},
 {title:'等前車讓完人再走',mode:'queue',ids:[463],tip:'前車停讓斑馬線上的行人。排在前車後面，不要跨線或從旁繞過。'},
 {title:'大車駕駛座前的等候者',mode:'truck',ids:[456],tip:'有人站在穿越道邊準備起步。從大型車駕駛座提早減速並停讓，等對方完全走過。'}
];
for(const m of sharedStreets)missions.push({...m,type:'sharedStreet',lesson:m.tip});
function sharedStreetTask(box,m,finish){
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),out=node('span'),drive=node('div',undefined,'drive'),hint=node('p');
  info.append(out);box.classList.add('works-drive');box.append(info,drive,hint);hint.setAttribute('role','status');
  const keys=drivingInput(box),camera=streetCameraControl(info,keys,paint);
  const boundary=m.mode==='queue'?233:271;
  let x,v,clock,halt,looked,started,failed,last;
  function reset(){x=45;v=30;clock=0;halt=null;looked=false;started=false;failed=false;keys.clear();coachTip(hint,m.tip+'　輕點油門接手行駛。');}
  function bind(name,code,fn){const b=node('button',name);drive.append(b);keys.bind(b,[code],fn);}
  bind('油門','KeyW');bind('煞車','KeyS');
  bind('察看路側','KeyR',()=>{
    if(failed)return;
    if(x<115||x>boundary||v>20){coachTip(hint,'進入觀察區後慢到本關目標 20 km/h 以下，再看路側。');return;}
    looked=true;coachTip(hint,m.mode==='school'?'校車即將駛出，保持停等。':'已看清道路上的人車，保留停車空間。');
  });
  bind('喇叭','KeyH',()=>{if(!failed)fail('面對正在通行的人車，不能鳴按喇叭催促');});
  if(m.mode==='queue')bind('繞過前車','KeyA',()=>{if(!failed)fail('前車正在停讓，應在後方依序等候');});
  function fail(reason){failed=true;keys.clear();coachTip(hint,reason+'。請重新起步。');}
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function paint(){
    const elapsed=halt===null?0:clock-halt,clear=elapsed>=5;
    drawStreetCamera(canvas,x,camera(),{type:m.type,side:0,grip:{pose:[x,153,0],neighborhood:m.mode,truck:m.mode==='truck',elapsed,clear,looked,boundary}});
    out.textContent=Math.ceil(v)+' km/h　'+(clear?'通道淨空':halt!==null?'保持停等':'距停讓位置 '+Math.max(0,Math.ceil((boundary-x)/4))+' m');
  }
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      const gas=keys.has('油門');if(gas)started=true;
      if(started){
        clock+=dt;v=Math.max(0,Math.min(45,v+(keys.has('煞車')?-16:gas?7:-1.5)*dt));x+=v*1.12*dt;
        const clear=halt!==null&&clock-halt>=5;
        if(x>145&&x<boundary&&!clear&&v>20)fail('車速太快，無法在遮蔽處或穿越道前預留反應時間');
        else if(!clear&&x>boundary)fail('前方尚未淨空，車頭已進入停讓區');
        else if(halt!==null&&!clear&&v>0)fail('人車尚未完全通過，保持停車');
        else if(halt===null&&x>=boundary-62&&v===0&&looked){halt=clock;coachTip(hint,'已安全停妥。觀察前方，等通道淨空。');}
        else if(clear&&x>450){keys.clear();finish();return;}
      }
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}
function neighborhoodActors(g,billboard,ctx){
 const mode=g.neighborhood,t=g.elapsed;
 if(mode==='school'){
   billboard(316,201-Math.min(5,t)*29,()=>{
     ctx.fillStyle='#edb94f';ctx.fillRect(-20,-15,40,14);ctx.fillStyle='#496875';
     for(let i=-15;i<15;i+=8)ctx.fillRect(i,-13,6,5);
     ctx.fillStyle='#334748';ctx.fillRect(-14,-3,5,5);ctx.fillRect(10,-3,5,5);
   });
   billboard(134,193,()=>{ctx.fillStyle='#355c55';ctx.fillRect(-1,-21,2,21);ctx.fillStyle='#f6e7a6';ctx.fillRect(-18,-32,36,12);ctx.fillStyle='#35483c';ctx.textAlign='center';ctx.font='bold 6px sans-serif';ctx.fillText('通學區起點',0,-24);});
   return;
 }
 const lateral=mode==='priority'?151+Math.min(5,t)*9:190-Math.min(5,t)*28;
 billboard(315,lateral,()=>{ctx.scale(.65,.65);drawWalker(ctx,t,0,0,-1,false);
   if(mode==='dog'){
     ctx.strokeStyle='#645343';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-3,-12);ctx.lineTo(-16,-7);ctx.stroke();
     ctx.fillStyle='#b57b49';ctx.fillRect(-24,-8,12,5);ctx.fillRect(-26,-12,5,6);ctx.fillRect(-22,-4,2,4);ctx.fillRect(-15,-4,2,4);
   }
 });
 if(mode==='queue')billboard(286+Math.max(0,t-3)*26,153,()=>corridorVehicle(ctx,'car',0));
 if(mode==='fence')billboard(287,183,()=>{ctx.fillStyle='#7d8373';ctx.fillRect(-9,-25,18,25);ctx.fillStyle='#e29e4e';ctx.fillRect(-9,-14,18,3);});
}
