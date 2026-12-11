const app = document.querySelector('#app');
const storageKey='wendangLicense.v1';
let progress={cursor:0,wrong:[],best:{}};
try {const old=JSON.parse(localStorage.getItem(storageKey));if(old)Object.assign(progress,old);} catch {}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(progress));}catch{}}
function node(tag,text,cls){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;}
function button(label,action){const b=node('button',label);b.onclick=action;return b;}
function link(label,url){const a=node('a',label);a.href=url;a.target='_blank';a.rel='noopener';return a;}
function card(title){app.replaceChildren();const box=node('article');box.append(node('h2',title));app.append(box);window.scrollTo(0,0);return box;}
const source='https://www.thb.gov.tw/News_Download.aspx?n=284&sms=12823';
function home(){
 const intro=card('上路練筆試');
 intro.append(node('p','三步驟：先出發練車，照畫面提示操作；完成後翻看官方原題；再練場地與道路駕駛。'));
 const launch=node('div',undefined,'row');const nextMission=missions.findIndex(m=>!progress.driven?.includes(missionKey(m)));{const go=button(nextMission>0?'接續練車：第 '+(nextMission+1)+' 關':'出發練車（第一關）',()=>playMission(Math.max(0,nextMission)));go.classList.add('cta');const pick=button('選擇路況',missionMenu);pick.classList.add('quiet-btn');launch.append(go,pick);}intro.append(launch);
 const box=node('details');const bankCard=node('article');bankCard.append(box);app.append(bankCard);box.append(node('summary','原題複習・題號查詢與錯題'));
box.append(node('p','每回 10 題，按原題順序練習。標誌題附圖，危險感知題可開啟官方影片。'));
 const row=node('div',undefined,'row');box.append(row);
 row.append(button('從第 '+(progress.cursor+1)+' 題繼續',()=>startBank(progress.cursor)),button('危險感知 10 題',()=>startBank(1090)));
 if(progress.wrong.length)row.append(button('重練錯題（'+progress.wrong.length+'）',()=>quiz(progress.wrong.slice(0,10).map(i=>bank[i-1]),false)));
 const lookup=numericEntry('指定題號','題');lookup.input.value=progress.cursor+1;
 box.append(lookup.group,button('開始',()=>{const id=lookup.value();if(id>=1&&id<=bank.length)startBank(id-1);else{lookup.mark('請填寫 1 到 '+bank.length+' 的整數。');lookup.input.focus();}}));
 for(const [key,title] of [['yard','場地駕駛'],['road','道路駕駛']]){
   const section=node('article');section.append(node('h2',title),node('p',key==='yard'?'從起駛檢查到坡道與停車，含俯視倒車入庫、平行停車及 S 彎練習。':'從交岔路口到臨停與變換車道，練習辨識風險、停讓和選擇操作。'),button('從第一站開始',()=>practical(key)));
   const next=lessons[key].findIndex((_,i)=>!progress.practicalDone?.[key]?.includes(i));
   if(next>0)section.append(button('接續第 '+(next+1)+' 站',()=>practical(key,next)));
   if(progress.practicalDone?.[key])section.append(node('small','　已操作完成 '+progress.practicalDone[key].length+' / '+lessons[key].length));
   else if(progress.best[key]!==undefined)section.append(node('small','　舊版最佳首次答對 '+progress.best[key]+' / '+lessons[key].length));
   section.append(node('p'),button('查看各科評分項目',()=>rubric(key)));app.append(section);
 }
 const refs=node('article');refs.append(node('h2','考題來源'),link('交通部公路局汽車筆試題庫（115 年 6 月中文版）',source),node('br'),link('普通小型車場考評分表','https://ws.thb.gov.tw/001/Upload/440/relfile/12331/2286/ebe50477-78a2-4b01-ad6a-cd967dbed648.pdf'),node('br'),link('各考場實際道路考驗路線圖','https://tpcmv.thb.gov.tw/cp.aspx?n=9432'),node('br'),link('小型車道路駕駛評分項目','https://tpcmv.thb.gov.tw/cp.aspx?n=9440'),node('p','術科關卡依官方項目改編。遊戲記錄已操作完成的項目；實地考驗由考驗員依評分表評定。'));app.append(refs);
}
function startBank(index){quiz(bank.slice(index,Math.min(index+10,bank.length)),true);}
function quiz(items,advance){
 let index=0,correct=0;
 function show(){
  if(index===items.length){const box=card('這回答對 '+correct+' / '+items.length+' 題');box.append(button('回練習場',home));if(advance)box.append(button('接著練下一組',()=>startBank(progress.cursor)));return;}
  const q=items[index],box=card(q.video?'危險感知 '+(q.id-1090):'筆試原題 '+q.id);box.append(node('small','本回 '+(index+1)+' / '+items.length));
  if(q.video)box.append(node('p','先觀看對應影片，再回答下方問題。'),link('播放公路局影片 ↗',q.video));
  box.append(node('p',q.stem||'請依圖示選出正確答案。'));
  if(q.images){const figs=node('div',undefined,'figs');q.images.forEach((file,i)=>{const img=node('img');img.src='signs/'+file;img.alt='原題 '+q.id+' 圖 '+(i+1);figs.append(img);});box.append(figs);}
  const opts=node('div',undefined,'choices');box.append(opts);
  q.options.forEach((text,i)=>opts.append(button((i+1)+'　'+((q.images?.length===3 && !text.replace(/[。 ]/g,''))?'圖 '+(i+1):text),()=>{
    const ok=i+1===q.answer;correct+=Number(ok);progress.wrong=progress.wrong.filter(id=>id!==q.id);if(!ok)progress.wrong.push(q.id);
    if(advance)progress.cursor=q.id%bank.length;save();
    Array.from(opts.children).forEach((b,j)=>{b.disabled=true;if(j+1===q.answer)b.className='correct';else if(j===i)b.className='wrong';});
    box.append(node('p',ok?'答對了。':'正確答案是選項 '+q.answer+'。此題已加入錯題練習。','feedback'),button('繼續',()=>{index++;show();}));
  })));box.append(node('p'),button('回練習場',home));
 }show();
}
function practical(key,start=0){
 const course=lessons[key],stages=practicalStations[key];let idx=start;
 function show(){
  const [title,,,,note]=course[idx],box=card(title);
  box.append(node('small',(key==='yard'?'場考':'道路')+'操作　'+(idx+1)+' / '+course.length));
  function complete(){
    const passed=card(title+'・完成');
    const record=progress.practicalDone??={};
    record[key]=[...new Set([...(record[key]||[]),idx])];save();
    passed.append(node('p',note));
    if(idx+1<course.length)passed.append(button('下一站',()=>{idx++;show();}));
    else if(key==='yard')passed.append(button('進入道路駕駛',()=>practical('road')));
    passed.append(button('回練習場',home));
  }
  runPracticalStation(box,stages[idx],complete);
  const back=button('回練習場',home);back.className='road-back';box.append(back);
 }
 show();
}
home();

function rubric(key){
 const box=card(key==='yard'?'場考評分項目':'道路駕駛評分項目');
 box.append(node('p',key==='yard'?'普通小型車曲線倒車壓管免扣分，往前修正另計。':'依科目查閱扣分條件，指定路線請以報考考場的路線圖為準。'));
 let last='',list;
 for(const [category,rule,points] of markingNotes[key]){
   if(category!==last){const group=node('details');group.append(node('summary',category));list=node('ul');group.append(list);box.append(group);last=category;}
   list.append(node('li',rule+'　'+points+' 分'));
 }
 box.append(link('查閱監理所評分標準','https://tpcmv.thb.gov.tw/cp.aspx?n=9440'),node('p'),button('回練習場',home));
}
