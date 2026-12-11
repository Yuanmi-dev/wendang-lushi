// The road simulation measures distance along x. Project it upwards on phones.
const uprightRoad = matchMedia('(orientation: portrait)');
function roadView(canvas, length, breadth, focus) {
  const ctx = canvas.getContext('2d');
  const w = Math.max(1,canvas.clientWidth), h = Math.max(1,canvas.clientHeight);
  const ratio = Math.min(devicePixelRatio || 1, 3);
  const bw = Math.round(w*ratio), bh = Math.round(h*ratio);
  if(canvas.width!==bw || canvas.height!==bh){canvas.width=bw;canvas.height=bh;}
  ctx.setTransform(bw/w,0,0,bh/h,0,0);
  ctx.fillStyle='#cad9b1';ctx.fillRect(0,0,w,h);
  if(!uprightRoad.matches){
    const scale=Math.min(w/length,h/breadth);
    const left=(w-length*scale)/2;
    ctx.translate(left,(h-breadth*scale)/2);ctx.scale(scale,scale);
    return {along: px=>(px-left)/scale};
  }
  const scale = focus===undefined ? Math.min(h/length,w/breadth) : Math.min(w/breadth,Math.max(h/length,1.35));
  const visible=h/scale;
  const start=visible>=length?(length-visible)/2:Math.max(0,Math.min(length-visible,focus-visible*.3));
  ctx.translate((w-breadth*scale)/2,h+start*scale);ctx.rotate(-Math.PI/2);ctx.scale(scale,scale);
  return {along: (px,py)=>start+(h-py)/scale};
}
function roadLabel(ctx,text,x,y){
  ctx.save();ctx.translate(x,y);if(uprightRoad.matches)ctx.rotate(Math.PI/2);
  ctx.fillText(text,0,0);ctx.restore();
}

// Replace the existing live status in place so a correction never covers the road.
function coachTip(status, text){
  if(status.dataset.coachText===text && status.firstElementChild)return;
  status.dataset.coachText=text;
  const note=document.createElement('span');
  note.className='coach-note';
  const icon=document.createElement('span');
  icon.className='coach-icon';icon.setAttribute('aria-hidden','true');icon.textContent='📣';
  const copy=document.createElement('span');
  const end=text.indexOf('。');
  const headline=document.createElement('strong');
  headline.textContent=end<0?text:text.slice(0,end+1);
  copy.append(headline);
  if(end>=0 && text.slice(end+1).trim())copy.append(document.createTextNode(text.slice(end+1).trim()));
  note.append(icon,copy);status.replaceChildren(note);
}

// The approach courses simulate 8 world units per metre. Announce changes of
// action; the HUD supplies live readings between announcements.
function approachCoach(status){
  let phase='';
  return {
    reset(){phase='';},
    update(speed,remaining,target,deceleration,landmark){
      if(remaining<=0)return;
      const stage=landmark+':'+target;
      if(speed<=target){
        if(target>0 && phase.startsWith(stage) && phase!==stage+'safe'){
          phase=stage+'safe';
          coachTip(status,'車速已降到本關目標內。距'+landmark+'約 '+Math.ceil(remaining/8)+' 公尺，保持慢速。');
        }
        return;
      }
      if(remaining>speed*2.8+16)return;
      const braking=(speed*speed-target*target)/(2*deceleration);
      const urgent=remaining<=braking+speed*.95+4;
      const next=stage+(urgent?'brake':'ease');
      if(next===phase || (phase===stage+'brake'&&!urgent))return;
      phase=next;
      const kmh=Math.round(speed*.45), metres=Math.ceil(remaining/8);
      const goal=target?'降至本關目標 '+Math.floor(target*.45)+' km/h 以下':'停在目標線前';
      coachTip(status,'距'+landmark+'約 '+metres+' 公尺，目前 '+kmh+' km/h。'+(urgent?'現在煞車，':'先收油準備減速，')+goal+'。');
    }
  };
}
