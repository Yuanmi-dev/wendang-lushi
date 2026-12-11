const routePlans=[
 {title:'國三南下的派車圖',ids:[268,291,595],directionStages:[0,1],tip:'運送兩份貨物。先沿南北向國道三號南下，再轉東西向國道六號往東。地圖為方位練習示意。',stops:['國三南下','國六東行','東站卸貨'],wrong:['國三北上','國六西行','西站卸貨']},
 {title:'車流如何進出立體交流道',ids:[285,549,718],tip:'從平面道路出發，把車送到高速公路另一座交流道外的收件站。循匝道進出，分清加速車道和減速車道。',stops:['入口匝道','加速車道','中央分隔主線','減速車道','出口匝道'],wrong:['平面穿越主線','減速車道','對向主線','加速車道','入口匝道']},
 {title:'目的地在左，路口只能右轉',ids:[598],directionStages:[0],sign:579,tip:'左方的收件點在下一街廓。依入口藍色牌面駛離路口，在允許轉向的街口繞回收件點。',stops:['轉入右側街道','沿街廓繞行','停入收件車格'],wrong:['直接左轉','單行道逆向捷徑','併排停在車格外']},
 {title:'暴雨後的山區運送',ids:[414,415,416],tip:'查看降雨與公路封閉資訊，再安排山區配送。途中落石擋住路面，須退出危險區，改走開放路線。',stops:['讀取降雨警戒','查看封橋公告','退回安全避車區','改走開放替代道'],wrong:['只看日出時刻','駛過封閉護欄','停在落石坡腳','移開封路柵欄']},
 {title:'事故封路的街廓',ids:[400],tip:'員警正在處理前方事故，入口已管制。循改道路線離開，在下一街口回到配送路線。',sign:668,stops:['駛入改道支線','通過外圍街口','回到配送路線'],wrong:['靠近現場觀看','停在警車旁拍攝','駛入管制區']}
];
for(const m of routePlans)missions.push({...m,type:'routeBoard',lesson:'已依現場管制與路線抵達目的地。'});
function routeBoardTask(box,m,finish){
 const board=node('section',undefined,'case-desk'),order=node('strong',m.tip),track=node('div'),read=node('output'),hint=node('p'),choices=node('div',undefined,'row');
 hint.setAttribute('role','status');track.style.cssText='background:#e2edda;border-radius:12px;padding:12px;min-height:3em;color:#17483d';
 board.append(order,track,read);
 if(m.sign){const img=node('img');img.src='signs/'+bank[m.sign-1].images[0];img.alt='目前入口的交通標誌';img.style.cssText='width:64px;height:64px;object-fit:contain';board.append(img);}
 box.append(board,choices,hint);
 const path=[];let failed=false;
 function show(){
   choices.replaceChildren();track.textContent=['起點',...path].join('　→　');read.textContent='行程 '+path.length+' / '+m.stops.length;
   if(failed){choices.append(button('回到上一個安全位置',()=>{failed=false;show();coachTip(hint,'已回到分岔，重新安排下一段。');}));return;}
   if(path.length===m.stops.length){choices.append(button('交付運送紀錄',finish));return;}
   const i=path.length,options=[m.stops[i],m.wrong[i]];
   if(i%2===0)options.reverse();
   function travel(next){
     if(next===m.stops[i]){path.push(next);coachTip(hint,'已抵達「'+next+'」。');}
     else{failed=true;coachTip(hint,'「'+next+'」無法安全完成這段任務。'+m.tip);}
     show();
   }
   if(m.directionStages?.includes(i)){
     const entry=directionEntry('下一段行車方向',options);
     choices.append(entry.group,button('確認方向',()=>{
       const chosen=entry.selected();if(chosen)travel(chosen.value);
       else{entry.mark('請先選擇方向。');entry.radios[0].focus();}
     }));
   }else for(const next of options)choices.append(button(next,()=>travel(next)));
 }
 show();coachTip(hint,'逐段設定並行走路線。');
}
