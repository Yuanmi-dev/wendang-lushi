const laneGates=[
 {title:'槽化島旁的出口箭頭',mode:'island',ids:[277,767],start:145,end:174,tip:'依預告箭頭向右換道；進入專用車道後循箭頭通過。不要跨過已出現的斜紋槽化島。'},
 {title:'右側縮減的匯流口',mode:'merge',ids:[551,585,720],start:174,end:145,tip:'右側縮減，兩線同時匯成一線、無直行車道。你在外側，減速讓內側車先行，確認左後方再匯入，不可搶越。'},
 {title:'調撥車道的頂燈',mode:'overhead',ids:[538],start:174,end:145,tip:'你這一線的黃箭頭指向左下方，前方將亮紅叉。察看後換入綠色向下箭頭的車道。'},
 {title:'三線國道的大貨車',mode:'truck',ids:[619,648],start:174,end:174,tip:'你駕駛大型車直行，留在外側；左前方小客車急切入。收油留出煞停空間，勿跟著往內側搶道。'},
 {title:'臨時障礙旁的借道',mode:'bypass',ids:[785,796],start:153,end:102,tip:'右側車道被故障車占滿。減速等對向車駛離、查看行人，確認安全才暫借左側；繞過障礙後回原車道。'},
 {title:'夜班最後一趟配送',mode:'night',ids:[237,314,391,392,786],start:153,end:153,tip:'配送快逾時了。空曠夜路仍須遵守本段 30 km/h 速限；遇紅燈停等，綠燈後再送達。'},
 {title:'彎道旁唯一的停車格',mode:'bay',ids:[50,54,98,232,408,615],start:151,end:174,tip:'設有彎道標誌，駛過滿位車格，到空格前方停穩。察看車後，短距離倒入靠邊車格；勿併排、超車或迴車。'}
];
for(const m of laneGates)missions.push({...m,type:'laneGate',lesson:m.tip});
function gateGround(g,poly){
 const {job:m,clear}=g,night=m.mode==='night',bay=m.mode==='bay',bypass=m.mode==='bypass';
 const band=(x,y,w,h,c)=>poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c);
 band(-200,70,1100,135,night?'#35424b':'#56686a');
 for(let s=0;s<850;s+=20){
   band(s,123,18,1.7,'#edcd64');
   if(s%40&&!(m.mode==='merge'&&s>320))band(s,159,12,1.4,'#f6f0d8');
   if(m.mode==='truck'&&s%40)band(s,129,12,1,'#f6f0d8');
   if(m.mode==='island'&&s>=300&&s<=400)poly([[s,154],[s+6,154],[s+15,162],[s+9,162]],'#fff3d4');
   if(m.mode==='merge'&&s>=300&&s<420)band(s,191-(s-300)*.22,20,2,'#e9c553');
   if(bay&&s>=280&&s<=380){band(s,190,20,2,'#fff4d4');if(s===280||s===380)band(s,167,2,25,'#fff4d4');}
   if(s%40!==0||!clear&&s>225)continue;
   const f=Math.max(0,Math.min(1,(s-185)/95)),returning=bypass?Math.max(0,Math.min(1,(s-370)/85)):0;
   const y=bay?m.start:m.start+(m.end-m.start)*f*(1-returning);
   poly([[s+7,y],[s-3,y-5],[s-6,y-5],[s,y],[s-6,y+5],[s-3,y+5]],'#91e4d2');
 }
 if(night)band(252,125,3,73,'#fff4df');
}
function gateActors(g,draw,c){
 const m=g.job,mode=m.mode;
 function actor(x,y,type='car'){draw(x,y,()=>corridorVehicle(c,type,0));}
 if(mode==='bypass'){actor(325,153);if(!g.clear)actor(385-g.hold*42,100);}
 if(mode==='merge'&&!g.clear)actor(210+g.hold*43,145);
 if(mode==='truck')actor(255+g.hold*42,174);
 if(mode==='bay'){actor(242,178);actor(425,178);}
 if(mode==='overhead'||mode==='night'){
   for(const y of mode==='night'?[185]:[145,174])draw(257,y,()=>{
     c.fillStyle='#233b40';c.fillRect(-7,-37,14,13);c.fillStyle=mode==='night'?(g.clear?'#a6ec9d':'#ff715c'):y===145?'#8ae3ab':g.px<248?'#ffcf6b':'#ff745f';
     c.font='bold 11px sans-serif';c.textAlign='center';c.fillText(mode==='night'?'●':y===145?'↓':g.px<248?'↙':'×',0,-26);
   });
 }
 if(g.image?.complete&&g.image.naturalWidth)draw(198,197,()=>{c.fillStyle='#626b65';c.fillRect(-1,-21,2,21);c.drawImage(g.image,-10,-37,20,20);});
}
function laneGateTask(box,m,finish){
 const mode=m.mode,night=mode==='night',bay=mode==='bay',bypass=mode==='bypass',truck=mode==='truck',changing=!night&&!truck&&!bay;
 const canvas=roadCanvas(box,m.tip),hud=node('p',undefined,'road-info'),read=node('span'),bar=node('div',undefined,'drive'),hint=node('p');
 hud.append(read);box.append(hud,bar,hint);box.classList.add('works-drive');hint.setAttribute('role','status');
 const keys=drivingInput(box),cam=streetCameraControl(hud,keys,paint),tilt=tiltSteering(box,bar,hint);
 const sign={bay:570,merge:427,island:121}[mode],image=sign?new Image():null;if(sign)image.src='signs/'+bank[sign-1].images[0];
 let x,y,v,hold,checked,gear,failed,last,signal;
 const tip=s=>coachTip(hint,s),act=(s,k,fn)=>{const b=node('button',s);bar.append(b);keys.bind(b,[k],fn);};
 function ready(){return night||bypass||mode==='merge'?hold>=2:true;}
 function reset(){x=95;y=m.start;v=0;hold=0;checked=false;gear=1;failed=false;signal=0;keys.clear();tip(m.tip);paint();}
 function fail(s){failed=true;keys.clear();tip(s+'。請重新起步。');}
 for(const [s,k] of [['油門','KeyW'],['煞車','KeyS'],['向左','KeyA'],['向右','KeyD']])act(s,k);
 for(const d of [-1,1])act(d<0?'左方向燈':'右方向燈',d<0?'KeyQ':'KeyE',()=>{signal=d;paint();});
 act('照鏡確認周邊','KeyR',()=>{
   if(x<(bay?365:165)||!ready()){tip('接近操作區，先讓行進中的人車通過，再觀察。');return;}
   checked=true;tip(bay?'空格後方淨空，可低速倒入。':'已確認周遭淨空。');
 });
 if(bay){
   act('切換 D／R','KeyG',()=>{if(v>0||x<365||!checked){tip('駛過空格，到前方停穩查看車後再排 R。');return;}gear=-gear;paint();});
   act('停妥交車','KeyP',()=>{if(!failed&&v===0&&gear===-1&&checked&&x>=300&&x<=355&&y>=169&&y<=183){finish();}else tip('車身須完全倒入空格，靠邊停穩後交車。');});
   act('迴車','KeyU',()=>fail('設有彎道標誌，禁止迴車'));
 }
 function paint(){
   const clear=ready(),side=signal;
   drawStreetCamera(canvas,x,cam(),{type:m.type,side,lit:!!side&&Math.floor(performance.now()/350)%2===0,grip:{pose:[x,y,0],gate:true,job:m,px:x,hold,clear,truck,image}});
   const target=bay?(gear<0?330:378):night||!ready()?225:300;
   read.textContent=Math.round(v)+' km/h　'+(bay?(gear<0?'R 倒車':'D 前進'):night?(clear?'綠燈':'紅燈'):clear?'道路通行':'車流接近')+'　距操作點 '+Math.ceil(Math.abs(target-x)/4)+' m';
 }
 function tick(t){
   if(!box.isConnected)return;const dt=Math.min(.05,(t-(last??t))/1000);last=t;
   if(!failed&&!document.hidden){
     const gas=keys.has('油門'),brake=keys.has('煞車'),steer=Number(keys.has('向右'))-Number(keys.has('向左'))||tilt();
     v=Math.max(0,Math.min(48,v+(brake?-26:gas?12:-3)*dt));x+=v*dt*1.35*gear;y+=steer*Math.min(v*1.25,24)*dt;
     if(truck)hold+=dt;else if(x>=165&&(!night||v===0&&x>=190))hold+=dt;
     const desired=m.end>m.start?1:-1,delta=(y-m.start)*desired;
     if(y<82||y>191)fail('已離開鋪面');
     else if(night&&(v>30||!ready()&&x>237||Math.abs(y-m.start)>13))fail('夜間仍須守速限、車道與紅燈');
     else if(truck&&(y<161||255+hold*42-x<58))fail('維持外側車道，與切入車輛間要保留緩衝空間');
     else if(bay&&(y<134||y>164&&(x<285||x>390||gear!==-1)||gear===-1&&v>12||x>416))fail('不可搶越或併排。低速倒入空格');
     else if(changing){
       if(delta>9&&x<335&&(!ready()||!checked||signal!==desired))fail('確認相鄰車流、打燈後才可變換車道');
       else if(x>=300&&x<=362&&(Math.abs(y-m.end)>10||mode==='merge'&&v>30||bypass&&v>20))fail('錯過導引或車速過快。依箭頭提前調整，借道目標 20、縮道目標 30 km/h 以下');
       else if(bypass&&x>=470&&(Math.abs(y-m.start)>10||signal!==1))fail('通過障礙後須顯示右燈，返回原車道');
     }
     if(!failed&&!bay&&x>495){keys.clear();finish();return;}
   }paint();requestAnimationFrame(tick);
 }
 const retry=button('重新起步',reset);retry.className='reset-drive';box.append(retry);reset();requestAnimationFrame(tick);
}
