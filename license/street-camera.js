function streetCameraControl(info,input,repaint){
  let cockpit=false;
  const camera=button('視角：車後',()=>{});
  camera.setAttribute('aria-label','切換駕駛座視角');
  input.bind(camera,['KeyC'],()=>{
    cockpit=!cockpit;
    camera.textContent=cockpit?'視角：駕駛座':'視角：車後';
    camera.setAttribute('aria-label',cockpit?'切換車後視角':'切換駕駛座視角');
    repaint();
  });
  info.append(camera);info.classList.add('camera-info');
  return ()=>cockpit;
}
// City block in the same longitudinal/lateral coordinates as the driving model.
// Positive z is height above the pavement. Clip faces at the camera's near plane.
function turnPose(distance,side){
  if(!side)return [distance,153,0];
  const start=side===1?430:530, radius=side===1?70:30;
  const angle=Math.min(Math.PI/2,Math.max(0,(distance-start)/radius));
  const exit=Math.max(0,distance-start-radius*Math.PI/2);
  return [Math.min(distance,start)+radius*Math.sin(angle),153+side*(radius*(1-Math.cos(angle))+exit),side*angle];
}
function drawStreetCamera(canvas,distance,cockpit,{type,side,lit,finished,lights,crossing,junction,highway,wetTime,fork,officer,yard,merge,blind,walkTime,zone,works,track,curbRun,pass,marked,circle,truckScene,nightRun,grip,bicycle,approach,order}){
  const ctx=canvas.getContext('2d'),w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const ratio=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  }
  ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  const [x,y,a]=approach?.pose??grip?.pose??circle?.pose??marked?.pose??(yard?[yard.car.x,yard.car.y,yard.car.a]:fork?[distance,136+fork.lane*23,0]:turnPose(distance,side)),cos=Math.cos(a),sin=Math.sin(a);
  let occlusionEdge;
  const behind=cockpit?-5:84,height=highway?.truck?(cockpit?20:39):cockpit?12:30;
  const lens=Math.min(w*.86,h*(cockpit?.97:1.12)),horizon=h*(cockpit?.47:.34);
  const cx=x-behind*cos,cy=y-behind*sin;
  function poly(points,color){
    const verts=points.map(([px,py,z=0])=>{
      const dx=px-cx,dy=py-cy;
      return [dy*cos-dx*sin,height-z,dx*cos+dy*sin];
    });
    const clipped=[];
    for(let i=0;i<verts.length;i++){
      const p=verts[i],q=verts[(i+1)%verts.length];
      if(p[2]>=2)clipped.push(p);
      if((p[2]>=2)!==(q[2]>=2)){
        const t=(2-p[2])/(q[2]-p[2]);clipped.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,2]);
      }
    }
    if(clipped.length<3)return;
    ctx.beginPath();clipped.forEach(([u,v,d],i)=>{
      const sx=w/2+lens*u/d,sy=horizon+lens*v/d;
      if(i)ctx.lineTo(sx,sy);else ctx.moveTo(sx,sy);
    });ctx.closePath();ctx.fillStyle=color;ctx.fill();
  }
  function strip(x1,y1,x2,y2,color){poly([[x1,y1],[x2,y1],[x2,y2],[x1,y2]],color);}
  // A roadside object's dimensions are in world units. Its face stays legible
  // while its projected position and size follow the moving camera.
  function billboard(px,py,draw){
    const depth=(px-cx)*cos+(py-cy)*sin;
    if(depth<3)return;
    const scale=lens/depth;
    ctx.save();ctx.translate(w/2+scale*((py-cy)*cos-(px-cx)*sin),horizon+scale*height);
    ctx.scale(scale,scale);draw();ctx.restore();
  }
  const night=highway?.night||!!nightRun||grip?.job?.mode==='night'||grip?.glare,rain=highway?.rain||grip?.wet;
  const sky=ctx.createLinearGradient(0,0,0,horizon);sky.addColorStop(0,night?'#0b1626':rain?'#768e99':'#83c7da');sky.addColorStop(1,night?'#334556':rain?'#cad3d2':'#eff1ce');
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);ctx.fillStyle=night?'#233934':'#b5c79d';ctx.fillRect(0,horizon,w,h-horizon);
  if(grip?.gate)gateGround(grip,poly);
  else if(grip?.corridor)corridorGround(grip,poly);
  else if(grip?.narrow)narrowGround(grip,poly);
  else if(grip?.ramp)interchangeGround(grip,poly);
  else if(grip)paintGripRoad(grip,poly);
  else if(circle)paintCircleGround(circle,strip,poly);
  else if(yard)drawYardGround(yard,strip,poly);
  else drawCity();
  function drawCity(){
  strip(-800,59,1600,196,night?'#48534e':'#decdaf');if(side&&!works&&!pass)strip(462,-800,598,1600,'#decdaf');
  strip(-800,70,1600,183,night?'#222d38':'#465960');if(side&&!works&&!pass)strip(474,-800,586,1600,'#465960');
  for(let i=-320;i<1250;i+=48){
    if(!side||i+23<474||i>586)strip(i,126,i+23,128,highway&&!night?'#f4f0d9':night?'#a99c72':'#edc65f');
    if(side&&!works&&!pass&&(i+23<70||i>183))strip(529,i,531,i+23,'#edc65f');
  }
  if(order){
    strip(386,130,389,181,'#fff9db');
    if(order.yieldLine)poly([[380,152],[390,139],[390,165]],'#f6f1dc');
    if(order.paired)for(let py=-600;py<1200;py+=32){strip(498,py,500,py+14,'#efeee3');strip(559,py,561,py+14,'#efeee3');}
  }
  if(approach){
    strip(-800,130,474,194,'#465960');
    if(approach.walk)for(let py=74;py<193;py+=14)strip(approach.line,py,approach.line+17,py+7,'#f6f0dc');
    for(let s=approach.start-120;s<474;s+=16){
      if(s<approach.start+60||s>=approach.line-115){
        if(approach.island)strip(s,155,s+16,161,'#adbb8e');
        else{strip(s,155,s+16,156,'#eee9d6');strip(s,159,s+16,160,'#eee9d6');}
      }else if(s%32!==approach.start%32)strip(s,157,s+11,159,'#eee9d6');
    }
  }
  if(highway?.tunnel){
    for(const py of [65,200])poly([[-800,py],[1700,py],[1700,py,55],[-800,py,55]],'#67757a');
    poly([[-800,65,55],[1700,65,55],[1700,200,55],[-800,200,55]],'#414e55');
    for(let px=Math.floor(x/40)*40;px<x+650;px+=40)poly([[px,153,54],[px+7,153,54],[px+7,164,54],[px,164,54]],'#fff4bf');
    strip(-800,126,1600,128,'#eee8d7');
  }
  if(zone){
    if(zone.kind==='unmarked')strip(270,70,800,183,'#465960');
    if(zone.kind==='slow')strip(270,136,800,138,'#f3ebd7');
    if(zone.kind==='works')for(let px=290;px<570;px+=32){
      poly([[px,126],[px,130],[px,128,8]],'#ea8e4c');
    }
  }
  if(walkTime!==undefined){
    for(let py=72;py<181;py+=13)strip(453,py,475,py+7,'#f4efda');
  }
  if(merge){
    strip(-800,182,1600,254,'#465960');
    for(let i=-320;i<1400;i+=48)strip(i,182,i+22,184,'#eee8d5');
  }
  if(truckScene){
    strip(345,-600,437,800,'#465960');strip(319,133,322,183,'#fff5d8');
  }
  if(officer){
    strip(474,-800,586,1600,'#465960');
    strip(officer.line,133,officer.line+2,182,'#fff3cc');
  }
  if(junction){
    const near=junction.line+10,far=near+100;
    strip(near,-600,far,850,'#465960');
    for(let y=-300;y<650;y+=48){
      if(y+23<70||y>183)strip(near+49,y,near+51,y+23,'#edc65f');
    }
    if(junction.signalCourse){
      if(junction.zebra){
        for(let py=74;py<174;py+=12)poly([[junction.line+5,py],[junction.line+21,py+7],[junction.line+21,py+12],[junction.line+5,py+5]],'#f3efd9');
      }else for(let py=73;py<182;py+=14)strip(junction.line+5,py,junction.line+18,py+7,'#f3efd9');
    }
    strip(junction.line,130,junction.line+2,182,'#fff3cc');
  }
  if(crossing){
    if(crossing.rail){
      if(type==='tramCross')strip(448,-65,509,340,'#627176');
      else for(let y=-65;y<340;y+=11)strip(450,y,507,y+5,'#8e7760');
      for(const px of [459,492])strip(px,-65,px+3,340,'#c3ced0');
    }else if(type==='caneCross'){
      strip(450,-600,520,850,'#465960');
    }else{
      for(let y=72;y<182;y+=13)strip(450,y,479,y+7,'#f5efd9');
    }
    if(type!=='caneCross')strip(crossing.limit,130,crossing.limit+2,182,'#fff3cc');
  }
  if(side&&!officer&&!works&&!pass)strip(189,133,191,180,'#f7e8a8');
  if(marked){
    strip(-200,70,900,183,'#465960');
    const color=marked.white?'#f5f0df':'#efd165';
    function divider(from,to,py,broken){
      if(!broken){strip(from,py,to,py+1.5,color);return;}
      for(let px=from;px<to;px+=25)strip(px,py,Math.min(px+14,to),py+1.5,color);
    }
    divider(-200,marked.end,129,marked.farBroken);
    divider(-200,marked.end,133,marked.nearBroken);
    divider(marked.end,900,131,true);
    if(marked.exit){
      for(const px of [210,450])poly([[px,178],[px+54,178],[px+158,274],[px+104,274]],'#465960');
    }else if(!marked.white){strip(320,-150,415,78,'#465960');}

    for(let px=100;px<600;px+=24){
      const offset=Math.max(0,Math.min(50,(px-marked.change)*.65));
      const py=marked.reverse?103+offset:153-offset;
      if(marked.exit&&px>450||!marked.white&&px>378)break;
      poly([[px+6,py],[px-3,py-5],[px-6,py-5],[px,py],[px-6,py+5],[px-3,py+5]],'#89dfcd');
    }
    if(marked.exit)for(let u=0;u<104;u+=20){
      const px=476+u,py=157+u*.83;poly([[px+5,py+5],[px-6,py+1],[px-3,py],[px,py+1],[px,py-3],[px+2,py-5]],'#89dfcd');
    }
    if(!marked.white)for(let py=93;py>35;py-=18)poly([[378,py-5],[373,py+3],[376,py+3],[378,py],[380,py+3],[383,py+3]],'#89dfcd');
  }
  if(pass){
    strip(-100,70,1600,183,'#465960');
    for(let px=0;px<1600;px+=32)strip(px,129,px+18,131,pass.freeway?'#f6f0df':'#efc55e');
    const targetY=pass.route==='left'?104:153;
    for(let px=Math.ceil(distance/24)*24;px<distance+220;px+=24){
      if(!pass.allowed&&px>pass.rear-15)break;
      const py=y+(targetY-y)*Math.min(1,Math.max(0,(px-distance)/80));
      poly([[px+6,py],[px-3,py-5],[px-6,py-5],[px,py],[px-6,py+5],[px-3,py+5]],'#85dacd');
    }
  }
  if(curbRun){
    for(let px=100;px<curbRun.center;px+=22){
      const py=153+18*Math.min(1,Math.max(0,1-(curbRun.center-px)/95));
      poly([[px+5,py],[px-2,py-4],[px-5,py-4],[px,py],[px-5,py+4],[px-2,py+4]],'#8be4d4');
    }
    for(const [i,color] of ['#d94d40','#edbd45','#ebe6d4'].entries()){
      const start=170+i*150;
      strip(start,179,start+100,184,color);
      strip(start,161,start+100,163,'#e9e5d2');
      strip(start,162,start+2,179,'#e9e5d2');strip(start+98,162,start+100,179,'#e9e5d2');
    }
  }
  if(works){
    strip(-100,72,800,184,'#465960');
    for(let px=0;px<750;px+=34)strip(px,135,px+16,137,'#f3edd8');
    for(let px=130;px<=550;px+=24){
      const py=159-Math.min(1,Math.max(0,(px-150)/90))*46;
      poly([[px+6,py],[px-3,py-5],[px-6,py-5],[px,py],[px-6,py+5],[px-3,py+5]],'#89e0d6');
    }
  }else if(fork&&!curbRun&&!pass&&!marked){
    strip(40,83,600,185,'#465960');
    for(let i=50;i<550;i+=24)strip(i,135,i+12,137,'#f4ebd4');
    strip(fork.gate,85,fork.gate+2,183,'#e6c472');
  }
  if(type==='curb')strip(182,180,392,184,'#dc4235');
  if(lights)poly([[x+20,148],[x+116,130],[x+116,177],[x+20,159]],'rgba(255,238,160,.35)');
  if(wetTime!==undefined){
    const pool=[];
    for(let i=0;i<32;i++){
      const t=i*Math.PI/16;pool.push([325+75*Math.cos(t),153+22*Math.sin(t),.1]);
    }
    poly(pool,'#78aebc');
    for(let i=0;i<4;i++)strip(277+i*25,146+i%2*14,291+i*25,147+i%2*14,'#bdd8d5');
  }
  if(nightRun){
    if(nightRun.city){
      for(let py=72;py<182;py+=13)strip(320,py,351,py+7,'#d4d9c9');
    }else if(nightRun.broken){
      strip(343,70,391,183,'#172423');
    }
    if(nightRun.beam){
      const reach=nightRun.beam===2?280:nightRun.slope&&distance>130?190:110;
      const end=nightRun.broken?Math.min(x+reach,343):x+reach;
      if(end>x+19)poly([[x+19,146],[end,133],[end,178],[x+19,159]],'rgba(255,233,167,.35)');
    }
  }else if(night){
    const reach=highway.high?310:105;
    poly([[x+18,146],[x+reach,129],[x+reach,177],[x+18,160]],highway.high?'#b9b899':'#838b82');
  }
  // Anchor each chevron to the lane, including its heading through the bend.
  if(!finished&&!fork&&!track){
    for(let marker=80;marker<(highway?distance+340:side?675:540);marker+=26){
      if(merge&&marker>distance+Math.max(0,merge.gap*4))continue;
      if(truckScene&&truckScene.hold&&marker>310)continue;
      if(marker<distance+22 || officer&&!officer.observed&&marker>=officer.line-6)continue;
      if(wetTime!==undefined&&marker>=245&&marker<=405)continue;
      if(highway && marker>distance+(night?(highway.high?310:105):highway.gap*4+10))continue;
      if(approach?.hold&&marker>=approach.line-35)continue;
      if(junction&&junction.hold&&marker>=junction.line-8)continue;
      if(crossing && (crossing.active && marker>=crossing.limit-8 || marker>=420 && marker<=510))continue;
      const f=approach?Math.min(1,Math.max(0,(marker-approach.start-65)/130)):0;
      const shift=approach?(approach.left?22-33*f:-11+33*f):0;
      const [px,py,heading]=approach?approachPose(marker,side,shift):turnPose(marker,side);
      const c=Math.cos(heading),s=Math.sin(heading);
      const points=[[8,0],[-3,8],[-7,8],[1,0],[-7,-8],[-3,-8]];
      poly(points.map(([f,r])=>[px+c*f-s*r,py+s*f+c*r,.3]),highway&&!night&&highway.gap<highway.target?'rgba(255,200,99,.85)':'rgba(104,249,223,.88)');
    }
  }
  // Shopfronts along both streets. Paint distant facades first.
  const shops=[];
  function shop(px,py,dx,dy,n){
    const depth=(px+dx/2-cx)*cos+(py+dy/2-cy)*sin;
    if(depth>0)shops.push({px,py,dx,dy,n,depth});
  }
  for(let i=0;i<12&&!highway&&type!=='descent';i++){const p=i*100-190;
    if(junction && p+64>junction.line && p<junction.line+120)continue;
    if(p+64<(crossing?450:460)||p>600){shop(p,8,64,44,i);shop(p,206,64,50,i+1);}
    if(p>260){shop(400,p,52,65,i);shop(612,p,56,65,i+1);}
  }
  shops.sort((a,b)=>b.depth-a.depth);
  for(const {px,py,dx,dy,n} of shops){
    const top=32+(n%3)*10,fx=cx<px?px:px+dx,fy=cy<py?py:py+dy;
    const walls=['#e6c5a1','#e6dac0','#c7d6ca'],awnings=['#a34f37','#33756e','#ad8045'];
    poly([[fx,py],[fx,py+dy],[fx,py+dy,top],[fx,py,top]],'#abae98');
    poly([[px,fy],[px+dx,fy],[px+dx,fy,top],[px,fy,top]],walls[n%3]);
    for(let j=5;j<dx-9;j+=16)poly([[px+j,fy,5],[px+j+10,fy,5],[px+j+10,fy,17],[px+j,fy,17]],'#557879');
    poly([[px,fy,18],[px+dx,fy,18],[px+dx,fy,22],[px,fy,22]],awnings[n%3]);
    poly([[px,py,top],[px+dx,py,top],[px+dx,py+dy,top],[px,py+dy,top]],'#d9d0b6');
  }
  // Roadside reference for the thirty-metre signalling point.
  const signDepth=(190-cx)*cos+(194-cy)*sin;
  if(side&&!officer&&!works&&!pass&&signDepth>10){
    const scale=lens/signDepth;
    const sx=w/2+scale*((194-cy)*cos-(190-cx)*sin);
    const sy=horizon+scale*(height-22);
    ctx.fillStyle='#596a62';ctx.fillRect(sx-scale,sy,2*scale,22*scale);
    ctx.fillStyle='#2d675b';ctx.fillRect(sx-12*scale,sy-9*scale,24*scale,11*scale);
    ctx.save();ctx.fillStyle='#fff5da';ctx.font='bold '+(6*scale)+'px sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('30 m',sx,sy-3*scale);ctx.restore();
  }
  function sign(px,label){
    billboard(px,188,()=>{
      ctx.fillStyle='#495e58';ctx.fillRect(-1,-27,2,27);
      ctx.fillStyle='#215d53';ctx.fillRect(-12,-30,24,10);
      ctx.fillStyle='#fff8dd';ctx.textAlign='center';ctx.font='bold 6px sans-serif';ctx.fillText(label,0,-23);
    });
  }
  if(nightRun){
    if(nightRun.city){
      for(let px=570;px>=80;px-=95)billboard(px,190,()=>{
        ctx.fillStyle='#7b8580';ctx.fillRect(-1,-36,2,36);ctx.fillStyle='#ffe3a7';ctx.fillRect(-5,-36,6,2);
      });
      billboard(345,188,()=>{
        ctx.fillStyle='#687775';ctx.fillRect(-1,-30,2,30);ctx.fillStyle='#1c2b30';ctx.fillRect(-4,-32,8,15);
        ctx.fillStyle=nightRun.red?'#f95d46':'#7cde94';ctx.beginPath();ctx.arc(0,nightRun.red?-29:-21,2.4,0,Math.PI*2);ctx.fill();
      });
      billboard(335,nightRun.personY,()=>{ctx.scale(.58,.58);drawWalker(ctx,nightRun.clock,0,0,1,false);});
    }
    if(nightRun.front)billboard(x+165,153,()=>{
      ctx.fillStyle='#596e78';ctx.fillRect(-10,-12,20,10);ctx.fillStyle='#334c54';ctx.fillRect(-7,-16,14,7);
      ctx.fillStyle='#ed694e';ctx.fillRect(-9,-7,4,2);ctx.fillRect(5,-7,4,2);
    });
  }else if(truckScene){
    const s=truckScene.motion,angle=Math.min(1,s/70)*Math.PI/2;
    const start=truckScene.opposite?439:343,r=45;
    const px=start+(truckScene.opposite?-1:1)*r*Math.sin(angle),py=(truckScene.opposite?100:145)+r*(1-Math.cos(angle))+Math.max(0,s-70);
    const a=truckScene.opposite?Math.PI-angle:angle,c=Math.cos(a),d=Math.sin(a);
    const truck=(points,color)=>poly(points.map(([f,v,z])=>[px+f*c-v*d,py+f*d+v*c,z]),color);
    truck([[-20,-11,3],[22,-11,3],[22,11,3],[-20,11,3]],'#35464a');
    truck([[8,-10,18],[22,-10,17],[22,10,17],[8,10,18]],'#e0a44f');
    truck([[-21,-12,5],[8,-12,5],[8,-12,27],[-21,-12,27]],'#798e8b');
    truck([[-21,-12,5],[-21,12,5],[-21,12,27],[-21,-12,27]],'#829b98');
    truck([[-21,-12,27],[8,-12,27],[8,12,27],[-21,12,27]],'#bfcbc5');
    if(truckScene.blink)truck([[-21,7,6],[-21,11,6],[-21,11,9],[-21,7,9]],'#ffd04e');
    if(truckScene.signal)billboard(438,183,()=>{
      ctx.fillStyle='#455853';ctx.fillRect(-1,-37,2,37);ctx.fillStyle='#2b3c3f';ctx.fillRect(-5,-41,10,21);
      for(const [i,color] of ['#ff5c48','#efc45b','#86df9a'].entries()){
        ctx.fillStyle=truckScene.signal===['red','yellow','green'][i]?color:'#47504c';ctx.beginPath();ctx.arc(0,-37+i*6,2.4,0,Math.PI*2);ctx.fill();
      }
    });
  }else if(marked){
    sign(marked.end,marked.white?'虛線起點':'可跨越段');
    if(marked.exit){sign(209,'本處出口');sign(480,'下一出口');}
    if(marked.white)billboard(255+marked.time*24,103,()=>{
      ctx.fillStyle='#294746';ctx.fillRect(-9,-6,18,6);ctx.fillStyle='#65a09a';ctx.fillRect(-10,-14,20,12);
      ctx.fillStyle='#324e57';ctx.fillRect(-6,-12,12,5);ctx.fillStyle='#c9624c';ctx.fillRect(-8,-5,3,2);ctx.fillRect(5,-5,3,2);
    });
  }else if(pass){
    const rear=pass.rear,far=rear+35,py=pass.y;
    poly([[rear,py-10],[far,py-10],[far,py-10,10],[rear,py-10,10]],'#557c81');
    poly([[rear,py-10,10],[far,py-10,10],[far,py+10,10],[rear,py+10,10]],'#79acac');
    billboard(rear,py,()=>{
      ctx.fillStyle='#263738';ctx.fillRect(-10,-4,4,4);ctx.fillRect(6,-4,4,4);
      ctx.fillStyle='#547e80';ctx.fillRect(-10,-13,20,11);ctx.fillStyle='#c1d9d2';ctx.fillRect(-7,-12,14,5);
      ctx.fillStyle='#d7674e';ctx.fillRect(-9,-6,4,2);ctx.fillRect(5,-6,4,2);
    });
  }else if(curbRun){
    billboard(195,187,()=>{
      ctx.fillStyle='#485956';ctx.fillRect(-1,-23,2,23);ctx.beginPath();ctx.arc(0,-24,6,0,Math.PI*2);
      ctx.fillStyle='#385189';ctx.fill();ctx.strokeStyle='#d0503c';ctx.lineWidth=1.6;ctx.stroke();
      ctx.beginPath();ctx.moveTo(-4,-28);ctx.lineTo(4,-20);ctx.moveTo(4,-28);ctx.lineTo(-4,-20);ctx.stroke();
    });
    for(let i=2;i>=0;i--)sign(230+i*150,['甲站','乙站','丙站'][i]);
  }else if(track){
    for(const px of [140,200,260,320,380,440]){
      billboard(px,184,()=>{
        ctx.fillStyle='#efe4c4';ctx.fillRect(-1,-12,2,12);ctx.fillStyle='#be7535';ctx.fillRect(-1,-10,2,4);
      });
    }
    billboard(300,185,()=>{
      ctx.fillStyle='#526664';ctx.fillRect(-1,-30,2,30);ctx.fillStyle='#243735';ctx.fillRect(-6,-35,12,12);
      ctx.beginPath();ctx.arc(0,-29,4,0,2*Math.PI);ctx.fillStyle=track.alert?'#ff4f3c':'#589d6b';ctx.fill();
    });
    strip(300,133,303,181,'#eae7d6');
  }else if(works){
    for(let px=520;px>=300;px-=24){
      const py=px>388?137:137+(388-px)*.25;
      billboard(px,py,()=>{ctx.fillStyle='#cf713c';ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(0,-9);ctx.lineTo(3,0);ctx.fill();ctx.fillStyle='#f6e9bc';ctx.fillRect(-1.4,-4.5,2.8,1.7);});
    }
    billboard(390,159,()=>{
      ctx.fillStyle='#343d3a';ctx.fillRect(-12,-6,24,6);ctx.fillStyle='#dea447';ctx.fillRect(-14,-23,28,19);
      ctx.fillStyle='#303b38';ctx.fillRect(-13,-22,26,13);ctx.fillStyle='#ffd767';ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText('←',0,-11);
    });
    billboard(415,183,()=>{ctx.scale(.58,.58);drawWalker(ctx,works.time,0,0,-1,false);});
    sign(250,'限速 40');
  }else if(zone){
    if(zone.signed)billboard(270,188,()=>{
      ctx.fillStyle='#566464';ctx.fillRect(-1,-22,2,22);
      ctx.beginPath();ctx.arc(0,-23,8,0,2*Math.PI);ctx.fillStyle='#fff9e9';ctx.fill();ctx.strokeStyle='#b94736';ctx.lineWidth=1.6;ctx.stroke();
      ctx.fillStyle='#283b38';ctx.font='bold 8px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(zone.max),0,-23);
    });else sign(265,zone.kind==='unmarked'?'巷道':zone.kind==='slow'?'慢車道':'市區');
  }else if(walkTime!==undefined){
    billboard(464,188-Math.min(5,walkTime)*24,()=>{ctx.scale(.64,.64);drawWalker(ctx,walkTime,0,0,-1,false);});
  }else if(blind){
    // Side street behind an oncoming van, viewed from a stopped vehicle.
    strip(312,-160,360,275,'#465960');
    const py=100+blind.elapsed*35;
    billboard(340,py,()=>{
      ctx.fillStyle='#213836';ctx.fillRect(-6,-4,12,4);ctx.fillStyle='#d1734e';ctx.fillRect(-8,-8,15,5);
      ctx.fillStyle='#436978';ctx.fillRect(-3,-16,6,8);ctx.fillStyle='#ffd57b';ctx.fillRect(-3,-20,6,5);
    });
    const vx=300-blind.elapsed*28,vy=104;
    poly([[vx,vy+15],[vx+54,vy+15],[vx+54,vy+15,30],[vx,vy+15,30]],'#738f95');
    billboard(vx,vy,()=>{
      ctx.fillStyle='#24383a';ctx.fillRect(-13,-5,6,5);ctx.fillRect(7,-5,6,5);
      ctx.fillStyle='#a4bbc0';ctx.fillRect(-15,-30,30,26);ctx.fillStyle='#365965';ctx.fillRect(-12,-26,24,12);
      ctx.fillStyle='#ffe4a1';ctx.fillRect(-13,-9,6,3);ctx.fillRect(7,-9,6,3);
    });
    const depth=340-cx;
    occlusionEdge={x:w/2+lens*(120-cy)/depth,y:horizon+lens*(height-8)/depth,r:Math.max(13,lens*14/depth)};
  }else if(merge){
    const px=x+merge.gap*4+40,py=merge.y;
    billboard(px,py,()=>{
      ctx.fillStyle='#253638';ctx.fillRect(-10,-5,4,5);ctx.fillRect(6,-5,4,5);
      ctx.fillStyle='#527e88';ctx.fillRect(-10,-11,20,9);ctx.fillRect(-8,-16,16,8);
      ctx.fillStyle='#293f45';ctx.fillRect(-6,-15,12,5);
      ctx.fillStyle='#f4785f';ctx.fillRect(-9,-7,4,3);ctx.fillRect(5,-7,4,3);
      if(merge.flash){ctx.fillStyle='#ffe16f';ctx.fillRect(-10,-8,4,4);}
    });
  }else if(type==='descent'){
    sign(110,'長下坡');sign(295,'減速');sign(478,'坡底');
    for(let px=510;px>=80;px-=45){
      billboard(px,53,()=>{ctx.fillStyle='#755d42';ctx.fillRect(-1,-18,2,18);ctx.beginPath();ctx.moveTo(-9,-7);ctx.lineTo(0,-29);ctx.lineTo(9,-7);ctx.fillStyle='#477465';ctx.fill();});
    }
  }else if(officer){
    billboard(officer.line,186,()=>{
      ctx.fillStyle='#3a4f4f';ctx.fillRect(-1,-27,2,27);ctx.fillRect(-4,-32,8,10);
      ctx.fillStyle=officer.dark?'#53605c':officer.released?'#ec6059':'#5ce994';
      ctx.beginPath();ctx.arc(0,-27,2.8,0,Math.PI*2);ctx.fill();
    });
    billboard(512,126,()=>{
      if(officer.image.complete&&officer.image.naturalWidth)ctx.drawImage(officer.image,-7,-17,14,17);
    });
  }else if(highway){
    // Following distance is bumper-to-bumper. At night the other car is in the opposing lane.
    const px=night?x+512-(highway.time-3)*67:x+23+highway.gap*4;
    if(!night||highway.time>=3){
      if(night)poly([[px,94],[px-78,82],[px-78,115],[px,110]],'#8b9390');
      billboard(px,night?101:153,()=>{
        ctx.fillStyle='#202d34';ctx.fillRect(-10,-5,4,5);ctx.fillRect(6,-5,4,5);
        ctx.fillStyle=night?'#718992':'#588587';ctx.fillRect(-10,-11,20,9);
        ctx.fillStyle='#354f59';ctx.fillRect(-7,-16,14,6);
        ctx.fillStyle=night?'#fff5bc':highway.braking?'#ff3f32':'#bd5d4c';ctx.fillRect(-9,-8,4,2.5);ctx.fillRect(5,-8,4,2.5);
        if(rain){
          ctx.fillStyle='rgba(212,229,232,.38)';
          for(let i=0;i<10;i++){
            const pulse=(highway.time*1.6+i*.23)%1,side=i%2?1:-1;
            ctx.beginPath();ctx.ellipse(side*(9+13*pulse),-pulse*6,4+6*pulse,2+3*pulse,0,0,2*Math.PI);ctx.fill();
          }
        }
      });
    }
    if(!night){
      const rear=x+23+highway.gap*4;
      strip(rear-highway.target*4,134,rear-highway.target*4+2,176,'#f6cc69');
    }
  }else if(wetTime!==undefined){
    billboard(320+18*Math.sin(wetTime*.3),195,()=>{
      ctx.scale(.55,.55);drawWalker(ctx,wetTime,0,0,-1,false);
    });
  }else if(junction?.signalCourse){
    if(junction.lead!==null)billboard(junction.lead,153,()=>{
      ctx.fillStyle='#345560';ctx.fillRect(-11,-12,22,12);ctx.fillStyle='#8ca9ac';ctx.fillRect(-8,-17,16,7);
      ctx.fillStyle='#ef6452';ctx.fillRect(-10,-6,4,3);ctx.fillRect(6,-6,4,3);
    });
    if(junction.person!=null)billboard(junction.line+12,junction.person,()=>{ctx.scale(.6,.6);drawWalker(ctx,junction.person/10,0,0,-1,false);});
    if(junction.color!=='無號誌')billboard(junction.line+6,188,()=>{
      ctx.fillStyle='#52645e';ctx.fillRect(-1,-28,2,28);ctx.fillStyle='#263b38';ctx.fillRect(-4,-43,8,19);
      ['紅','黃','綠'].forEach((color,i)=>{ctx.fillStyle=junction.color===color?['#fc6855','#ffd54e','#60e790'][i]:'#455351';ctx.beginPath();ctx.arc(0,-39+6*i,2.4,0,Math.PI*2);ctx.fill();});
    });
  }else if(junction){
    const {line,time,elapsed,right,dark,red,rescue,green,bike}=junction;
    if(junction.turning&&elapsed!==null&&elapsed<6.5){
      const t=Math.min(1,Math.max(0,(elapsed-2.2)/2.5));
      const px=line+62+Math.max(0,2.2-elapsed)*46-26*Math.sin(t*Math.PI/2);
      const py=100+105*(1-Math.cos(t*Math.PI/2))+Math.max(0,elapsed-4.7)*43;
      billboard(px,py,()=>{
        ctx.fillStyle='#233638';ctx.fillRect(-9,-5,4,5);ctx.fillRect(5,-5,4,5);
        ctx.fillStyle='#b67754';ctx.fillRect(-10,-12,20,10);ctx.fillRect(-8,-17,16,6);
        ctx.fillStyle='#375965';ctx.fillRect(-6,-15,12,5);ctx.fillStyle='#fff1c8';ctx.fillRect(-9,-7,4,3);ctx.fillRect(5,-7,4,3);
        if(Math.floor(time*3)%2===0){ctx.fillStyle='#ffb32f';ctx.fillRect(7,-8,4,4);}
      });
    }else if(!junction.turning&&elapsed!==null && elapsed<9){
      // At release (5.4 seconds) the rear bumper has cleared the road.
      const px=line+(right?85:35),front=right?-1:1;
      const py=right?48+(5.4-elapsed)*56:205+(elapsed-5.4)*56;
      const wall=(points,color)=>poly(points.map(([r,z])=>[px-10,py+front*r,z]),color);
      if(bike){
        wall([[-10,2],[9,2],[7,7],[-6,7]],'#c47431');
        for(const r of [-8,8])wall([[r-2,0],[r+2,0],[r+2,4],[r-2,4]],'#202e30');
        wall([[-5,6],[2,6],[4,13],[-1,14]],'#326570');wall([[-2,13],[4,13],[4,18],[-2,18]],'#f7d77b');
      }else{
      wall([[-22,2],[22,2],[22,12],[15,17],[-22,17]],rescue?'#fff3ce':'#c38551');
      wall([[10,9],[20,9],[18,13],[12,15]],'#3f6673');
      for(const r of [-14,13])wall([[r-3,0],[r+3,0],[r+3,4],[r-3,4]],'#263837');
      }
      if(rescue){
        wall([[-12,9],[-2,9],[-2,12],[-12,12]],'#b43f38');
        wall([[-9,6],[-6,6],[-6,15],[-9,15]],'#b43f38');
        wall([[-4,17],[4,17],[4,20],[-4,20]],Math.floor(time*4)%2?'#448bcd':'#ef584b');
      }
    }
    if(!right&&!junction.turning)billboard(line+2,186,()=>{
      ctx.fillStyle='#50645e';ctx.fillRect(-1,-29,2,29);
      ctx.fillStyle='#283c3a';ctx.fillRect(-4,-31,8,12);
      ctx.fillStyle=dark?'#4c5753':(rescue||green)?'#64ed94':Math.floor(time*2)%2?'#544b40':red?'#ff5e48':'#ffd454';
      ctx.beginPath();ctx.arc(0,-25,2.8,0,2*Math.PI);ctx.fill();
      if(dark){
        ctx.fillStyle='#c74636';ctx.beginPath();ctx.moveTo(-7,-18);ctx.lineTo(7,-18);ctx.lineTo(0,-6);ctx.closePath();ctx.fill();
        ctx.fillStyle='#fff8df';ctx.beginPath();ctx.moveTo(-4,-16);ctx.lineTo(4,-16);ctx.lineTo(0,-9);ctx.closePath();ctx.fill();
      }
    });
  }else if(crossing){
    const {elapsed,active,rail,duration}=crossing;
    if(!rail){
      if(type==='greenCross')billboard(445,186,()=>{
        ctx.fillStyle='#465150';ctx.fillRect(-1,-31,2,31);ctx.fillRect(-4,-37,8,15);
        for(const [z,color] of [[-33,elapsed<3?'#ff514d':'#663c3c'],[-26,elapsed>=3?'#72f99a':'#31564b']]){
          ctx.fillStyle=color;ctx.beginPath();ctx.arc(0,z,2.8,0,Math.PI*2);ctx.fill();
        }
      });
      billboard(464,56+Math.min(1,elapsed/duration)*145,()=>{
        ctx.scale(.54,.54);drawWalker(ctx,Math.min(elapsed,duration),0,0,1,false);
        if(type==='caneCross'){
          ctx.strokeStyle='#fff9e6';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(4,-15);ctx.lineTo(15,0);ctx.stroke();
        }
      });
    }else{
      if(type==='railQueue'){
        const px=487+Math.min(160,Math.max(0,elapsed-5)*50);
        billboard(px-23,153,()=>{
          ctx.fillStyle='#487b83';ctx.fillRect(-10,-13,20,11);ctx.fillStyle='#b6d8dc';ctx.fillRect(-7,-15,14,6);
          ctx.fillStyle='#d84b37';ctx.fillRect(-9,-7,4,2);ctx.fillRect(5,-7,4,2);
        });
      }else if(type!=='openRail'&&elapsed>1&&elapsed<6){
        const y=-150+(elapsed-1)*83;
        poly([[461,y],[461,y+112],[461,y+112,23],[461,y,23]],'#277f77');
        for(let j=5;j<105;j+=18)poly([[461,y+j,10],[461,y+j+13,10],[461,y+j+13,19],[461,y+j,19]],'#c5e0da');
      }
      if(type==='openRail'){
        billboard(348,188,()=>{
          ctx.fillStyle='#475950';ctx.fillRect(-1,-28,2,28);ctx.save();ctx.translate(0,-25);
          ctx.strokeStyle='#fff1c5';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-6,-6);ctx.lineTo(6,6);ctx.moveTo(-6,6);ctx.lineTo(6,-6);ctx.stroke();ctx.restore();
        });
      }else if(type==='tramCross')billboard(439,188,()=>{
        ctx.fillStyle='#455456';ctx.fillRect(-1,-32,2,32);ctx.fillStyle='#233236';ctx.fillRect(-8,-31,16,8);
        for(const i of [0,1]){ctx.fillStyle=!crossing.dark&&active&&Math.floor(elapsed*3)%2===i?'#ff5045':'#633f3b';ctx.beginPath();ctx.arc(-4+8*i,-27,3,0,Math.PI*2);ctx.fill();}
      });
      else billboard(439,188,()=>{
        ctx.fillStyle='#404e4a';ctx.fillRect(-1,-32,2,32);
        ctx.fillStyle='#fff3ce';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText('×',0,-30);
        ctx.fillStyle='#303e40';ctx.fillRect(-7,-28,14,6);
        for(let i=0;i<2;i++){
          ctx.fillStyle=type==='rail'&&active&&Math.floor(elapsed*3)%2===i?'#ff5948':'#874b48';
          ctx.beginPath();ctx.arc(i*7-3.5,-25,2.3,0,Math.PI*2);ctx.fill();
        }
        const lowered=type==='rail'&&active?Math.min(1,elapsed/1.4,Math.max(0,duration-elapsed)):0;
        ctx.translate(0,-4);ctx.rotate(-lowered*Math.PI/2);
        ctx.fillStyle='#fff1cb';ctx.fillRect(-1,-54,2,54);ctx.fillStyle='#c74738';
        for(let i=4;i<54;i+=9)ctx.fillRect(-1,-i,2,4);
      });
      if(type==='railFlag')billboard(425,194,()=>{
        ctx.scale(.65,.65);drawWalker(ctx,0,0,0,-1,false);
        ctx.translate(-4,-17);ctx.rotate(active?-.3:2);
        ctx.fillStyle='#554433';ctx.fillRect(-1,-21,2,22);
        ctx.fillStyle=active?'#d73c35':'#478160';ctx.fillRect(0,-21,12,8);
      });
    }
  }else if(type==='tunnel'){
    poly([[250,70],[485,70],[485,70,48],[250,70,48]],'#536368');
    poly([[250,183],[485,183],[485,183,48],[250,183,48]],'#536368');
    poly([[250,70,48],[485,70,48],[485,183,48],[250,183,48]],'#354349');
    for(let px=470;px>=250;px-=32)poly([[px,90,47],[px+5,90,47],[px+5,105,47],[px,105,47]],'#ffe8a3');
    billboard(224,187,()=>{
      ctx.fillStyle='#506261';ctx.fillRect(-1,-22,2,22);
      ctx.beginPath();ctx.arc(0,-22,8,0,2*Math.PI);ctx.fillStyle='#fffaeb';ctx.fill();ctx.strokeStyle='#c54838';ctx.lineWidth=1.5;ctx.stroke();
      ctx.fillStyle='#263437';ctx.font='bold 8px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('30',0,-22);
    });
  }else if(!side&&!fork){
    const school=type==='school';
    billboard(school?375:465,196,()=>{
      ctx.scale(.55,.55);drawWalker(ctx,0,0,0,-1,false);
    });
    if(school)sign(250,'學校');
    else{
      if(type==='busStop')sign(352,'公車站');
      if(type==='hydrant')billboard(352,187,()=>{
        ctx.fillStyle='#c24b38';ctx.fillRect(-3,-8,6,8);ctx.fillRect(-5,-6,10,3);
        ctx.beginPath();ctx.arc(0,-8,3,Math.PI,2*Math.PI);ctx.fill();
      });
      sign(245,'接送區');
    }
  }
  }
  if(approach?.walk||approach?.conflict){
    billboard(approach.line+5,195,()=>{ctx.fillStyle='#354748';ctx.fillRect(-1,-29,2,29);ctx.fillRect(-4,-34,8,10);ctx.fillStyle='#77e5a0';ctx.beginPath();ctx.arc(0,-29,2.7,0,2*Math.PI);ctx.fill();});
    if(approach.walk)billboard(approach.line+8,175-Math.min(4.5,approach.elapsed)*24,()=>{ctx.scale(.65,.65);drawWalker(ctx,approach.elapsed,0,0,-1,false);});
    else billboard(approach.line+115-approach.elapsed*44,105,()=>corridorVehicle(ctx,'car',0));
  }
  if(approach)billboard(approach.other,approach.otherY,()=>{
    if(approach.left)corridorVehicle(ctx,'car',0);
    else{ctx.fillStyle='#303d40';ctx.fillRect(-2,-8,4,8);ctx.fillStyle='#5b8581';ctx.fillRect(-4,-16,8,9);
      ctx.beginPath();ctx.arc(0,-19,4,0,Math.PI*2);ctx.fillStyle='#efbf77';ctx.fill();}
  });
  if(grip?.patrol){
    billboard(grip.lead,171,()=>{if(!grip.bike)corridorVehicle(ctx,'car',0);
      else{ctx.fillStyle='#31494b';ctx.fillRect(-2,-9,4,9);ctx.fillStyle='#37877d';ctx.fillRect(-4,-16,8,8);ctx.beginPath();ctx.arc(0,-18,4,0,Math.PI*2);ctx.fillStyle='#f4bc75';ctx.fill();}});
    billboard(grip.other,grip.otherY,()=>corridorVehicle(ctx,'car',0));
  }
  if(order?.show)billboard(...order.actor,()=>corridorVehicle(ctx,'car',0));
  if(order?.arrow)billboard(413,185,()=>{ctx.fillStyle='#263b39';ctx.fillRect(-7,-30,14,12);ctx.fillStyle=order.green?'#99f78e':'#ff5f52';ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.fillText(order.green?'←':'●',0,-20);});
  if(grip?.gate)gateActors(grip,billboard,ctx);
  if(grip?.neighborhood)neighborhoodActors(grip,billboard,ctx);
  if(grip?.horn&&grip.horn!=='bend'){
    billboard(grip.other,grip.horn==='abort'?98:grip.horn==='yield'?134:153,()=>corridorVehicle(ctx,'car',0));
    if(grip.horn==='abort')billboard(x+90,153,()=>corridorVehicle(ctx,'car',0));
  }
  if(grip?.tour){
    billboard(152,190,()=>{
      ctx.fillStyle='#526661';ctx.fillRect(-1,-22,2,22);
      if(grip.image.complete&&grip.image.naturalWidth){
        const h=20*grip.image.naturalHeight/grip.image.naturalWidth;
        if(grip.kind==='left')ctx.scale(-1,1);ctx.drawImage(grip.image,-10,-21-h,20,h);
      }
    });
    if(grip.kind==='signal')billboard(240,191,()=>{
      ctx.fillStyle='#364442';ctx.fillRect(-1,-25,2,25);ctx.fillRect(-4,-30,8,11);
      ctx.fillStyle=grip.green?'#63e59b':'#f26453';ctx.beginPath();ctx.arc(0,-25,2.7,0,2*Math.PI);ctx.fill();
    });
  }
  if(grip?.braking==='abs')billboard(234,153,()=>{
    ctx.fillStyle='#e69557';ctx.fillRect(-10,-12,20,12);ctx.fillStyle='#fff0ce';ctx.fillRect(-10,-9,20,3);
  });
  if(grip?.braking==='follow'||grip?.braking==='snow')billboard(grip.other,153,()=>{
    ctx.fillStyle='#4a6a79';ctx.fillRect(-10,-12,20,12);ctx.fillStyle='#abbec1';ctx.fillRect(-7,-16,14,6);
    ctx.fillStyle=grip.brakeLight?'#ff5146':'#92453b';ctx.fillRect(-9,-5,4,3);ctx.fillRect(5,-5,4,3);
  });
  if(grip?.corridor){
    if(grip.left)billboard(x+82,185,()=>corridorVehicle(ctx,'car',0));
    billboard(grip.other,grip.left?144:150,()=>corridorVehicle(ctx,grip.mode,grip.clock));
  }
  if(grip?.eco||grip?.ramp||grip?.narrow)billboard(grip.other,grip.eco?153:grip.narrow?137:grip.enter?152:interchangeOffset(grip.other),()=>{
    ctx.fillStyle='#426783';ctx.fillRect(-10,-12,20,12);ctx.fillStyle='#8eb1bd';ctx.fillRect(-7,-15,14,6);
    ctx.fillStyle=grip.eco&&!grip.slow?'#a65446':'#ff745c';ctx.fillRect(-9,-5,4,2);ctx.fillRect(5,-5,4,2);
  });
  if(grip?.shoulderCourse){
    if(grip.divert){
      for(let sx=426;sx>=304;sx-=24)billboard(sx,154,()=>{
        ctx.fillStyle='#e7894e';ctx.fillRect(-16,-11,32,7);ctx.fillStyle='#fff0d4';ctx.fillRect(-13,-10,7,3);ctx.fillRect(6,-10,7,3);
        ctx.fillStyle='#455854';ctx.fillRect(-13,-4,2,4);ctx.fillRect(11,-4,2,4);
      });
    }else{
      billboard(grip.lead,153,()=>{
        ctx.fillStyle='#375b68';ctx.fillRect(-11,-10,22,10);ctx.fillStyle='#7a9ca4';ctx.fillRect(-8,-15,16,6);
        ctx.fillStyle='#f36a52';ctx.fillRect(-10,-6,4,3);ctx.fillRect(6,-6,4,3);
      });
    }
    const signs=grip.breakdown?[]:grip.divert?[[570,'禁行路肩'],[440,'返回主線'],[180,'暫行路肩']]:[[175,'禁行路肩']];
    for(const [sx,label] of signs)billboard(sx,213,()=>{
      ctx.fillStyle='#415852';ctx.fillRect(-1,-25,2,25);ctx.fillStyle='#1b504a';ctx.fillRect(-16,-32,32,12);
      ctx.fillStyle='#fff8df';ctx.font='bold 7px sans-serif';ctx.textAlign='center';ctx.fillText(label,0,-23);
    });
  }
  if(grip?.visibility){
    if(grip.lamps)poly([[x+18,y-5],[x+110,y-17],[x+110,y+19],[x+18,y+5]],'rgba(255,235,176,.24)');
    if(grip.glare){
      const other=660-x*.82;
      billboard(other,98,()=>{
        ctx.fillStyle='#344652';ctx.fillRect(-11,-11,22,11);ctx.fillRect(-7,-15,14,6);
        for(const dx of [-8,8]){
          const glow=ctx.createRadialGradient(dx,-6,1,dx,-6,26);glow.addColorStop(0,'#fff8ca');glow.addColorStop(1,'rgba(255,244,194,0)');
          ctx.fillStyle=glow;ctx.fillRect(dx-26,-32,52,52);
        }
      });
    }else{
      const strength=Math.max(.12,Math.min(.85,(distance-130)/210));
      const fog=ctx.createLinearGradient(0,horizon*.45,0,h*.85);fog.addColorStop(0,'rgba(217,228,226,0)');
      fog.addColorStop(.4,'rgba(217,228,226,'+strength+')');fog.addColorStop(1,'rgba(217,228,226,.08)');
      ctx.fillStyle=fog;ctx.fillRect(0,0,w,h);
    }
  }
  // Body surfaces use the vehicle's local forward and right axes.
  function body(points,color){poly(points.map(([f,r,z])=>[x+f*cos-r*sin,y+f*sin+r*cos,z]),color);}
  if(bicycle&&cockpit){
    ctx.strokeStyle='#35474a';ctx.lineWidth=Math.max(4,h*.013);ctx.beginPath();ctx.moveTo(w*.18,h*.90);ctx.lineTo(w*.42,h*.93);ctx.lineTo(w*.58,h*.93);ctx.lineTo(w*.82,h*.90);ctx.stroke();
  }else if(bicycle){
    billboard(x,y,()=>{ctx.strokeStyle='#384849';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,-5,2,6,0,0,2*Math.PI);ctx.stroke();ctx.fillStyle='#3d7977';ctx.fillRect(-5,-19,10,11);ctx.beginPath();ctx.arc(0,-23,4.5,0,2*Math.PI);ctx.fillStyle='#e7bb83';ctx.fill();});
  }else if(cockpit){
    ctx.beginPath();ctx.moveTo(0,h*.93);ctx.quadraticCurveTo(w*.5,h*.71,w,h*.93);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fillStyle='#e6a745';ctx.fill();
    ctx.fillStyle='#253d40';ctx.fillRect(0,h*.92,w,h*.08);
    ctx.beginPath();ctx.arc(w*.34,h*1.09,h*.20,Math.PI,2*Math.PI);ctx.strokeStyle='#26383c';ctx.lineWidth=h*.032;ctx.stroke();
    if(lit){
      ctx.save();ctx.translate(w*.53,h*.96);ctx.scale(side,1);
      const size=Math.max(7,h*.027);
      ctx.beginPath();for(const [i,[u,v]] of [[-1,-.32],[0,-.32],[0,-.8],[1,0],[0,.8],[0,.32],[-1,.32]].entries()){
        if(i)ctx.lineTo(u*size,v*size);else ctx.moveTo(u*size,v*size);
      }ctx.closePath();ctx.fillStyle='#90f19b';ctx.fill();ctx.restore();
    }
  }else if(highway?.truck||grip?.truck||approach?.truck){
    body([[-29,-12,3],[17,-12,3],[17,12,3],[-29,12,3]],'#35484e');
    body([[8,-11,16],[17,-11,15],[17,11,15],[8,11,16]],'#e1a44b');
    body([[-28,-12,25],[8,-12,25],[8,12,25],[-28,12,25]],'#ccdad5');
    body([[-28,-12,4],[-28,12,4],[-28,12,25],[-28,-12,25]],'#90aaa4');
    body([[-28,-.4,5],[-28,.4,5],[-28,.4,24],[-28,-.4,24]],'#4c6862');
    for(const s of [-1,1])body([[-29,s*11,5],[-29,s*7,5],[-29,s*7,7],[-29,s*11,7]],'#bb4f46');
  }else{
    body([[-22,-10,4],[17,-10,4],[17,10,4],[-22,10,4]],'#424e50');
    body([[-21,-10,10],[17,-10,10],[17,10,10],[-21,10,10]],'#efb74c');
    body([[-15,-8,10],[-9,-7,18],[-9,7,18],[-15,8,10]],'#476972');
    body([[-9,-7,18],[5,-7,18],[5,7,18],[-9,7,18]],'#ffcf70');
    body([[-21,-10,3],[-21,10,3],[-21,10,10],[-21,-10,10]],'#d9983f');
    for(const s of [-1,1])body([[-21,s*9,6],[-21,s*5,6],[-21,s*5,9],[-21,s*9,9]],(s===side&&lit||grip?.hazards&&Math.floor(grip.clock*3)%2)?'#ffe260':'#b84a3f');
    body([[-21,-3,4],[-21,3,4],[-21,3,6],[-21,-3,6]],'#fff3d1');
  }
  if(grip?.corridor&&grip.mirror){
    const mw=Math.min(124,w*.34),mh=mw*.39;
    ctx.save();ctx.translate((w-mw)/2,h*.05);ctx.fillStyle='#243d40';ctx.fillRect(-3,-3,mw+6,mh+6);
    ctx.beginPath();ctx.rect(0,0,mw,mh);ctx.clip();ctx.fillStyle='#bdd3d5';ctx.fillRect(0,0,mw,mh);
    ctx.fillStyle='#5b6b70';ctx.fillRect(0,mh*.48,mw,mh);
    if(grip.other<x){
      const scale=Math.min(mh/23,48/Math.max(22,x-grip.other));
      ctx.translate(mw/2+(y-(grip.left?144:150))*scale,mh*.52+scale*16);ctx.scale(scale,scale);corridorVehicle(ctx,grip.mode,grip.clock);
    }
    ctx.restore();
  }
  return occlusionEdge;
}
