const measurementJobs=[
 {title:'交車時的儀表抄錄',mode:'dash',ids:[982,1006,1026],tip:'先切換到引擎轉速表，依倍率抄錄實際轉速。再用 ODO 核對本車從出廠起的總里程。'},
 {title:'車體廠的高度限界',mode:'height',ids:[1087],tip:'替兩輛寬度不同的小型車設定驗收門架。全高不得超過全寬的 1.5 倍，並有 2.85 公尺上限。'},
 {title:'彎道半徑與前後輪軌跡',mode:'sweep',ids:[590,621,654],tip:'用等半徑軌道分別量測短軸與長軸車，再比較同一輛車低速、高速繞彎時的側向負荷。'},
 {title:'出口預告的里程牌',mode:'distance',ids:[251],tip:'調整出口預告標誌所在的里程。標誌上的數字是從此處到出口的剩餘距離。'}
];
for(const m of measurementJobs)missions.push({...m,type:'measurement',lesson:m.tip});
function measurementTask(box,m,finish){
  const bench=node('section',undefined,'case-desk'),title=node('strong'),panel=node('output'),target=node('output'),controls=node('div',undefined,'row'),hint=node('p');
  hint.setAttribute('role','status');bench.append(title,panel,target);box.append(bench,controls,hint);
  const tip=s=>coachTip(hint,s),act=(label,fn)=>controls.append(button(label,fn));
  let stage=0;
  function slider(label,min,max,step,value,update){
    const wrap=node('label',label),range=node('input');range.type='range';range.min=min;range.max=max;range.step=step;range.value=value;range.oninput=update;wrap.append(range);bench.append(wrap);return range;
  }
  if(m.mode==='dash'){
    const instruments=[['RPM ×1,000',1],['TRIP A',53.4],['ODO',87053]],units=['轉／分','公里'];
    let current=1;const entry=numericEntry('抄表數值',units[0]),field=entry.input;bench.append(entry.group);
    const show=()=>{title.textContent=stage?'交車紀錄・總里程':'引擎工單・每分鐘轉速';panel.textContent=instruments[current].join('　');entry.suffix.textContent=units[stage];};
    act('切換儀表',()=>{current=(current+1)%3;show();});
    act('保存抄表紀錄',()=>{
      if(current!==(stage?2:0)){tip('先切換至工單指定的儀表。');return;}
      if(entry.value()!==(stage?87053:1000)){entry.mark(field.value?'核對儀表讀值與倍率。':'請填寫讀值。');field.focus();return;}entry.mark('');
      if(stage++){finish();return;}field.value='';show();
    });show();
  }else if(m.mode==='sweep'){
    const rows=[[2.5,20],[5,20],[5,40]];let long=false,fast=false;
    function show(){
      title.textContent='軌道半徑固定 10 m　試驗 '+(stage+1)+'／3';panel.textContent=(long?'長軸車 5 m':'短軸車 2.5 m')+'　'+(fast?40:20)+' km/h';
      target.textContent='目標軸距 '+rows[stage][0]+' m　試驗車速 '+rows[stage][1]+' km/h';
    }
    act('更換軸距',()=>{long=!long;show();});act('切換試驗車速',()=>{fast=!fast;show();});
    const logs=node('ol');box.append(logs);
    act('運轉一圈並留下輪跡',()=>{
      const wheelbase=long?5:2.5,speed=fast?40:20;
      if(wheelbase!==rows[stage][0]||speed!==rows[stage][1]){tip('試驗條件尚未對準工單。');return;}
      const inner=Math.sqrt(100-wheelbase**2),width=(10-inner).toFixed(2),acc=((speed/3.6)**2/10).toFixed(1);
      logs.append(node('li',wheelbase+' m 軸距・'+speed+' km/h　前後輪軌跡差 '+width+' m　側向加速度 '+acc+' m/s²'));
      if(++stage===3){title.textContent='試驗紀錄已齊';panel.textContent='長軸車需要較寬的彎道空間。相同半徑下，提高車速會增加側向負荷。';target.textContent='';controls.replaceChildren(button('交付三次試驗紀錄',finish));return;}show();
    });show();
  }else{
    const height=m.mode==='height',jobs=height?[[1.6,2.4],[2.1,2.85]]:[[56,54],[106.5,104.5]];
    const range=slider(height?'門架高度':'預告牌里程',height?1.4:45,height?3.4:110,height?.05:.1,height?1.8:49,show);
    function show(){
      title.textContent=(height?'小型車限界測量':'高速公路出口測量')+'　'+(stage+1)+'／2';
      panel.textContent=height?'車體實測全寬 '+jobs[stage][0]+' m':'出口位於 '+jobs[stage][0]+' km　預告牌面 '+(stage?'2 km':'2,000 m');
      target.textContent=(height?'門架　':'放樣點　')+Number(range.value).toFixed(height?2:1)+(height?' m':' km');
    }
    act(height?'驗收最高容許高度':'部署預告牌',()=>{
      if(Math.abs(Number(range.value)-jobs[stage][1])>.001){tip(height?'以寬度的 1.5 倍與 2.85 公尺相比，取較低者。':'預告牌須位在出口上游正確距離。');return;}
      if(++stage===2){finish();return;}show();
    });show();
  }
  tip(m.tip);
}
