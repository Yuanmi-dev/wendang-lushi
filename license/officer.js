// The positions refer to the officer's own left and right in the exam diagrams.
const officerRoutes=[
  ['綠燈下的舉手指揮','左側',518,522,[14,39,518,522,525,545,556,262]],
  ['指揮員正面示停','正前方',536,747,[536,747,542]],
  ['從指揮員左側轉彎','左側',526,519,[526,519,520]],
  ['從指揮員右側轉彎','右側',546,246,[546,246,520]],
  ['全向停車後的左轉','左側',518,743,[518,743,520]]
];
for(const [title,approach,halt,go,ids] of officerRoutes){
  missions.push({title,type:'officer'+go,approach,halt,go,ids,
    tip:'你從指揮員的'+approach+'接近。觀察手勢，在停止線前煞停；手勢改變後，再察看人車動態。',
    lesson:'交通指揮人員的手勢優先於燈號。依自己所在方向辨認手勢，確認路口安全再通行。'});
}
function officerTask(box,m,finish){
  const turn=[246,519,743].includes(m.go),line=460;
  const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),readout=node('span');
  const controls=node('div',undefined,'drive'),status=node('p');status.setAttribute('role','status');
  box.append(info,controls,status);info.append(readout);
  const input=drivingInput(box),camera=streetCameraControl(info,input,paint),guide=approachCoach(status);
  const image=node('img');image.className='gesture-picture';info.prepend(image);
  let x,v,hold,released,observed,failed,last;
  function gesture(id){
    const q=bank[id-1];image.src='signs/'+q.images[0];image.alt=q.options[q.answer-1];
  }
  function reset(){
    x=230;v=0;hold=0;released=false;observed=false;failed=false;input.clear();guide.reset();
    gesture(m.halt);coachTip(status,m.tip);
  }
  function bind(label,keys,fn){const b=button(label,()=>{});controls.append(b);input.bind(b,keys,fn);}
  bind('煞車',['KeyS','ArrowDown']);bind('油門',['KeyW','ArrowUp']);
  bind('察看路口',['KeyR'],()=>{
    if(failed)return;
    if(!released){coachTip(status,'仍是停止手勢。保持在線前，等指揮變更。');return;}
    observed=true;coachTip(status,turn?'已確認對向車道及路口行人，現在減速左轉。':'路口淨空。依手勢平穩起步。');
  });
  if(turn)bind('向左',['KeyA','ArrowLeft']);
  const tilt=turn?tiltSteering(box,controls,status):()=>0;
  const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
  function paint(){
    drawStreetCamera(canvas,x,camera(),{type:'officer',side:turn?-1:0,officer:{image,line,released,observed,dark:m.dark}});
    const position=released&&m.go===747?'警員已轉身，你在側面':'你在警員'+m.approach;
    readout.textContent=Math.round(v*.45)+' km/h　'+position+(x+23<=line?'　距線 '+Math.ceil((line-x-23)/8)+' m':'');
  }
  function fail(text){failed=true;input.clear();coachTip(status,text);}
  function tick(now){
    if(!box.isConnected)return;
    const dt=Math.min(.04,(now-(last??now))/1000);last=now;
    if(!failed&&!document.hidden){
      v=Math.max(0,Math.min(86,v+(input.has('煞車')?-115:input.has('油門')?40:-10)*dt));x+=v*dt;
      const remaining=line-x-23;
      if(!released){
        guide.update(v,remaining,0,115,'停止線');
        if(remaining<0)fail('警員仍示停。提早煞車，等候現場指揮。');
        else if(v===0&&remaining<=56){
          hold+=dt;
          if(hold>=1.3){
            released=true;gesture(m.go);
            coachTip(status,'指揮手勢改變了。看看手勢指向誰，再察看路口。');
          }
        }else hold=0;
      }else if(!observed&&v>0)fail('起步前尚未察看路口。等候放行後，先確認人車動態。');
      else if(turn&&x>=530&&x<578&&(!input.has('向左')&&tilt()>-.25||v*.45>20))
        fail('警員指示左轉。這一關練習以 20 km/h 以下慢行，在路口中心持續向左轉。');
      else if(x>=610){finish();return;}
    }
    paint();requestAnimationFrame(tick);
  }
  reset();paint();requestAnimationFrame(tick);
}

// This route starts with a dark traffic signal.
missions.push({title:'號誌故障，警員要右側速行',type:'officer532',approach:'右側',halt:518,go:532,ids:[493,532],dark:true,
  tip:'前方號誌故障，你在指揮員右側。先依手勢停車，等他指揮右側車流通過，再察看路口起步。',
  lesson:'號誌故障時，聽從現場交通指揮人員；確認指示對象和路口安全後通行。'});
const gestureRuns=[
 {title:'教練車的左右轉手勢',left:true,gesture:582,ids:[582],tip:'封閉場地練習左轉。提前做出左轉手勢，再在路口向左操舵。'},
 {title:'教練車的右轉手勢',gesture:581,ids:[581],tip:'封閉場地練習右轉。提前做出右轉手勢，再循箭頭進入右側街道。'},
 {title:'自行車隊的路口右轉',bike:true,gesture:139,ids:[139,194],tip:'以騎士視角帶隊右轉。提前以手勢告知後方同伴，再沿路口箭頭右轉。'},
 {title:'自行車隊在集合點停下',bike:true,stop:true,gesture:140,ids:[140],tip:'要讓後方隊友知道你即將暫停。先做減速手勢，在集合點前煞停。'},
 {title:'訓練場的減速暫停手勢',stop:true,gesture:675,ids:[675],tip:'教練指定你在停止線前暫停。先用手勢告知後車要減速，再平穩停車。'}
];
for(const m of gestureRuns)missions.push({...m,type:'gestureCourse',lesson:m.tip});
function gestureCourse(box,m,finish){
 const side=m.stop?0:m.left?-1:1,start=m.stop?430:m.left?530:430;
 const canvas=roadCanvas(box,m.tip),info=node('p',undefined,'road-info'),read=node('span'),rack=node('div',undefined,'sign-rack'),drive=node('div',undefined,'drive'),hint=node('p');
 box.classList.add('works-drive');info.append(read);box.append(info,rack,drive,hint);hint.setAttribute('role','status');
 const keys=drivingInput(box),camera=streetCameraControl(info,keys,paint);
 let x,v,selected,turned,failed,last,hold;
 const controls=[];
 for(const id of (m.bike?[140,139,194]:[675,582,581,676])){
   const q=bank[id-1],img=node('img'),b=button('',()=>{});
   img.src='signs/'+q.images[0];img.alt=q.options[q.answer-1];b.setAttribute('aria-label','做出手勢：'+img.alt);
   keys.bind(b,['Digit'+(controls.length+1)],()=>{if(!failed&&x<=start-45){selected=id;paint();}});
   b.append(img);controls.push([id,b]);rack.append(b);
 }
 for(const [name,code] of [[m.bike?'踩踏':'油門','KeyW'],['煞車','KeyS'],...(!m.stop?[['向左','KeyA'],['向右','KeyD']]:[])]){
   const b=node('button',name);drive.append(b);keys.bind(b,[code]);
 }
 const tilt=m.stop?()=>0:tiltSteering(box,drive,hint);
 function reset(){x=start-190;v=0;selected=null;turned=false;failed=false;hold=0;keys.clear();coachTip(hint,m.tip);}
 function fail(reason){failed=true;keys.clear();coachTip(hint,reason+'。重新起步再試。');}
 function paint(){
   drawStreetCamera(canvas,x,camera(),{type:m.type,side,bicycle:m.bike,junction:m.stop?{signalCourse:true,color:'無號誌',line:start,hold:true}:undefined});
   read.textContent=Math.round(v*.45)+' km/h　距'+(m.stop?'停止線':'轉彎點')+' '+Math.max(0,Math.ceil((start-x-17)/8))+' m';
   for(const [id,b] of controls)b.setAttribute('aria-pressed',String(selected===id));
 }
 const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
 function tick(t){
   if(!box.isConnected)return;
   const dt=Math.min(.05,(t-(last??t))/1000);last=t;
   if(!failed&&!document.hidden){
     v=Math.max(0,Math.min(m.bike?42:65,v+(keys.has('煞車')?-95:keys.has(m.bike?'踩踏':'油門')?30:-7)*dt));x+=v*dt;
     if(x>=start-44&&selected!==m.gesture&&!(m.gesture===139&&selected===194))fail('後方用路人尚未收到正確手勢，請提早示意');
     else if(m.stop){
       if(x+17>start)fail('越過了停車位置，請提前煞車');
       else if(start-x-17<27&&v===0){hold+=dt;if(hold>.8){finish();return;}}
     }else{
       const steering=Number(keys.has('向右'))-Number(keys.has('向左'))||tilt();
       if(x>=start-15&&x<=start+28&&steering*side>.3)turned=true;
       if(x>start+28&&!turned)fail('已到轉彎點。須依手勢指示的方向操舵');
       else if(x>start+135){finish();return;}
     }
   }
   paint();requestAnimationFrame(tick);
 }
 reset();requestAnimationFrame(tick);
}
