const approachTurns=[
  {title:'圓形綠燈下的對向直行車',left:true,conflict:true,ids:[514,597,609,617,956],tip:'你要左轉，圓形綠燈亮起後對向仍有直行車。換入內側車道，停在線前讓車通過，確認路口才左轉。'},
  {title:'右轉柱後的行人',walk:true,ids:[449,455,471,485],tip:'先進右轉專用車道。行人被 A 柱遮住一部分，停穩後擺頭察看穿越道；等行人走完再轉。'},
  {title:'綠燈左轉遇上慢行長者',left:true,walk:true,ids:[458,541],tip:'綠燈下準備左轉。行人還在路口，停在穿越道前三公尺外，保持靜止直到行人完全通過。'},
  {title:'雙白線前換入左轉車道',left:true,ids:[462,504,560],tip:'目前在外側車道，要在路口左轉。三十公尺前打燈，在虛線區完成換道，別在雙白線區橫切。'},
  {title:'有劃分島的左轉路口',left:true,island:true,ids:[553,599,608],tip:'你在慢車道，路口要左轉。先從上游開口進快車道，再從內側左轉，留意分隔島。'},
  {title:'讓慢車道的直行機車先走',island:true,ids:[9,591,618,622,826,831,736],tip:'要右轉，右側慢車道有機車直行。先打方向燈，擺頭察看並讓它先行，再於開口切入外側慢車道。'},
  {title:'大型車的右轉準備',island:true,truck:true,ids:[583,626,478],tip:'大車在快車道，三十公尺前打右燈，察看外側直行車，提前進慢車道，到路口才右轉。'}
];
for(const m of approachTurns)missions.push({...m,type:'approachTurn',lesson:m.tip});
function approachPose(s,side,offset){
  const [x,y,a]=turnPose(s,side);return [x-offset*Math.sin(a),y+offset*Math.cos(a),a];
}
function approachTurnTask(box,m,finish){
  const side=m.left?-1:1,line=m.left?530:430,start=line-370,from=m.left?175:142,to=m.left?142:175;
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),read=node('span'),drive=node('div',undefined,'drive'),hint=node('p');
  box.classList.add('works-drive');info.append(read);box.append(info,drive,hint);hint.setAttribute('role','status');
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint);
  let x,y,v,sig,other,checked,entered,turned,failed,started,clock,last,haltAt,scanned,cleared;
  function reset(){
    x=start;y=from;v=24;sig=0;other=start-48;checked=false;entered=false;turned=false;failed=false;started=false;clock=0;haltAt=null;scanned=false;cleared=false;
    input.clear();coachTip(hint,m.tip+'　輕點油門接手行駛。');
  }
  function control(name,code,fn){const b=node('button',name);drive.append(b);input.bind(b,[code],fn);return b;}
  for(const [name,code] of [['向左','KeyA'],['向右','KeyD'],['煞車','KeyS'],['油門','KeyW']])control(name,code);
  const lamps=[-1,1].map(d=>control(d<0?'左方向燈':'右方向燈',d<0?'KeyQ':'KeyE',()=>{
    if(!failed){sig=sig===d?0:d;if(sig!==side)checked=false;paint();}
  }));
  control('看鏡並擺頭','KeyR',()=>{
    if(failed)return;
    if((m.walk||m.conflict)&&haltAt!==null){
      if(v!==0){coachTip(hint,'在線前停穩才能察看。');return;}
      scanned=true;cleared=clock-haltAt>=4.5;
      coachTip(hint,cleared?'已看清路口，車流和穿越道都淨空。可以慢慢轉彎。':m.walk?'擺頭後看見行人還在走。保持停車，等通過後再確認。':'對向直行車還在路口。等它通過，再次察看。');return;
    }
    checked=sig===side&&other-x>=56;
    coachTip(hint,checked?'後方死角淨空，直行車已在前方留出間距。開口內可換道。':sig!==side?'先顯示預定轉彎方向的燈。':'直行車已進入側後方。保持原車道讓它先通過，再次察看。');
  });
  const tilt=tiltSteering(box,drive,hint);
  function fail(reason){failed=true;input.clear();coachTip(hint,reason+'。請重新起步。');}
  function paint(){
    const task={pose:approachPose(x,side,y-153),island:m.island,left:m.left,truck:m.truck,other,otherY:to,line,start,cleared:checked,walk:m.walk,conflict:m.conflict,scanned,hold:(m.walk||m.conflict)&&!cleared,elapsed:haltAt===null?0:clock-haltAt};
    drawStreetCamera(canvas,x,camera(),{type:m.type,side,lit:sig===side&&Math.floor(clock*3)%2===0,approach:task});
    read.textContent=Math.ceil(v)+' km/h　'+(x<line?'距路口 '+Math.ceil((line-x)/8)+' m':'轉彎中')+'　'+(y<158?'內側':'外側');
    lamps.forEach((b,i)=>b.setAttribute('aria-pressed',sig===(i===0?-1:1)));
  }
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function tick(t){
    if(!box.isConnected)return;
    const dt=Math.min(.05,(t-(last??t))/1000);last=t;
    if(!failed&&!document.hidden){
      const gas=input.has('油門'),brake=input.has('煞車'),steer=Number(input.has('向右'))-Number(input.has('向左'))||tilt();
      if(gas)started=true;
      if(started){
        clock+=dt;v=Math.max(0,Math.min(42,v+(brake?-13:gas?6:-1.2)*dt));x+=v*dt*1.1;other+=dt*63;
        if(x<line-24)y+=steer*Math.min(20,v)*dt;
        if((m.walk||m.conflict)&&entered&&!cleared&&x>=line-110){
          if(haltAt===null&&v===0&&x<=line-41){haltAt=clock;coachTip(hint,'車已停穩。擺頭察看路口，再確認是否能通過。');}
          if(x>line-41||haltAt!==null&&v>0){fail('尚未停讓並確認路口淨空。保持三公尺停讓空間，等人車通過');paint();requestAnimationFrame(tick);return;}
        }
        const inTarget=(y-158)*side>0;
        if(x>=line-240&&sig!==side&&!turned)fail('三十公尺前應打亮正確方向燈，持續到轉彎完成');
        else if(y<130||y>189)fail('車身偏離車道，請回正方向盤');
        else if(inTarget&&!entered){
          if(!checked||sig!==side||other-x<56)fail('尚未確認直行車已通過並留下安全間距');
          else if(x<start+64||x>line-115)fail(m.island?'請由分隔島上游開口換道':'請在白虛線區換道');
          else entered=true;
        }else if(entered&&!inTarget)fail('請留在已進入的轉彎車道');
        else if(x>=line-115&&Math.abs(y-to)>12)fail('路口前已是實線或劃分島，不能橫切轉彎');
        else if(x>=line-10&&x<=line+20&&steer*side>.3&&v<=25)turned=true;
        else if(x>line+20&&!turned)fail('到路口再朝箭頭方向轉彎，本關練習以 25 km/h 以下入彎');
        else if(x>line+155){input.clear();finish();return;}
      }
    }
    paint();requestAnimationFrame(tick);
  }
  reset();requestAnimationFrame(tick);
}
