// Dispatch bays use the dimensions of the vehicle on each work order.
const dispatchOrders=[
 {title:'長料的前後界線',type:'pipeLoad',ids:[865,871],tip:'框式貨車全長 5 m，長料 6.2 m，已架在載物架上。前後移動長料，讓前端及後伸長度都合規。',lesson:'貨物不得前伸超過車頭，本題後伸上限為車長的 30%，即 1.5 m。'},
 {title:'非廂式小貨車的堆疊高度',type:'crateLoad',ids:[41,860,864,867],tip:'小貨車車身寬 1.9 m，載台離地 0.85 m。重新擺放兩箱可水平轉向的貨物，覆蓋固定後出車。',lesson:'寬度不得超出車身；本題非廂式小貨車裝載高度由地面計不得超過 2.85 m。'},
 {title:'廂式貨車關門前',type:'vanLoad',ids:[857,862],tip:'車廂內長 3 m、寬 1.8 m。把長板完全收入車廂並關好尾門。',lesson:'廂式貨車的裝載長度、寬度都不得超出車廂。'},
 {title:'十噸橋的過磅單',type:'weighLoad',ids:[739],tip:'橋梁限總重 10 公噸，三箱貨都須送到對岸。先過磅，必要時分趟運送。',lesson:'總重要計入空車、乘員與貨物。每一趟都要符合橋梁限制。'},
 {title:'重箱先放哪一層',type:'balanceLoad',ids:[873,882],tip:'兩箱重物和兩箱輕物要一起運送。調整各箱的位置，使重心低、底板左右均勻承重。',lesson:'重貨宜平均分配在車底板上。重心愈低，行車穩定性愈佳。'},
 {title:'一家人的座位',type:'familySeats',ids:[935,1039,57,339],tip:'兩名成人和一位幼童要搭小客車出門。幼童有適齡安全座椅，行李尚未收好。安排座位再出發。',lesson:'兒童乘坐後座並妥善使用合適的乘車保護裝置，所有乘員都在車廂內乘坐。'},
 {title:'小貨車分組上工',type:'workSeats',ids:[296,883],tip:'三位隨車作業人員都要到工地，這輛小貨車駕駛室核定三人，含駕駛。安排接送，另有一輛車可以支援。',lesson:'除駕駛外，小貨車因業務附載的隨車作業人員不得超過兩人，駕駛室也不能超過核定人數。'}
];
missions.push(...dispatchOrders);
function dispatchTask(box,m,finish){
 const scene=node('section',undefined,'dispatch-bay'),reading=node('output'),board=node('div',undefined,'dispatch-board');
 const tools=node('div',undefined,'row'),status=node('p');status.setAttribute('role','status');
 scene.append(reading,board);box.append(scene,tools,status);coachTip(status,m.tip);
 const hint=s=>coachTip(status,s);
 const add=(label,fn)=>{const b=button(label,fn);tools.append(b);return b;};
 function slider(label,min,max,value,draw){
   const wrap=node('label',label),control=node('input');control.type='range';control.min=min;control.max=max;control.value=value;
   wrap.append(control);scene.append(wrap);control.oninput=()=>draw(Number(control.value));draw(value);
 }
 function profile(body,load,offset){
   const scale=100/(body+260);
   board.style.setProperty('--body',body*scale+'%');
   board.style.setProperty('--load',load*scale+'%');
   board.style.setProperty('--offset',offset*scale+'%');
 }
 if(m.type==='pipeLoad'||m.type==='vanLoad'){
   const pipe=m.type==='pipeLoad',body=pipe?500:300,length=pipe?620:280;
   let shift=0,wide=!pipe;
   board.classList.add('load-profile');board.append(node('span',pipe?'車身':'車廂','load-body'),node('span',pipe?'長料':'長板','load-piece'));
   function draw(){
     profile(body,length,shift);
     const front=Math.max(0,-shift),rear=Math.max(0,shift+length-body);
     reading.textContent='前伸 '+front+' cm　後伸 '+rear+' cm'+(pipe?'　車長 500 cm':'　貨寬 '+(wide?'195':'160')+' cm');
   }
   slider('向車頭 ←　前後移動　→ 向車尾',-50,80,-35,v=>{shift=v;draw();});
   if(!pipe)add('調整長板擺放面',()=>{wide=!wide;draw();});
   add(pipe?'固定並放行':'關閉廂門放行',()=>{
     if(shift<0){hint('貨物前端超出界線。往車尾移動一些。');return;}
     if(shift+length-body>(pipe?150:0)){hint(pipe?'後伸已超過車長三成。往車頭收回。':'尾門關不上，先把板材收入廂內。');return;}
     if(wide){hint('長板仍比車廂寬。調整擺放面再關門。');return;}finish();
   });return;
 }
 if(m.type==='crateLoad'){
   let side=false,stack=true,covered=false;
   function draw(){reading.textContent='距地 '+(stack?'3.05':'1.95')+' m　寬 '+(side?'1.75':'2.10')+' m　'+(covered?'已覆蓋綁牢':'未固定');
     board.textContent=stack?'▣　上層箱　／　▣　下層箱':'▣　前箱　　▣　後箱';}
   add('切換堆疊／前後平放',()=>{stack=!stack;covered=false;draw();});
   add('轉動貨箱擺向',()=>{side=!side;covered=false;draw();});
   add('加蓋並綁牢',()=>{covered=true;draw();});
   add('量測放行',()=>{if(stack||!side||!covered)hint(stack?'由地面量到貨頂已超過 2.85 m。改成前後平放。':!side?'貨物寬度超出車身。轉動貨箱擺向。':'移動貨物後需要重新覆蓋固定。');else finish();});draw();return;
 }
 if(m.type==='weighLoad'||m.type==='workSeats'){
   const weigh=m.type==='weighLoad',labels=weigh?['甲箱 2 t','乙箱 2 t','丙箱 3 t']:['作業員甲','作業員乙','作業員丙'];
   const selected=new Set(),delivered=new Set(),buttons=[];
   function load(){return [...selected].reduce((sum,i)=>sum+[2,2,3][i],0);}
   function draw(){
     reading.textContent=weigh?'空車 5 t ＋ 乘員 0.2 t ＋ 貨物 '+load()+' t ＝ '+(5.2+load()).toFixed(1)+' t':'駕駛 1 人 ＋ 作業人員 '+selected.size+' 人';
     board.textContent='已送達 '+delivered.size+' / 3';
     buttons.forEach((b,i)=>{b.disabled=delivered.has(i);b.setAttribute('aria-pressed',String(selected.has(i)));});
   }
   labels.forEach((s,i)=>buttons.push(add(s,()=>{selected.has(i)?selected.delete(i):selected.add(i);draw();})));
   add(weigh?'過磅過橋':'依名單派車',()=>{
     if(!selected.size){hint('先將這趟的貨物或乘員加入名單。');return;}
     if(weigh?5.2+load()>10:selected.size>2){hint(weigh?'總重已超過橋梁限重。卸下一箱，分趟運送。':'駕駛室已超出核定人數。留一位改搭支援車。');return;}
     selected.forEach(i=>delivered.add(i));selected.clear();draw();
     if(delivered.size===3)finish();else hint(weigh?'第一趟已送達。返回裝貨區運送其餘貨箱。':'這組已抵達。用同規格的支援車接送剩下的人員。');
   });draw();return;
 }
 const family=m.type==='familySeats',items=family?['成人乘客','幼童安全椅','行李']:['重箱甲','重箱乙','輕箱甲','輕箱乙'];
 const spots=family?['前座','後座','行李廂','車廂外']:['底板左側','底板右側','上層左側','上層右側'];
 const placement=new Map(),itemButtons=[],spotButtons=[];let held=null;
 items.forEach((s,i)=>itemButtons.push(add(s,()=>{held=i;draw();})));
 spots.forEach((s,i)=>{const b=button(s,()=>{
   if(held===null){hint('先拿起一個待安置項目，再點放置位置。');return;}
   for(const [key,pos] of placement)if(pos===i)placement.delete(key);
   placement.set(held,i);held=null;draw();
 });board.append(b);spotButtons.push(b);});
 function draw(){
   reading.textContent=family?'駕駛已就座　｜　請安置乘客及行李':'車廂剖面　｜　請把四箱分配到架位';
   itemButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(held===i)));
   spotButtons.forEach((b,i)=>{const entry=[...placement].find(([,pos])=>pos===i);b.textContent=spots[i]+'　'+(entry?items[entry[0]]:'空');});
 }
 add(family?'繫妥並出發':'固定四箱放行',()=>{
   if(placement.size!==items.length){hint('仍有項目未安置。');return;}
   if(family&&placement.get(1)!==1){hint('幼童要使用後座的安全座椅。');return;}
   if(family&&(placement.get(0)!==0||placement.get(2)!==2)){hint('安排成人在車廂內的座位，行李收進行李廂。');return;}
   if(!family&&(placement.get(0)>1||placement.get(1)>1)){hint('重箱放到底板左右兩側，以降低重心並分散重量。');return;}
   finish();
 });draw();
}
