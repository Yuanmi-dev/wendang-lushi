// One active driving surface. Track each physical key/finger independently.
let driverInput;
function drivingInput(root){
  const held=new Map(), bindings=new Map(), buttons=new Map();
  const refresh=()=>buttons.forEach((b,name)=>b.classList.toggle('pressed',[...held.values()].includes(name)));
  function bind(b,codes,onTap){
    const name=b.textContent;
    buttons.set(name,b);
    b.dataset.hotkey=codes[0].replace(/^Key/,'');
    b.setAttribute('aria-keyshortcuts',codes.map(c=>c.replace(/^Key/,'')).join(' '));
    for(const code of codes)bindings.set(code,{name,onTap});
    if(onTap){b.onclick=onTap;return;}
    b.onpointerdown=e=>{
      if(e.button!==0)return;
      e.preventDefault();
      try{b.setPointerCapture(e.pointerId);}catch(error){if(error.name!=='NotFoundError')throw error;}
      held.set('p'+e.pointerId,name);refresh();
    };
    b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{held.delete('p'+e.pointerId);refresh();};
  }
  driverInput={root,bind,has:name=>[...held.values()].includes(name),clear(){held.clear();refresh();},
    key(e){
      const code=e.code||(/^[a-z]$/i.test(e.key)?'Key'+e.key.toUpperCase():e.key);
      const binding=bindings.get(code);if(!binding)return;
      e.preventDefault();
      if(e.type==='keyup')held.delete(code);
      else if(binding.onTap){if(!e.repeat)binding.onTap();}
      else held.set(code,binding.name);
      refresh();
    }};
  return driverInput;
}
for(const event of ['keydown','keyup'])window.addEventListener(event,e=>{
  if(driverInput?.root.isConnected&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.closest?.('input,textarea,[contenteditable="true"]'))driverInput.key(e);
});
window.addEventListener('blur',()=>driverInput?.clear());
document.addEventListener('visibilitychange',()=>{if(document.hidden)driverInput?.clear();});
let hornAudio;
function shortHorn(){
  try{
    if(JSON.parse(localStorage.getItem('wendangLushi.v1')||'{}').muted)return;
    hornAudio ||= new (window.AudioContext||window.webkitAudioContext)();
    hornAudio.resume().catch(()=>{});
    const osc=hornAudio.createOscillator(),gain=hornAudio.createGain(),t=hornAudio.currentTime;
    osc.type='triangle';osc.frequency.value=370;gain.gain.setValueAtTime(.08,t);gain.gain.exponentialRampToValueAtTime(.001,t+.2);
    osc.connect(gain);gain.connect(hornAudio.destination);osc.start(t);osc.stop(t+.21);
  }catch{}
}

// Calibrate against the player's grip and project gravity onto screen-right.
function tiltSteering(root, container, status){
  let amount=0, neutral=null, orientation=null, timer, active=false;
  const sensor=window.DeviceOrientationEvent;
  if(!sensor || !navigator.maxTouchPoints)return ()=>0;
  const toggle=document.createElement('button');
  toggle.type='button';toggle.textContent='傾斜轉向';toggle.setAttribute('aria-pressed','false');
  container.append(toggle);
  function recenter(){neutral=null;amount=0;}
  function stop(){
    document.removeEventListener('visibilitychange',recenter);
    active=false;amount=0;neutral=null;clearTimeout(timer);
    window.removeEventListener('deviceorientation',sample);
    toggle.textContent='傾斜轉向';toggle.setAttribute('aria-pressed','false');
  }
  function sample(e){
    if(!root.isConnected){stop();return;}
    if(!Number.isFinite(e.beta)||!Number.isFinite(e.gamma)||document.hidden)return;
    const angle=screen.orientation?.angle??window.orientation??0, rad=Math.PI/180;
    const gravity=Math.cos(angle*rad)*Math.cos(e.beta*rad)*Math.sin(e.gamma*rad)+Math.sin(angle*rad)*Math.sin(e.beta*rad);
    const roll=Math.asin(Math.max(-1,Math.min(1,gravity)))/rad;
    if(neutral===null||orientation!==angle){
      neutral=roll;orientation=angle;clearTimeout(timer);
      toggle.textContent='關閉傾斜';toggle.setAttribute('aria-pressed','true');
      coachTip(status,'已校正。手機往哪一側傾，車就往哪一側轉；回到握持角度即可回正。');
    }
    const delta=roll-neutral;
    amount=Math.sign(delta)*Math.min(1,Math.max(0,(Math.abs(delta)-3)/17));
  }
  toggle.onclick=async()=>{
    if(active){stop();coachTip(status,'已切回方向鍵。');return;}
    toggle.disabled=true;
    try{
      if(sensor.requestPermission && await sensor.requestPermission()!=='granted')throw Error();
      if(!root.isConnected)return;
      active=true;toggle.textContent='等待感測';
      coachTip(status,'請握穩手機。現在的握持角度將設為直行。');
      document.addEventListener('visibilitychange',recenter);
      window.addEventListener('deviceorientation',sample);
      timer=setTimeout(()=>{stop();coachTip(status,'未收到感測資料。請使用方向鍵，或稍後再試。');},3000);
    }catch{stop();coachTip(status,'無法啟用感測。可繼續使用方向鍵轉向。');}
    finally{toggle.disabled=false;}
  };
  const observer=new MutationObserver(()=>{if(!root.isConnected){stop();observer.disconnect();}});
  observer.observe(document.getElementById('app'),{childList:true,subtree:true});
  return ()=>active&&!document.hidden?amount:0;
}

function signalLampLit(start,now){return matchMedia('(prefers-reduced-motion: reduce)').matches || (now-start)%800<400;}
