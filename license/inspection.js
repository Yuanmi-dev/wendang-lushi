// Parked-car exercises use native buttons and a range so touch and keyboard
// players can inspect the same physical positions.
function inspectionTask(box,m,finish){
  const scene=node('div',undefined,'inspection'),status=node('p');
  const actions=node('div',undefined,'row');
  status.setAttribute('role','status');box.append(scene,status,actions);
  coachTip(status,m.tip);
  function action(label,fn){const b=button(label,fn);actions.append(b);return b;}
  if(m.type==='headrest'){
    const diagram=node('div',undefined,'seat-profile');
    diagram.innerHTML='<span class="seat-back"></span><span class="adjustable-rest"></span><span class="driver-head"><i></i></span><span class="ear-guide"></span>';
    const slider=node('input');slider.type='range';slider.min=0;slider.max=8;slider.value=1;
    slider.setAttribute('aria-label','頭枕高度');
    const reading=node('strong');
    function adjust(){
      const delta=Number(slider.value)-5;
      diagram.style.setProperty('--offset',(-delta*9)+'px');
      reading.textContent=delta===0?'中心與耳朵上緣齊平':'頭枕中心比耳朵上緣'+(delta<0?'低':'高');
      slider.setAttribute('aria-valuetext',reading.textContent);
    }
    scene.append(diagram,reading,slider);slider.oninput=adjust;adjust();
    action('固定頭枕',()=>Number(slider.value)===5?finish():coachTip(status,reading.textContent+'。往'+(Number(slider.value)<5?'上':'下')+'移動，再比對兩條線。'));
    return;
  }
  const belts=m.type==='belts',labels=m.bus?['客運駕駛','四歲乘客','七歲乘客','成人乘客']:belts?['駕駛座','前座乘客','左後乘客','右後乘客']:['左前輪','右前輪','左後輪','右後輪'];
  const checked=new Set(),pressure=[32,32,26,30],target=32;
  let selected=null;
  const grid=node('div',undefined,'vehicle-plan'),reading=node('strong');
  scene.append(node('small',belts?'車頭方向 ↑':'車頭方向 ↑　｜　本車冷胎標示 32 psi'),grid,reading);
  const buttons=labels.map((label,i)=>{
    const b=button(label,()=>{
      if(belts){checked.has(i)?checked.delete(i):checked.add(i);}
      else{selected=i;checked.add(i);}
      draw();
    });
    grid.append(b);return b;
  });
  function draw(){
    buttons.forEach((b,i)=>{
      b.className=belts?'belt-position':'wheel-position';
      b.setAttribute('aria-pressed',String(belts?checked.has(i):selected===i));
      b.textContent=labels[i]+'　'+(belts?(checked.has(i)?'已扣':'待扣'):checked.has(i)?pressure[i]+' psi':'待測');
    });
    reading.textContent=belts?'已扣 '+checked.size+' / 4 席':selected===null?'請點選輪胎接上胎壓計':labels[selected]+'　'+pressure[selected]+' psi';
  }
  if(!belts){
    for(const [label,delta] of [['打氣 +1',1],['放氣 −1',-1]]){
      action(label,()=>{
        if(selected===null){coachTip(status,'先選一個輪胎。接上胎壓計才能讀值和調整。');return;}
        pressure[selected]=Math.max(0,Math.min(50,pressure[selected]+delta));draw();
      });
    }
  }
  action('出發',()=>{
    if(checked.size<4){coachTip(status,belts?'還有人沒扣好。請確認'+labels.filter((_,i)=>!checked.has(i)).join('、')+'的安全帶。':'還有輪胎沒量過。請逐輪接上胎壓計。');return;}
    if(!belts&&pressure.some(p=>p!==target)){coachTip(status,'胎壓還沒調妥。再次量測'+labels.filter((_,i)=>pressure[i]!==target).join('、')+'，依本車標示調整。');return;}
    finish();
  });
  draw();
}
