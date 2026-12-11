const junctionOrders=[
 {title:'同一出口的對向左轉車',ids:[459,554],side:1,traffic:'對向左轉車',tip:'無號誌路口未劃分幹支道。兩車要轉入同一車道，你要右轉。停讓已接近的左轉車。'},
 {title:'相同車道數的兩部轉彎車',ids:[460],side:1,traffic:'右方轉彎車',tip:'同等級路口，雙向各一車道，兩車均轉彎。你在左方，先停讓右方車。'},
 {title:'左轉箭頭下的待轉車隊',ids:[592,607],side:-1,traffic:'前方待轉車',arrow:true,tip:'左轉專用號誌目前紅燈，前方有另一部等候車。依序停等，綠箭頭亮且前車駛離後，察看行人再轉。'},
 {title:'轉入兩車道的出口',ids:[620],side:-1,paired:true,traffic:'對向右轉車',tip:'目的道路有兩條同向車道。分兩趟分別左轉進內側、右轉進外側。'},
 {title:'讓路線的左右視野',ids:[533,563,814,815],side:1,traffic:'幹道來車',yieldLine:true,tip:'前方有白色倒三角讓路線。這次幹道有車接近，減速停讓，先看左再看右，確認淨空再轉。'}
];
for(const m of junctionOrders)missions.push({...m,type:'junctionOrder',lesson:m.tip});
function junctionOrderTask(box,m,finish){
 const canvas=roadCanvas(box,m.tip),hud=node('p',undefined,'road-info'),state=node('span'),bar=node('div',undefined,'drive'),hint=node('p');
 box.classList.add('works-drive');hud.append(state);box.append(hud,bar,hint);hint.setAttribute('role','status');
 const keys=drivingInput(box),camera=streetCameraControl(hud,keys,paint);
 let round=0,side,x,v,signal,waited,scan,last,failed,turn,choice;
 const report=s=>coachTip(hint,s);
 function reset(){side=round===0?m.side:1;x=325;v=0;signal=0;waited=0;scan=0;failed=false;turn=false;choice=0;keys.clear();report(m.tip);paint();}
 function bind(s,k,fn){const b=node('button',s);bar.append(b);keys.bind(b,[k],fn);}
 bind('油門','KeyW');bind('煞車','KeyS');
 for(const d of [-1,1])bind(d<0?'左方向燈':'右方向燈',d<0?'KeyQ':'KeyE',()=>{signal=d;paint();});
 for(const d of [-1,1])bind(d<0?'看左':'看右',d<0?'KeyZ':'KeyX',()=>{
   if(failed||x<356||waited<2.5){report('接近路口，等車流離開後再確認。');return;}
   scan=d<0?1:scan===1?2:0;report(scan===2?'兩側與穿越道都已淨空。':scan?'左側已淨空，再往右看。':'先察看左側接近車流。');
 });
 for(const d of [-1,1])bind(d<0?'向左轉':'向右轉',d<0?'KeyA':'KeyD',()=>{
   if(failed||turn)return;
   if(x<356){report('尚未到轉向準備區。');return;}
   if(d!==side||signal!==side||scan!==2||waited<2.5){report('核對轉向、方向燈、等候車流與左右視野。');return;}
   turn=true;report(m.paired?'轉入出口前，選擇內側或外側車道。':'循路面箭頭駛出路口。');
 });
 if(m.paired)for(const d of [-1,1])bind(d<0?'切入內側':'切入外側',d<0?'Digit1':'Digit2',()=>{
   if(turn){choice=d;report(d===side?'車道已對準，平穩駛出。':'轉向與車道不符，重新對準。');}
 });
 function paint(){
   const actor=m.arrow?[404+waited*45,153]:m.traffic==='右方轉彎車'||m.yieldLine?[500,240-waited*55]:[565-waited*37,105+waited*18];
   drawStreetCamera(canvas,x,camera(),{type:m.type,side,lit:signal===side&&Math.floor(performance.now()/330)%2===0,finished:!turn,order:{actor,show:waited<2.5,arrow:m.arrow,yieldLine:m.yieldLine,green:waited>=2.5,paired:m.paired,choice}});
   state.textContent=Math.round(v)+' km/h　'+(turn?'路口出口':x<356?'距停等區 '+Math.ceil((356-x)/4)+' m':waited<2.5?m.traffic+'通行中':m.arrow?'左轉綠箭頭':'路口已淨空')+(m.paired?'　'+(side<0?'左轉':'右轉'):'');
 }
 const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);
 function tick(t){
   if(!box.isConnected)return;const dt=Math.min(.05,(t-(last??t))/1000);last=t;
   if(!failed&&!document.hidden){
     const gas=keys.has('油門'),brake=keys.has('煞車');v=Math.max(0,Math.min(30,v+(brake?-22:gas?11:-4)*dt));x+=v*dt*1.2;
     if(x>=356&&v===0)waited+=dt;
     if(x>393&&(!turn||m.paired&&choice!==side)){failed=true;keys.clear();report('車頭已越過安全區。確認優先車、兩側視線及出口車道再走。請重新起步。');}
     else if(x>(side<0?635:605)){if(m.paired&&round===0){round++;reset();report('第二趟從外側右轉，進入出口外側車道。');}else{keys.clear();finish();return;}}
   }paint();requestAnimationFrame(tick);
 }
 reset();requestAnimationFrame(tick);
}
