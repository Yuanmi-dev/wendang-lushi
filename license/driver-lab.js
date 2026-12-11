const perceptionLabs=[
 {title:'移動中的視野測試架',mode:'vision',ids:[84,309,745,778],tip:'用封閉式模擬器比較速度和視野。調整注視距離，用左右掃視找出兩側的警示燈。酒精效果僅在固定試驗架模擬。'},
 {title:'行人碰撞的兩次重播',mode:'impact',ids:[316,422],tip:'在虛擬測試架設定兩次撞擊速度，比較題庫模型，再啟用自動緊急煞車，讓測試車停在假人前。'},
 {title:'變速箱的扭力測試台',mode:'gear',ids:[179,196,219],tip:'先用 D 檔進入模擬高速公路。相同車速下記錄高低兩檔的輪上扭力，再於封閉測試架模擬降一檔加速超越。'},
 {title:'狹路會車的方向盤',mode:'wheel',ids:[284,653,801],tip:'在試驗架調整兩車外緣的間隔。握穩方向盤抵住大型車通過時的擾動，再交叉換手完成大角度轉向。'}
];
for(const m of perceptionLabs)missions.push({...m,type:'driverLab',lesson:m.tip});
function driverLab(box,m,finish){
 const desk=node('section',undefined,'case-desk'),header=node('strong'),display=node('output'),log=node('ol'),tools=node('div',undefined,'row'),hint=node('p');
 hint.setAttribute('role','status');desk.append(header,display);box.append(desk,tools,log,hint);
 const say=s=>coachTip(hint,s),act=(s,fn)=>tools.append(button(s,fn)),record=s=>log.append(node('li',s));
 function slider(label,min,max,step,value){
   const wrap=node('label',label),r=node('input');r.type='range';r.min=min;r.max=max;r.step=step;r.value=value;wrap.append(r);desk.append(wrap);return r;
 }
 let stage=0;
 if(m.mode==='vision'){
   const gaze=slider('注視距離',10,90,5,20),sector=slider('掃視方向（左／中／右）',-60,60,5,0);
   const surface=node('canvas');surface.width=370;surface.height=100;surface.style.width='100%';desk.append(surface);
   const rows=[['低速 20 km/h',55,20],['高速 80 km/h',24,65],['酒精影響模擬',17,20]],seen=new Set();
   function render(){
     const [label,span,dist]=rows[stage],center=185+Number(sector.value)*2.2,r=span*2.2,ctx=surface.getContext('2d');
     header.textContent=label;display.textContent='注視距離 '+gaze.value+' m　已標記 '+seen.size+' / 2　｜　本輪觀察點 '+dist+' m';
     ctx.fillStyle='#182c32';ctx.fillRect(0,0,370,100);ctx.fillStyle='#667a73';ctx.fillRect(center-r,10,2*r,80);
     for(const point of [-45,45]){const p=185+point*2.2;ctx.fillStyle=seen.has(point)?'#94e7c9':Math.abs(point-sector.value)<=span?'#ffd26e':'#243438';ctx.beginPath();ctx.arc(p,52,10,0,Math.PI*2);ctx.fill();}
   }
   act('標記掃視中心附近的燈',()=>{const p=[-45,45].find(p=>Math.abs(p-sector.value)<=12);if(p!==undefined)seen.add(p);else say('將視線轉向亮燈，再標記它的位置。');render();});
   act('記錄本輪視野',()=>{if(seen.size<2||Number(gaze.value)!==rows[stage][2]){say('調整注視距離到本輪觀察點，並掃視兩側。');return;}record(rows[stage][0]+'・兩側燈均已定位');if(++stage===3){header.textContent='酒精模擬結束，安排返程';tools.replaceChildren();act('交車鑰匙給未飲酒的指定駕駛',finish);gaze.disabled=sector.disabled=true;return;}seen.clear();sector.value=0;render();});gaze.oninput=sector.oninput=render;render();
 }else if(m.mode==='impact'){
   const speed=slider('測試車速',10,60,5,20);let aeb=false;
   function show(){header.textContent=['假人試驗・30 km/h','假人試驗・50 km/h','障礙物煞停試驗'][stage];display.textContent=speed.value+' km/h　AEB '+(aeb?'開':'關');}
   act('切換 AEB',()=>{aeb=!aeb;show();});act('運行虛擬滑台',()=>{
     if(stage<2){if(aeb||Number(speed.value)!==[30,50][stage]){say('關閉自動介入，依工單設定撞擊速度。');return;}
       record(speed.value+' km/h・依本題所引用的模型，死亡機率約 '+[10,80][stage]+'%');stage++;show();
     }else if(!aeb||Number(speed.value)>30)say('本架的煞停試驗條件為 30 km/h 以下。啟用 AEB 再測。');
     else{record('偵測假人 → 警告 → 自動煞停');tools.replaceChildren();act('交付兩次比較與煞停紀錄',finish);}
   });speed.oninput=show;show();
 }else if(m.mode==='gear'){
   const gears=['N','D','4','3'];let gear=0;
   const torque=[0,160,160,230];
   function show(){header.textContent=['高速公路巡航','同速量測四檔','同速量測三檔','恢復四檔準備超越','降一檔加速'][stage];display.textContent='檔位 '+gears[gear]+'　試驗架輪上扭力 '+torque[gear]+' N·m';}
   for(let i=0;i<gears.length;i++)act(gears[i]+' 檔',()=>{gear=i;show();});
   act('操作試驗架油門',()=>{if(gear!==[1,2,3,2,3][stage]){say('目前傳動檔位不符合本輪工況。');return;}record(header.textContent+'・'+display.textContent);if(++stage===5){finish();return;}show();});show();
 }else{
   const gap=slider('兩車外緣間隔（公分）',10,100,5,30);let held=false,angle=0;
   function show(){header.textContent=stage?'轉向練習・目標 270°':'大型車交會試驗';display.textContent='間距 '+gap.value+' cm　盤角 '+angle+'°　'+(held?'雙手握穩':'未握穩');}
   act('雙手握穩',()=>{held=true;show();});
   act('放行大型車',()=>{if(!held||Number(gap.value)<50){say('間隔不足半公尺或方向盤未握穩，試驗車受到擾動。');return;}stage=1;show();});
   for(const hand of ['左','右'])act(hand+'手交叉接盤',()=>{if(!stage||!held||hand!==(angle%180===0?'右':'左')){say('先完成會車，接著用右、左手交替接盤。');return;}angle+=90;show();if(angle===270)finish();});
   gap.oninput=show;show();
 }say(m.tip);
}
