// Diagram coordinates follow the vehicle, with zero always at its rear bumper.
function warningScene(canvas,m,input){
 const city=m.ids.includes(931),crash=m.ids.includes(955),freeway=m.ids.includes(888),tunnel=m.ids.includes(899);
 const ctx=canvas.getContext('2d');let origin,scale,width;
 function draw(){
   const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
   const ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
   ctx.setTransform(ratio,0,0,ratio,0,0);width=w;
   const roadY=h*.32,roadH=h*.44,carY=roadY+roadH*.68,carW=Math.min(44,w*.102);
   origin=w*.79;scale=Math.min((origin-w*.065)/m.scale,(w-origin-10)/15);
   const rect=(x,y,sw,sh,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,sw,sh);};
   const line=(x,y,xx,yy,c,l=2)=>{ctx.strokeStyle=c;ctx.lineWidth=l;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke();};
   const label=(s,x,y,size,color,align='center')=>{ctx.fillStyle=color;ctx.font='bold '+size+'px system-ui';ctx.textAlign=align;ctx.fillText(s,x,y);};
   rect(0,0,w,h,tunnel?'#36444b':city?'#c4dfdc':'#bfd9cc');
   for(let i=0;i<13;i++){
     const px=i*w/12;
     if(city||crash){const bh=roadY*(.3+(i%4)*.13);rect(px,roadY-bh,w*.075,bh,['#849fa0','#b49d84','#749194'][i%3]);rect(px+3,roadY-bh+5,w*.023,bh*.23,'#e9dfb7');}
     else if(tunnel){rect(px,roadY*.35,4,roadY*.65,'#66777d');rect(px,roadY*.28,w*.05,4,'#ffe6a0');}
     else{ctx.fillStyle=i%2?'#789885':'#8da991';ctx.beginPath();ctx.arc(px,roadY,w*.09,Math.PI,0);ctx.fill();}
   }
   rect(0,roadY,w,roadH,'#465960');rect(0,roadY+roadH,w,4,'#f4edc8');
   for(let i=0;i<w;i+=30)rect(i,roadY+roadH*.49,crash?30:16,2,crash?'#f1cd6e':'#ececde');
   rect(0,roadY+roadH+4,w,h-roadY-roadH-4,'#223f41');
   if(freeway){for(let i=0;i<w;i+=30)rect(i,roadY-6,3,8,'#5c716c');rect(0,roadY-8,w,3,'#d5dcce');}
   const badge=city?'市區街道':crash?'雙向事故現場':freeway?'國道・南向 32.4 km':tunnel?'隧道避難照明':'郊外公路';
   label(badge,10,20,13,tunnel?'#ffedbf':'#183e3a','left');
   function car(x,y,color,angle){
     ctx.save();ctx.translate(x,y);ctx.rotate(angle);const cw=carW,ch=cw*.51;
     rect(0,-ch*.55,cw,ch*1.1,'#263637');ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(-1,-ch*.49,cw+2,ch,4);ctx.fill();
     rect(cw*.48,-ch*.39,cw*.22,ch*.78,'#385867');rect(cw*.14,-ch*.37,cw*.12,ch*.74,'#78949c');
     for(const dy of [-.44,.27])rect(0,ch*dy,4,ch*.2,'#ffd25d');ctx.restore();
   }
   car(origin,carY,'#f5b950',0);
   if(crash)car(origin+carW*.82,carY-4,'#dd856e',-.38);
   label(crash?'←':'→',w*.44,roadY+roadH*.33,19,'#f2ead1');
   const distance=Number(input.value),mx=origin-distance*scale,my=carY+carW*.1;
   line(mx,my+8,origin,my+8,'#ffd979',2);line(origin,my+3,origin,my+14,'#ffd979',2);
   ctx.fillStyle='#fff2c8';ctx.strokeStyle='#d24c35';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(mx,my-12);ctx.lineTo(mx-9,my+6);ctx.lineTo(mx+9,my+6);ctx.closePath();ctx.fill();ctx.stroke();
   const step=m.scale<=50?10:25,ry=roadY+roadH+9;
   for(let d=0;d<=m.scale;d+=step){const px=origin-scale*d;line(px,ry,px,ry+5,'#f3e5bc',1);label(d+' m',px,Math.min(h-3,ry+19),10,'#e5eadb');}
 }
 function place(e){if(!width)return;const b=canvas.getBoundingClientRect();input.value=Math.round((origin-(e.clientX-b.left)*width/b.width)/scale);input.oninput();}
 canvas.style.touchAction='none';canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);place(e);};
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))place(e);};
 return draw;
}
