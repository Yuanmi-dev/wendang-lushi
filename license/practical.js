const practicalJobs={
 prepare:{title:'上車前繞車一圈',ids:[1060,1031],start:'車在起點、引擎尚未發動。從車外開始檢查。',steps:[
 ['around','繞看四周、車底與輪胎','','周圍及輪胎無異狀'],['seat','調整座椅與頭枕','around','坐姿及頭枕已調好'],['mirror','調整照後鏡','seat','已依駕駛坐姿調整視野'],['belt','扣妥安全帶','seat','安全帶已扣妥'],['check','檢查方向盤、煞車和儀表','around','轉向、煞車與儀表正常'],['start','踩煞車、確認 P 檔並發動','mirror belt check','車已發動']]},
 join:{title:'路邊等候一輛機車',ids:[841,849,1099],start:'車停在道路右側，即將起駛。左後方有機車接近。',steps:[
 ['lamp','打左方向燈','','方向燈已亮'],['mirror','查看照後鏡','','鏡中有一輛機車接近'],['shoulder','轉頭確認死角','mirror','機車正進入左側死角'],['yield','保持停車，等機車通過','shoulder','機車已通過'],['scan','再看前後左右','yield','周圍已淨空'],['start','鬆手煞車並起步','lamp scan','平穩加入車流']]},
 shift:{title:'手排直線換檔',ids:[197],start:'手排車已停妥在指定直線的起點。沿直線從一檔逐步升到三檔。',steps:[
 ['c1','踩下離合器、入一檔','','一檔已接合，離合器仍踩下'],['roll','緩放離合器、平穩起步','c1','車輛沿直線前進'],['c2','收油、快踩離合器入二檔','roll','二檔已掛入'],['r2','慢放離合器、補油','c2','二檔平順行進'],['c3','收油、快踩離合器入三檔','r2','已掛入三檔'],['r3','慢放離合器完成直線','c3','已用三檔完成直線段']]},
 hill:{title:'坡頂另一面的長下坡',ids:[973,45,91,92,189,241,295,799,1003],start:'坡道起步區已停妥、手煞車拉起，接下來是坡度相近的下坡。',steps:[
 ['brake','踩住腳煞車並掛行車檔','','車輛由煞車保持靜止'],['power','建立上坡驅動力','brake','已建立足夠起步扭力'],['release','釋放手煞車起步','power','車輛向前，未後滑'],['summit','用二檔駛至坡頂','release','接近相同坡度的長下坡'],['low','保持引擎運轉、以二檔下坡','summit','引擎煞車正協助控制速度'],['foot','需要時配合腳煞車','low','車速穩定，完成下坡']]},
 exit:{title:'停妥後兩段開門',ids:[450,1069],start:'車輛已在終點停穩。路旁還有自行車經過。',steps:[
 ['park','排入 P 檔','','已入駐車檔'],['hand','拉緊手煞車','','駐車煞車已作用'],['off','熄火','park hand','引擎已熄火'],['mirror','查看照後鏡與側後方','off','側後方開始出現自行車'],['gap','將門開一小縫','mirror','門仍留在車身旁'],['wait','確認前後人車，等自行車通過','gap','前後方已清空'],['open','完全開門下車','wait','駕駛安全下車']]},
 reverse:{title:'視線被擋住的倒車',ids:[276,746,1028],start:'車仍向前滑，後方堆放的物品遮住視線。',steps:[
 ['stop','踩煞車至完全停止','','車輛已靜止'],['secure','固定停妥車輛','stop','車輛已固定'],['look','下車察看車後空間','secure','已確認實際倒車空間'],['r','回座繫帶、踩煞車入 R 檔','look','倒車燈已亮起'],['back','確認周圍後緩慢倒車','r','車輛安全完成調整']]},
 uturn:{title:'雙黃線後的迴車點',ids:[99,616],start:'道路中央劃有分向限制線，前方另有允許迴車的路口。',steps:[
 ['bypass','沿原車道駛過雙黃線路段','','已到達允許迴車且視野良好的位置'],['lamp','打左方向燈','bypass','左方向燈亮起'],['stop','暫停車輛','bypass','車輛已停止'],['scan','看清來往人車','stop','雙向均無來車，行人已通過'],['turn','迴轉進入正確車道','lamp scan','完成迴車']]},
 corner:{title:'右轉前的行人',ids:[1096],start:'即將右轉，右側行人已開始沿穿越道過街。',steps:[
 ['light','打右方向燈','','右方向燈亮起'],['slow','收油減速','','正在接近穿越道'],['stop','在穿越道前煞停','slow','車頭停在線外'],['yield','停讓到行人安全通過','stop','行人已走到安全位置'],['look','確認鏡面與右側死角','yield','右側無其他通行者'],['turn','慢速右轉','look light','完成轉彎']]},
 smooth:{title:'前車後方平穩停車',ids:[],start:'前車準備停下，路面乾燥。',steps:[
 ['ease','提早收油','','車速正在下降'],['brake','漸進踩下煞車','ease','與前車仍有空間'],['hold','停穩並保持間距','brake','已平穩停車']]},
 steering:{title:'移動中的車輪',ids:[],start:'車停在練習區，準備低速調整方向。',steps:[
 ['go','觀察周圍後緩慢起步','','車輪開始滾動'],['wheel','低速平順轉動方向盤','go','車頭已轉向目標'],['straight','回正並停穩','wheel','車身已對正']]},
 curb:{title:'越過紅線再靠邊',ids:[96,215],start:'路側紅線延伸至前方，目標停車處在紅線外。',steps:[
 ['pass','行駛至紅線外','','已到可臨停路段'],['signal','打右方向燈','','右方向燈已亮'],['check','看右鏡並確認死角','signal','右後方無人車'],['park','靠邊減速停穩','pass check','已在合法位置停妥']]},
};
for(const job of Object.values(practicalJobs)){
 if(job.ids.length)missions.push({...job,type:'practiceJob',tip:job.start,lesson:job.steps.at(-1)[3]+'。'});
}
const practicalStations={
 yard:['prepare','join','bay','pedestrian','parallel','curve','rail','shift','hill','exit','steering'],
 road:['join','stop','corner','curb','lane','uturn','ambulance','reverse','smooth']
};
function runPracticalStation(box,station,complete){
 if(practicalJobs[station]){
   const job=practicalJobs[station];workshopTask(box,{...job,tip:job.start},complete);
 }else if(['pedestrian','rail','ambulance'].includes(station)){
   const mission=missions.find(m=>m.type===station);
   if(station==='ambulance')fieldTask(box,mission,complete);else crossingTask(box,mission,complete);
 }else{
   const driving=driveExercise(station,complete);box.append(driving);driving.focus();
 }
}
