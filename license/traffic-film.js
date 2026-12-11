const crossingFilms=[
 {title:'路口錄影・左右轉的起點',ids:[491,494,499],clips:[
   ['汽車左轉，路口無箭頭導向燈。','left',4,2],
   ['汽車右轉，路口無箭頭導向燈。','right',3,1],
   ['汽車先越線，後來遇燈號變換。','left',2,4]]},
 {title:'路口錄影・迴轉時看哪一盞燈',ids:[498,505],clips:[
   ['橫向燈已轉紅，本向尚未轉綠，汽車起步迴轉。','uturn',4,0],
   ['綠燈且無禁止迴轉標誌，確認無來車後迴轉。','uturn',2,5]]},
 {title:'路口錄影・停在穿越道上的車頭',ids:[500,503],clips:[
   ['本向為紅燈，車身伸入枕木紋後才停住。','stripe',3,1],
   ['未另繪路口範圍，前車企圖穿越，已妨礙橫向通行。','straight',4,2],
   ['車頭在綠燈時進入路口，稍後才變紅。','straight',2,5]]}
];
for(const m of crossingFilms)missions.push({...m,type:'crossingFilm',tip:'拖動錄影時間軸，截取車頭剛越過停止線的畫面，再依當下本向號誌建檔。',lesson:'路口影像要同時核對本向燈號、車頭越線瞬間及行車方向。'});
function crossingFilm(box,m,finish){
  const caption=node('strong'),scene=node('div',undefined,'crossing-film'),car=node('span',undefined,'film-car'),lamps=node('div',undefined,'film-lamps');
  scene.setAttribute('aria-label','路口俯視錄影，車從下方駛來');scene.append(car,lamps);
  const panel=node('section',undefined,'film-panel'),viewer=node('output'),timeline=node('input'),record=node('output'),actions=node('div',undefined,'row'),hint=node('p');
  timeline.type='range';timeline.min=0;timeline.max=7;timeline.step=.1;timeline.setAttribute('aria-label','錄影時間（秒）');
  hint.setAttribute('role','status');panel.append(caption,scene,viewer,timeline,record);box.append(panel,actions,hint);
  let index=0,stamp=null;
  function draw(){
    const [desc,dir,hit,red]=m.clips[index],t=Number(timeline.value),advance=t-hit,entered=advance>0;
    const forward=Math.min(69,Math.max(-46,advance*18)),turn=dir==='left'?-1:dir==='right'?1:0;
    let x=55+turn*Math.max(0,advance-1)*11,y=64-forward;
    if(dir==='stripe')y=Math.max(52,y);
    if(turn)y=Math.max(37,y);
    let angle=turn*Math.min(90,Math.max(0,advance-1)*55);
    if(dir==='uturn'&&advance>.8){const a=Math.min(Math.PI,(advance-.8)*1.7);x-=10*(1-Math.cos(a));y=49-13*Math.sin(a)+Math.max(0,advance-2.65)*12;angle=-a*180/Math.PI;}
    car.style.left=x+'%';car.style.top=y+'%';car.style.transform='translate(-50%,0) rotate('+angle+'deg)';
    const own=t>=red?'紅':t>=red-.6?'黃':'綠';
    lamps.textContent='本向 '+own+'燈'+(dir==='uturn'?'　橫向 '+(t>=2?'紅':'綠')+'燈':'');lamps.dataset.color=own;
    scene.classList.toggle('without-stripe',dir==='straight');
    viewer.textContent=t.toFixed(1)+' 秒　'+(entered?'車頭已越線':advance===0?'車頭到線':'車頭在線前')+'　'+own+'燈';
    record.textContent=stamp===null?'尚未擷取證據':'已擷取 '+stamp.toFixed(1)+' 秒';
  }
  function load(){stamp=null;timeline.value=0;caption.textContent='影像 '+(index+1)+'／'+m.clips.length+'　'+m.clips[index][0];draw();coachTip(hint,m.tip);}
  timeline.oninput=draw;
  actions.append(button('擷取本格',()=>{stamp=Number(timeline.value);draw();}));
  function file(violation){
    const [,,hit,red]=m.clips[index];
    if(stamp===null||stamp<=hit||stamp>hit+.35){coachTip(hint,'請截取車頭剛過線的第一小段，才能判斷越線時的燈色。');return;}
    if(violation!==(hit>=red)){coachTip(hint,'核對本向號誌在越線瞬間的顏色，再把紀錄送入對應案件。');return;}
    if(++index===m.clips.length){finish();return;}load();
  }
  actions.append(button('建立闖紅燈案件',()=>file(true)),button('存為綠燈通過紀錄',()=>file(false)));load();
}
