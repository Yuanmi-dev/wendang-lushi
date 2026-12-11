// A case is cleared only when every relevant item is in the proper state.
const returnHome={title:'散場後誰拿鑰匙',type:'handover',ids:[19,24,68],
  tip:'晚宴散場。你喝過酒，休息了一會兒，現在覺得很清醒。車和乘客都要安全到家。',
  lesson:'即使自覺清醒，仍應安排安全交通。代駕費用比酒駕造成的損失小得多。'};
const interlock={title:'受限駕照的第一趟車',type:'interlock',ids:[15,16,36],
  tip:'酒駕吊銷後重新取得受限駕照。設定使用期限、配備指定車輛，再完成駕駛人的啟動前檢測。',
  lesson:'本題受限駕照強制使用酒精鎖一年。駕駛人須先檢測，吐氣酒精濃度為零，才能啟動。'};
const caseFiles=[
  {title:'第一次拒測的案件',ids:[17,22,29,42,77],scene:'駕駛人第一次拒絕接受酒精濃度測試。請依案件條件辦理當場處置及後續通知。',
    targets:{fine:180000,vehicle:'移置保管',license:'吊銷',course:'道路交通安全講習'}},
  {title:'酒測超標的初犯小客車',ids:[20,25,53,70,80],scene:'小客車酒測超標，初犯、未涉刑事處罰。登錄罰鍰與扣照期間的上下限，分別處理駕照、車牌及車輛。',
    targets:{minimum:36000,maximum:150000,vehicle:'移置保管',license:'吊扣',fromYears:1,toYears:2,plate:'扣繳',plateYears:2}},
  {title:'車主明知仍交車',ids:[34,78],scene:'車主明知借車人酒精濃度超標仍讓他開車。處理車主這輛車的牌照，設定吊扣期限。',
    targets:{plate:'扣繳',plateYears:2}},
  {title:'競駛車輛的處置',ids:[76],scene:'兩車在道路上競駛，已當場禁止駕駛。登錄罰鍰區間，再分別處理駕照和車牌。',
    targets:{minimum:30000,maximum:90000,license:'吊銷',plate:'扣繳',plateMonths:6}},
  {title:'一般道路的安全帶裁處',ids:[245],scene:'自用小客車行經一般道路，車內乘客未繫安全帶。為駕駛人開立題庫所定的罰鍰。',
    targets:{fine:1500}},
  {title:'駕駛手持電話的罰單',ids:[73],scene:'小客車駕駛在道路上行駛時手持電話通話。核對案件並開立罰鍰。',
    targets:{fine:3000}}
];
// These files ask for the fine range only. Each describes the incident,
// including the road type and aggravating conditions that determine the range.
for(const [ids,title,scene,minimum,maximum] of [
  [[230,963],'擦撞後未依規定處置','車輛擦撞，無人傷亡。駕駛人未依規定處置。',1000,3000],
  [[239,960,936],'擦撞後占住車道','無人受傷、車還能行駛，駕駛卻未標繪位置並移至路邊，導致妨礙交通。',600,1800],
  [[308,86],'幼童安全椅缺席','市區一般道路上，小客車駕駛未依規定把幼童安置在安全椅。開單對象是駕駛。',1500,3000],
  [[374],'快速公路的安全帶','快速公路上的小客車後座乘客未繫安全帶。開單給駕駛。',3000,6000],
  [[377],'併排停車占道','駕駛違規併排停車。',1800,3000],
  [[467],'未停讓白手杖行人','路口有持白手杖的視覺功能障礙者穿越，駕駛未暫停讓行。',2400,7200],
  [[497],'堵住有號誌的路口','路口已有壅塞，駕駛仍進入並堵住橫向車流。',600,1200],
  [[512],'捷運共用路口紅燈右轉','駕駛在有燈光號誌管制的捷運共用路口紅燈右轉。',1200,3600],
  [[587],'提前切入對向車道左轉','車尚未到達路口中心就占用來車道搶先左轉。',600,1800],
  [[588],'左轉搶在直行車前','路口左轉車未禮讓迎面直行車。',600,1800],
  [[594],'無照駕駛小型車','駕駛人未領有汽車駕照而駕駛小型車。',36000,60000],
  [[780],'快速公路跟車過近','在快速公路上未依規定保持行車安全距離。',3000,6000],
  [[71],'超過速限四十公里','汽車行車速度超過規定最高時速四十公里以上。',6000,36000]
]){
  caseFiles.push({ids,title,scene:scene+'請登錄題庫所定罰鍰下限和上限。',targets:{minimum,maximum}});
}
caseFiles.push(
  {title:'事故鑑定的收件時鐘',ids:[958],scene:'事故當事人準備申請鑑定。以事故發生當日為起點，登錄收件期限。',targets:{months:6,office:'車輛行車事故鑑定會'}},
  {title:'對鑑定意見有異議',ids:[922,940],scene:'當事人已收到事故鑑定意見書，對結果有異議。從收到意見書的翌日起設定送件期限，將案件送交下一個單位。',targets:{days:30,office:'覆議機關'}},
  {title:'酒駕防制教育排課',ids:[30,31],scene:'駕駛人申請酒駕防制教育訓練。請登錄總時數並開立正確的繳費通知。',targets:{hours:15,payer:'駕駛人'}},
  {title:'闖紅燈的記點通知',ids:[558,559],scene:'駕駛人在一般有號誌路口闖紅燈，當場被舉發。登錄罰鍰範圍和記點數。',targets:{minimum:1800,maximum:5400,points:3}},
  {title:'年度違規點數通知',ids:[52,167],scene:'檢查一年內累計的違規點數。設定講習通知的觸發門檻，並處理駕照和講習通知。',targets:{points:12,license:'吊扣',course:'道路交通安全講習'}},
  {title:'大型營業車駕駛再闖紅燈',ids:[453],scene:'依本題指定的 115 年 3 月 31 日起規定，為營業大型車職業駕駛人設定一年內闖紅燈的講習觸發次數與付款人。',targets:{count:2,course:'道路交通安全講習',payer:'駕駛人'}},
  {title:'拆除消音器的處分',ids:[263],scene:'車輛拆除消音器造成噪音，已當場禁止行駛並處罰鍰。請處理號牌及扣牌期限。',targets:{plate:'扣繳',plateMonths:6}},
  {title:'違規記次的牌照處理',ids:[200],scene:'同一汽車三個月內累計違規記次三次。處理這輛車的牌照並設定期限。',targets:{plate:'扣繳',plateMonths:1}},
  {title:'無人認領的廢棄車',ids:[364],scene:'占用道路的廢棄車已移置保管。錄入公告後須等候認領的期間，期滿無人認領再依規定清除。',targets:{months:1}},
  {title:'超過十年車齡的驗車排程',ids:[1086],scene:'自用小客車已領牌，出廠超過十年。排入每年至少應完成的定期檢驗次數。',targets:{count:2}},
  {title:'職業駕照審驗提醒',ids:[330,169,220],scene:'未滿六十歲職業駕駛人要設定駕照定期審驗提醒。以發照日期為基準設定週期。',targets:{years:3}},
  {title:'未避讓救護車的裁處',ids:[243],scene:'駕駛人聽聞救護車警號仍未立即避讓。請處理罰鍰、駕照及車牌。',targets:{minimum:6000,maximum:30000,license:'吊銷',plate:'扣繳',plateMonths:6}},
  {title:'未停讓行人致傷',ids:[464,569],scene:'駕駛未停讓穿越中的行人，肇事致人受傷。登錄罰鍰、吊扣駕照期間與講習。',targets:{minimum:18000,maximum:36000,license:'吊扣',fromYears:1,toYears:2,course:'道路交通安全講習'}}
);
caseFiles.push(
  {title:'留下幼童的處分',ids:[87,88],scene:'駕駛把沒有成年人陪同的孩子單獨留在車內。填入本題兒童年齡上限（含），開立罰鍰及道路交通安全講習時數；需要特別看護的兒童也在規定範圍。',targets:{age:6,fine:3000,course:'道路交通安全講習',hours:4}},
  {title:'載有幼童的酒駕案件',ids:[28],scene:'駕駛酒精濃度超標，車上載有未滿十二歲兒童。填妥罰鍰及吊扣駕照的上下限。',targets:{minimum:36000,maximum:150000,license:'吊扣',fromYears:2,toYears:4}},
  {title:'貨車未依指示過磅',ids:[861],scene:'載貨車在地磅處所五公里內，未依標誌、標線或號誌指示過磅。核發駕駛人罰單，並通知到站過磅。',targets:{fine:90000,weighOrder:'強制過磅'}}
);
// Desk actions follow the facts in the local exam edition. Each field
// represents a separate order or deadline in the case disposition.
caseFiles.push(
  {title:'再次酒駕的處分書',ids:[23,33,47,75],scene:'同一小客車駕駛第二度酒測超標。登錄累犯回溯年數、這次罰額、此後每次再犯的加罰金額，並處理車輛、駕照及講習。',targets:{lookback:10,fine:150000,increment:90000,vehicle:'移置保管',license:'吊銷',course:'道路交通安全講習'}},
  {title:'借來的車遇上酒測',ids:[32,82],scene:'借車駕駛酒測超標，車輛已移置。車主到場領牌，駕駛也申請以扣照替代罰鍰。請分別處理。',targets:{plate:'扣繳',substitution:'不准替代'}},
  {title:'兩張不同車種的酒駕罰單',ids:[74],scene:'初犯酒測超標，稽查人員分別送來機車和小客車案件。登錄兩種車輛的罰鍰範圍，處理車輛與駕照期限。',targets:{bikeMin:18000,bikeMax:120000,minimum:36000,maximum:150000,vehicle:'移置保管',license:'吊扣',fromYears:1,toYears:2}},
  {title:'營業大客車的酒駕案件',ids:[90],scene:'營業大客車駕駛酒駕。處理駕照，並登錄禁止重新考領的期間。',targets:{license:'吊銷',banYears:4}},
  {title:'消音器再犯',ids:[100],scene:'駕駛拆除消音器造成噪音，在一年內再犯。開立駕照處分並登錄期限。',targets:{license:'吊扣',licenseMonths:6}},
  {title:'受限駕照開一般車',ids:[159],scene:'受限駕駛人駕駛未裝酒精鎖的車上路，罰鍰已另案處理。現場決定該車去向。',targets:{vehicle:'移置保管'}},
  {title:'擦撞逃逸的駕照處理',ids:[168,342,919],scene:'車輛碰撞，無人傷亡，駕駛未依規定處置便逃逸。開立罰鍰並登錄駕照處分。',targets:{minimum:1000,maximum:3000,license:'吊扣',minMonths:1,maxMonths:3}},
  {title:'違規事故致人重傷',ids:[190],scene:'駕駛違反道路交通安全規則致人重傷。罰鍰已辦理，請裁處駕照及登錄期間。',targets:{license:'吊扣',minMonths:3,maxMonths:6}},
  {title:'駕照吊扣期間又開車',ids:[356],scene:'駕駛人的小型車駕照仍在吊扣期間，被查獲駕駛小型車。安排車輛去向並處理罰鍰、駕照。',targets:{minimum:36000,maximum:60000,vehicle:'移置保管',license:'吊銷'}},
  {title:'借給另一輛車的號牌',ids:[358],scene:'路檢發現兩輛車間借用號牌行駛。罰鍰已開立，請處理違規號牌。',targets:{plate:'吊銷'}},
  {title:'兩次扣照後再違反記點規定',ids:[362],scene:'駕駛在兩年內已因記點被吊扣駕照兩次，現在再次違反記點規定。處理本次駕照。',targets:{license:'吊銷'}},
  {title:'講習通知逾期未到',ids:[378],scene:'無正當理由未依規定參加道安講習，經再通知又逾六個月仍未參加。補登原罰鍰，再處理駕照。',targets:{fine:1800,license:'吊扣'}},
  {title:'肇事致死後的重新考領申請',ids:[396],scene:'肇事致死受終身吊銷駕照者欲向公路主管機關申請考領。登錄處分執行須逾的年數。',targets:{banYears:12}},
  {title:'矯正防制班的報到名單',ids:[452],scene:'依題庫指定的 115 年 3 月 31 日起新制，為一般汽機車駕駛設定一年內闖紅燈幾次要納入矯正防制班。',targets:{count:3,training:'矯正防制班'}},
  {title:'橋前超限的記點單',ids:[877],scene:'貨車未超過本車限重，卻超過橋樑載重限制。駕駛當場被舉發，罰鍰已登錄。指定記點對象及點數。',targets:{subject:'駕駛人',points:2}},
  {title:'噪音器物的處理',ids:[1037],scene:'查獲車輛裝置高音量喇叭。指定罰鍰對象及違規喇叭的去向。',targets:{subject:'汽車所有人',noise:'沒入'}}
);
caseFiles.push(
  {title:'平交道上違規倒車',ids:[148,149,360],scene:'駕駛在鐵路平交道上倒車。登錄罰鍰範圍、處理駕照並設定期限。同案規則亦適用於平交道超車、迴車、停車或臨時停車。',targets:{minimum:15000,maximum:90000,license:'吊扣',licenseMonths:12}},
  {title:'快速公路的密集喇叭聲',ids:[11],scene:'駕駛在快速公路上連續密集鳴按喇叭並變換燈光，迫使前車讓道。登錄本案罰鍰區間。',targets:{minimum:3000,maximum:6000}},
  {title:'駕駛夾菸影響鄰車',ids:[40],scene:'汽車駕駛在行駛中手持香菸，影響其他用路人的安全。登錄本案罰鍰。',targets:{fine:1200}},
  {title:'車主安排超時駕駛',ids:[48],scene:'駕駛連續開車超過八小時，查明應歸責於車主。請處理汽車號牌及扣牌期限。',targets:{plate:'扣繳',plateMonths:3}},
  {title:'駕照借給朋友上路',ids:[51],scene:'車主把自己的駕照借給朋友供其駕車。請處理出借人的駕照。',targets:{license:'吊扣'}},
  {title:'道路蛇行的處置',ids:[81,913],scene:'因在道路上蛇行駕駛，駕駛人已受罰鍰處分。請處理車牌及期限，開立後續講習通知。',targets:{plate:'扣繳',plateMonths:6,course:'道路交通安全講習'}}
);
caseFiles.push(
  {title:'未懸掛領用的號牌',ids:[691],scene:'車主領有號牌，卻未按指定位置懸掛即上路。開立車主處分，處置車輛與號牌。',targets:{subject:'汽車所有人',sanction:'罰鍰',vehicle:'移置保管',plate:'吊銷'}},
  {title:'查獲偽造號牌',ids:[353],scene:'路檢已查明車上號牌為偽造。請登錄處罰、收取號牌，安排車輛去向。',targets:{sanction:'罰鍰',plate:'扣繳',vehicle:'移置保管'}},
  {title:'號牌遺失未補發',ids:[395],scene:'車主號牌遺失，經舉發後仍未補發而駕車。請登錄處分對象、裁罰種類及現場禁行命令。',targets:{subject:'汽車所有人',sanction:'罰鍰',driving:'禁止行駛'}},
  {title:'車主拒絕提供逃逸車駕駛資料',ids:[368],scene:'肇事逃逸案已通知車主到場，車主無故不到場且未提供駕駛資料。處理該車牌照。',targets:{plate:'扣繳'}},
  {title:'報廢車重新上路',ids:[372],scene:'已報廢車輛仍在道路行駛，查驗車籍後登錄汽車與罰則的處分。',targets:{sanction:'罰鍰',vehicle:'沒入'}},
  {title:'無照開大貨車的現場處置',ids:[373],scene:'無照駕駛大貨車經查獲。除填發罰單，還要處理駕駛人是否可以繼續開車。',targets:{subject:'駕駛人',sanction:'罰鍰',driving:'禁止行駛'}},
  {title:'平交道闖越後的通知',ids:[354,361],scene:'駕駛人強行闖越鐵路平交道。請分別開立罰則、駕照處分與講習通知。',targets:{sanction:'罰鍰',license:'吊扣',course:'道路交通安全講習'}},
  {title:'錯占無障礙停車格',ids:[357],scene:'巡查發現不具資格的車輛停在身心障礙者專用車位，駕駛已在場。登錄本案處罰種類。',targets:{sanction:'罰鍰'}},
  {title:'停車單上的車主與再舉發時間',ids:[371,375],scene:'違規停車，駕駛人未在場。設定逕行舉發的對象，並填入持續未改正可再舉發須超過的時數。',targets:{subject:'汽車所有人',repeatHours:2}},
  {title:'裁決書送達後的訴訟',ids:[208,370],scene:'當事人要對交通裁決提起撤銷訴訟。登錄被告、送件法院及裁決書送達後的不變期間。',targets:{defendant:'原處分機關',court:'高等行政法院地方行政訴訟庭',days:30}},
  {title:'酒駕第三次的處分書',ids:[21],scene:'汽車駕駛在十年內第三次酒駕，前次罰鍰為十五萬元。登錄本次金額、駕照處分與公告項目。',targets:{fine:240000,license:'吊銷',publish:'公布姓名'}},
  {title:'酒駕致死的行政處分',ids:[27,44,62],scene:'駕駛酒測超標，因而肇事致死。依本題辦理行政處分並處置車輛，刑事部分另辦。',targets:{sanction:'罰鍰',vehicle:'移置保管',license:'吊銷',retest:'終身不得再考領'}},
  {title:'車距不足致死事故',ids:[823,341],scene:'小客車在高速公路因未保持安全距離肇事致人死亡。請處理駕照。',targets:{license:'吊銷'}}
);
caseFiles.push(
  {"title": "逼車蛇行釀成事故", "ids": [38], "scene": "行車影像顯示駕駛人反覆蛇行逼車，因而肇事。請開立處分並安排現場交接。", "targets": {"sanction": "罰鍰", "license": "吊銷", "driving": "禁止行駛"}},
  {"title": "測速照片的速差", "ids": [89], "scene": "本案道路限速 50，測得時速 90。登錄實測與速限的差額、題庫裁罰區間及現場處置。", "targets": {"excess": 40, "minimum": 6000, "maximum": 36000, "driving": "禁止行駛"}},
  {"title": "駕駛資格與重機不符", "ids": [164], "scene": "駕駛人僅有汽車駕照，駕駛重型機車被攔查。開立罰則並處理是否放行。", "targets": {"sanction": "罰鍰", "driving": "禁止行駛"}},
  {"title": "把車交給無照者", "ids": [213, 326], "scene": "汽車駕駛人明知朋友無駕照，仍把自己的車交給他駕駛。請處理出借人的駕照。", "targets": {"license": "吊扣"}},
  {"title": "跨級駕駛聯結車", "ids": [240], "scene": "公司把聯結車交給只有小型車駕照的員工。請為雙方建檔，填入各自的罰鍰區間並處理車牌。", "targets": {"subject": "車主與駕駛人", "minimum": 40000, "maximum": 80000, "plate": "扣繳"}},
  {"title": "收費橋前的事故", "ids": [274], "scene": "駕駛逃避公路橋樑的通行費，造成收費員受傷。請辦理駕照處分。", "targets": {"license": "吊銷"}},
  {"title": "法院判決確定後", "ids": [283], "scene": "駕駛利用車輛實施犯罪，有期徒刑判決已確定。依卷宗處理其駕照。", "targets": {"license": "吊銷"}},
  {"title": "闖紅燈致人重傷", "ids": [302], "scene": "路口闖紅燈造成重傷，闖燈本身已另案裁罰。請處理駕照與期間。", "targets": {"license": "吊扣", "minMonths": 3, "maxMonths": 6}},
  {"title": "逾期車檢的處置", "ids": [325], "scene": "車輛定期檢驗已逾期六週。辦理本次罰則與牌照處分。", "targets": {"sanction": "罰鍰", "plate": "扣繳"}},
  {"title": "無分向標線的街道", "ids": [343], "scene": "影像已確認駕駛不依規定行駛於道路中央右側。請為當事人登錄處分。", "targets": {"subject": "駕駛人", "sanction": "罰鍰"}},
  {"title": "超額的前座乘客", "ids": [367], "scene": "路檢發現貨車駕駛室乘人超過規定人數。登錄處分種類及受處分人。", "targets": {"subject": "駕駛人", "sanction": "罰鍰"}},
  {"title": "沒有合格陪駕者", "ids": [403], "scene": "學習駕駛證有效，學員單獨在許可的道路練習。請處理學員的違規。", "targets": {"subject": "駕駛人", "sanction": "罰鍰"}},
  {"title": "許可時間以外的練習", "ids": [404], "scene": "學員證件和陪駕人均符合資格，但在未許可的時間及道路練車。登錄本案違規。", "targets": {"subject": "駕駛人", "sanction": "罰鍰"}},
  {"title": "計程車乘客拒繫安全帶", "ids": [412], "scene": "司機已盡到告知義務，乘客仍拒繫安全帶。現場開單時須確認處分對象。", "targets": {"subject": "乘客", "sanction": "罰鍰"}},
  {"title": "闖入輕軌號誌路口", "ids": [564], "scene": "汽車在有號誌管制的輕軌共用交岔路口闖紅燈，當場舉發。依題庫登錄罰鍰範圍與記點處理。", "targets": {"minimum": 3600, "maximum": 10800, "record": "登錄違規記點"}},
  {"title": "斑馬線前的當場舉發", "ids": [568,448], "scene": "小客車綠燈時，行人違反行人號誌仍在穿越，駕駛未停讓，經當場舉發。依題庫登錄罰鍰、記點與後續講習。", "targets": {"minimum": 1200, "maximum": 6000, "record": "登錄違規記點", "course": "道路交通安全講習"}},
  {"title": "切過路口導引線", "ids": [593], "scene": "駕駛逕行切入轉彎路徑，未遵守路口行車導引線。辦理駕駛人處分。", "targets": {"subject": "駕駛人", "sanction": "罰鍰"}},
  {"title": "重車缺少視野設備", "ids": [704], "scene": "車隊一部九公噸汽車未依規定裝設行車紀錄器及行車視野輔助系統。請找出應受處分的人並開單。", "targets": {"subject": "汽車所有人", "sanction": "罰鍰"}},
  {"title": "未登記執業的計程車", "ids": [705], "scene": "已有駕照卻未辦理執業登記、未領登記證即載客營業。登錄本案處罰。", "targets": {"subject": "駕駛人", "sanction": "罰鍰"}},
  {"title": "低於最低速限", "ids": [753], "scene": "行車順暢，車輛無故低於牌面標示的最低速限。為當事人開單。", "targets": {"subject": "駕駛人", "sanction": "罰鍰"}},
  {"title": "未避讓校車", "ids": [804], "scene": "駕駛遇校車未依規定禮讓或減速，當場舉發。登錄處罰與記點。", "targets": {"sanction": "罰鍰", "record": "登錄違規記點"}},
  {"title": "超速的現場攔查", "ids": [805], "scene": "駕駛超過路段速限，警方當場攔停舉發。登錄罰則與記點處置。", "targets": {"sanction": "罰鍰", "record": "登錄違規記點"}},
  {"title": "危險物品裝載不合規", "ids": [878], "scene": "駕駛載運危險物品未按規定裝載，經當場舉發。辦理罰則與記點。", "targets": {"sanction": "罰鍰", "record": "登錄違規記點"}},
  {"title": "高速公路路肩違規單", "ids": [359, 959], "scene": "駕駛違反高速公路管制規定，行駛未開放路肩，被當場舉發。辦理罰則與記點。", "targets": {"sanction": "罰鍰", "record": "登錄違規記點"}}
);
caseFiles.push(
  {"title": "無照酒駕致傷的移送單", "ids": [72, 79], "scene": "駕駛無照且酒後駕車致人受傷，案情已符合應負刑責的條件。登錄移送及題庫規定的加重幅度。", "targets": {"criminal": "移送", "adjust": "加重至二分之一"}},
  {"title": "穿越道未讓行致死", "ids": [470,457], "scene": "駕駛未讓行人通過而造成死亡，已確認須負刑責。分別辦理行政與刑事案件。", "targets": {"sanction": "罰鍰", "license": "吊銷", "criminal": "移送", "adjust": "加重至二分之一"}},
  {"title": "疏忽肇事的三份紀錄", "ids": [286], "scene": "因駕駛過失致人傷亡，行政違規單另行建檔。安排刑事部分與被害方損害賠償紀錄。", "targets": {"criminal": "移送", "civil": "登錄損害賠償"}},
  {"title": "快車道事故的司法註記", "ids": [369], "scene": "汽車已依規定在快車道上行駛，慢車擅自進入致人受傷，本案駕駛依法仍應負刑責。填寫移送及量刑註記。", "targets": {"criminal": "移送", "adjust": "減輕其刑"}},
  {"title": "出勤前校正呼氣檢測器", "ids": [85], "scene": "將設備設定為達到法定呼氣酒精濃度門檻即亮禁止駕車提示。單位為每公升毫克。", "targets": {"threshold": 0.15}},
  {"title": "未獲允讓即強行超車", "ids": [228], "scene": "前車尚未允讓，後車直接強行超越。依題庫辦理行政裁處。", "targets": {"subject": "駕駛人", "sanction": "罰鍰"}},
  {"title": "不讓救護車造成死傷", "ids": [244], "scene": "比對卷內前案：未讓執勤救護車而未肇事罰鍰範圍為六千至三萬。本案未讓且造成死傷，登錄此次加重罰鍰範圍、駕照及號牌處分。", "targets": {"minimum": 10000, "maximum": 100000, "license": "吊銷", "plate": "吊銷"}},
  {"title": "重新考驗班的課表", "ids": [258], "scene": "申請人已符合題庫所述重新申請考驗的條件，為汽車班建立完整講習課表。", "targets": {"trainingDays": 2.5, "hours": 18}},
  {"title": "重大傷亡事故逃逸", "ids": [282, 327], "scene": "事故致人重傷，駕駛未即時處理而逃逸。本案行政處分與日後申請資格分欄登記。", "targets": {"license": "吊銷", "retest": "終身不得再考領", "appeal": "條件與期間符合後辦理"}},
  {"title": "抗拒交通稽查致傷", "ids": [289], "scene": "駕駛抗拒依法執行的交通稽查並造成傷害，請分別登錄處分、禁考與例外再申請條件。", "targets": {"sanction": "罰鍰", "license": "吊銷", "retest": "終身不得再考領", "appeal": "條件與期間符合後辦理"}},
  {"title": "職業駕照審驗補辦", "ids": [333], "scene": "駕駛因出國未能按時辦理職業駕照審驗，已備妥原照及有關證明。設定自回國日起的補辦期限。", "targets": {"months": 6}},
  {"title": "查獲委託代考", "ids": [336], "scene": "處理託人代考者本人。取消或保留本次考試、處理已取得的駕照，並登錄自查獲日起的禁考期限。", "targets": {"exam": "取消", "licenseRecord": "註銷", "banYears": 5}},
  {"title": "巷道廢車逾期未清", "ids": [363], "scene": "占道廢車已通知車主限期處理，屆期仍未清理。登錄後續移置保管單位與費用對象。", "targets": {"authority": "環保機關", "vehicle": "移置保管", "payer": "車主"}},
  {"title": "左轉專用道的箭頭影像", "ids": [506], "scene": "只有直行、右轉綠箭頭亮，駕駛卻從左轉專用道左轉。以不依標誌、標線、號誌指示轉彎建檔。", "targets": {"subject": "駕駛人", "sanction": "罰鍰"}},
  {"title": "地磅站的再舉發", "ids": [859, 863], "scene": "貨車過磅超過核定總重量 25%，不能當場卸貨。已舉發責令改正，駕駛仍繼續行駛。登錄計罰方式和後續處理。", "targets": {"fineScale": "按超載程度級距累進", "followOrder": "得連續舉發"}}
);
missions.push(returnHome,interlock,...caseFiles.map(file=>({...file,type:'caseFile',tip:file.scene,lesson:'已完成本案處置，可展開原題核對適用條件與答案。'})));
function caseworkTask(box,m,finish){
  const scene=node('section',undefined,'case-desk'),status=node('p'),actions=node('div',undefined,'row');
  status.setAttribute('role','status');box.append(scene,status,actions);
  const hint=text=>coachTip(status,text);
  hint(m.tip);
  if(m.type==='handover'){
    let booked=false,keys=false,passenger=false;
    const dashboard=node('strong');scene.append(dashboard);
    const update=()=>dashboard.textContent=(booked?'代駕已到場':'車停在餐廳')+'　｜　鑰匙在'+(keys?'代駕':'你')+'手上　｜　你在'+(passenger?'副駕座':'車旁');
    for(const [label,action] of [
      ['預約付費代駕',()=>{booked=true;hint('代駕已抵達。將鑰匙交給代駕，自己坐乘客座。');}],
      ['交付車鑰匙',()=>{if(booked)keys=true;else hint('現場還沒有代駕。先安排清醒的駕駛人。');}],
      ['坐進副駕座',()=>{passenger=true;}],
      ['自己發動車輛',()=>hint('已喝過酒。休息一會兒或自覺清醒，都無法確認適合開車。')],
      ['出發回家',()=>{if(keys&&passenger)finish();else hint('先確認代駕收到鑰匙，而且你已坐進乘客座。');}]
    ])actions.append(button(label,()=>{action();update();}));
    update();return;
  }
  const fields={
    criminal:["刑責移送", ["移送", "無須移送"]],
    civil:["民事部分", ["登錄損害賠償", "無須建檔"]],
    adjust:["刑責加減註記", ["加重至二分之一", "減輕其刑", "無加減註記"]],
    appeal:["重新申請", ["條件與期間符合後辦理", "立即辦理", "不受理任何例外"]],
    exam:["本次考試資格", ["取消", "保留"]],
    licenseRecord:["已領駕照登記", ["註銷", "保留"]],
    threshold:["呼氣酒精濃度禁駕門檻", "mg/L"],
    trainingDays:["排課天數", "天"],
    followOrder:["後續處理", ["得連續舉發", "撤銷本案"]],
    fineScale:["金額計算", ["按超載程度級距累進", "一律固定金額"]],
    authority:["移置單位", ["環保機關", "道路養護單位"]],
    excess:['超出速限','km/h'],record:['記點處置',['登錄違規記點','免登錄']],sanction:['處罰種類',['罰鍰','勸導']],driving:['車輛通行',['放行','禁止行駛']],repeatHours:['再次舉發間隔須逾','小時'],
    defendant:['被告',['原處分機關','車主','保險公司']],court:['受理法院',['高等行政法院地方行政訴訟庭','地方法院民事庭']],publish:['公告項目',['免公告','公布姓名']],retest:['考領限制',['免限制','終身不得再考領']],lookback:['累犯回溯期間','年'],increment:['後續每次加罰','元'],bikeMin:['機車罰鍰下限','元'],bikeMax:['機車罰鍰上限','元'],
    substitution:['罰鍰易處扣照申請',['准予替代','不准替代']],banYears:['重新考領限制期間','年'],licenseMonths:['駕照吊扣期間','個月'],minMonths:['駕照吊扣下限','個月'],maxMonths:['駕照吊扣上限','個月'],
    subject:['處分對象',['駕駛人','汽車所有人','乘客','車主與駕駛人']],training:['排課',['矯正防制班','初領駕照講習']],noise:['違規喇叭',['發還','沒入']],age:['年齡上限','歲'],weighOrder:['後續作業',['放行','強制過磅']],months:['辦理期限','個月'],days:['送件期限','日'],hours:['訓練總時數','小時'],years:['審驗週期','年'],
    points:['違規點數','點'],count:['次數','次'],office:['受理單位',['車輛行車事故鑑定會','覆議機關','保險公司']],
    payer:['費用負擔',['駕駛人','車主','公費支應']],fine:['開單金額','元'],minimum:['罰鍰下限','元'],maximum:['罰鍰上限','元'],
    fromYears:['駕照吊扣下限','年'],toYears:['駕照吊扣上限','年'],plateYears:['車牌吊扣期限','年'],plateMonths:['車牌吊扣期限','個月'],
    license:['駕駛執照',['發還','吊扣','吊銷']],plate:['車輛號牌',['發還','扣繳','吊銷']],vehicle:['車輛',['放行','移置保管','沒入']],course:['通知駕駛參加',['免參加','道路交通安全講習']],
    equipment:['車輛配備',['一般點火開關','酒精鎖']],duration:['限制期間','個月']};
  const lock=m.type==='interlock';
  const targets=lock?{equipment:'酒精鎖',duration:12}:m.targets;
  const inputs={},entries={};
  for(const key of Object.keys(targets)){
    const [name,unit]=fields[key],label=node('label',name);
    let control;
    if(Array.isArray(unit)){
      control=node('select');control.append(new Option('尚未處理',''),...unit.map(v=>new Option(v,v)));
    }else{
      const entry=numericEntry(name,unit,['threshold','trainingDays'].includes(key)?'decimal':'numeric');
      entries[key]=entry;inputs[key]=entry.input;scene.append(entry.group);continue;
    }
    inputs[key]=control;label.append(control);
    scene.append(label);
  }
  let measured=false;
  if(lock){
    const display=node('output','酒精鎖　尚未測量');scene.append(display);
    actions.append(button('本人吹氣檢測',()=>{
      if(inputs.equipment.value!=='酒精鎖'){hint('車上尚未配置酒精鎖。請先完成配備。');return;}
      measured=true;display.textContent='本次模擬檢測　0.00 mg/L';
    }));
    inputs.equipment.addEventListener('change',()=>{measured=false;display.textContent='酒精鎖　尚未測量';});
  }
  actions.append(button(lock?'發動車輛':'核發案件文件',()=>{
    for(const [key,wanted] of Object.entries(targets)){
      const value=inputs[key].value;
      if(value!==''&&(entries[key]?entries[key].value():value)===wanted)continue;
      hint(fields[key][0]+'尚未辦妥。'+(value===''?'請完成這一欄。':'本案應登錄「'+wanted+(typeof fields[key][1]==='string'?fields[key][1]:'')+'」。'));
      entries[key]?.mark(value.trim()?'請核對'+fields[key][0]+'。':'請填寫'+fields[key][0]+'。');
      inputs[key].focus();return;
    }
    if(lock&&!measured){hint('點火仍鎖定。駕駛本人先做啟動前檢測。');return;}
    finish();
  }));
}

// Release one batch of applications at a time. Edge cases appear together so
// changing a threshold or exempting everyone cannot accidentally pass a case.
const registryRounds=[
  ['酒測後的同車名冊',[18,26,35],'針對本次紀錄建立應受處分的同車乘客名冊。各人均無其他特殊原因。','列入處分',[
    ['自用小客車，駕駛吐氣 0.25 mg/L。',[['17 歲乘客',false],['18 歲乘客',true],['69 歲乘客',true],['70 歲乘客',false]]],
    ['同時收到兩件紀錄。兩車駕駛血液酒精濃度均為 0.06%。',[['甲車・小客車 40 歲乘客',true],['乙車・公車 40 歲乘客',false],['甲車・小客車 71 歲乘客',false]]]
  ]],
  ['小客車報考收件日',[334,335],'其他條件均已合格。依申請項目及實際經歷，把今天可報考的人排入名單。','排入考場',[
    ['普通小型車考驗',[['學習駕駛 2 個月又 29 天',false],['學習駕駛滿 3 個月',true],['學習駕駛滿 4 個月',true]]],
    ['職業小型車考驗',[['僅有學習駕駛經歷 5 個月',false],['僅有學習駕駛經歷 6 個月',true],['持小型車普通駕照滿 3 個月',true],['僅持普通駕照 2 個月，學習經歷不足 6 個月',false]]]
  ]],
  ['考場成績交接',[266,298],'依本次考試分數登錄通過名單，分開結算筆試和路考。','登錄及格',[
    ['交通規則筆試',[['甲　84 分',false],['乙　85 分',true],['丙　90 分',true]]],
    ['路考',[['甲　70 分',true],['乙　69 分',false],['丙　82 分',true]]]
  ]],
  ['車隊接班派哪部車',[174,175,225,253],'依駕照核發時間和種類指派車輛。以下駕駛均無其他駕照。','准予派車',[
    ['持 112 年 6 月 30 日新考領的大貨車駕照。',[['自用小型車',true],['大貨車',true],['輕型機車',false]]],
    ['96 年 2 月以後由大貨車直接晉級取得聯結車駕照，未考大客車。',[['聯結車',true],['大貨車',true],['大客車',false]]]
  ]],
  ['高齡職業小型車的年度排班',[226,255],'小型車職業駕駛人申辦延長時，逐件核對年齡、前一年駕照處分與健康證明。','核發一年延長',[
    ['以下均剛滿 68 歲，體檢合格。',[['無吊扣紀錄，通過認知功能測驗',true],['無吊扣紀錄，檢附無失智症證明',true],['前一年被吊扣過駕照，通過認知測驗',false],['無吊扣紀錄，尚無認知測驗或診斷證明',false]]],
    ['兩人均體檢合格、通過認知測驗，且前一年無吊扣紀錄。',[['剛滿 69 歲，申請延長至 70 歲',true],['剛滿 70 歲，申請再延長至 71 歲',false]]]
  ]],
  ['學習駕駛的路線核派',[288,304,331,401,402],'依主管機關核定路線與時段、證照及陪同人員，選出可實施的外出練習。','列入出車單',[
    ['公路或市區道路主管機關僅核准 A 線，上午 9 至 11 時。小型車學員持相符學習證。',[['A 線 09:30，有合格教練陪同',true],['A 線 13:00，有合格教練陪同',false],['B 線 10:00，有合格教練陪同',false],['A 線 10:00，單獨上路',false]]],
    ['均於核准時段及路線，有合格教練陪同。',[['小型車學習證，練習小型車',true],['只有小型車學習證，改練大貨車',false],['有小型車駕照及大貨車學習證，練習大貨車',true]]]
  ]]
];
registryRounds.push(
  ['重機路線派車台',[223,267,280,413],'依題庫情境，假設指定路段與時段已公告開放。請核對排氣量、駕照及路線公告，放行符合全部條件的任務。','核准派車',[
    ['車輛要使用題目所設的已公告路段，駕駛資格都齊全。',[['549 c.c.，公告時段',false],['550 c.c.，公告時段',true],['600 c.c.，公告以外時段',false],['650 c.c.，改走未公告路段',false]]],
    ['同一部 600 c.c. 車、公告時段與路段。',[['相應大型重機駕照 11 個月，另持小型車駕照',false],['相應大型重機駕照滿 1 年，另持小型車駕照',true],['相應大型重機駕照 3 年，無小型車以上駕照',false]]]
  ]],
  ['車隊裝備採購單',[872,1035],'逐張核發本批車隊的設備工單。依車種確認哪些車需要本次作業。','送進工位',[
    ['車尾加漆本車牌照號碼。',[['大貨車',true],['小貨車',true],['自用小客車',false],['大客車',false]]],
    ['依本題車種安裝防止捲入裝置。',[['拖車',true],['大貨車',true],['3.5 公噸以下小貨車',false],['大客車',false]]]
  ]],
  ['接駁單的座位總數',[218,1030],'僅能派小客車。請把可承接本次訂單、含駕駛在內最多九座的客車列入。','核派接駁',[
    ['接送八位乘客，另有一位駕駛。',[['八個乘客座位，加駕駛座',true],['七個乘客座位，加駕駛座',false],['九個乘客座位，加駕駛座',false]]],
    ['接送四位乘客，另有一位駕駛。',[['含駕駛在內共五座',true],['含駕駛在內共九座',true],['含駕駛在內共十座',false]]]
  ]],
  ['講習班的兩本名冊',[451,454],'依題庫指定的 115 年新制，按車種、職業及具體違規紀錄辦理講習通知。','寄出通知',[
    ['就一年內闖紅燈次數，排定矯正防制班。',[['自用小客車駕駛，2 次',false],['營業大貨車職業駕駛，2 次',true],['一般機車駕駛，3 次',true]]],
    ['就下列營業大型車職業駕駛案件，列出題庫指定的道安講習對象。',[['無號誌路口，未依路權行駛',true],['未設行車管制號誌的行人穿越道前，未依規定減速',true],['學校前依規定減速，無違規',false]]]
  ]],
  ['車隊號牌交車核對',[281,348],'將可合法依工單出車的車輛放行。逐一核對號牌與用途。','交付車鑰匙',[
    ['四輛車均準備使用道路。',[['車號與行照相符，懸掛原牌',true],['車牌拆自同車主的另一部車',false],['將號牌文字自行改過',false],['自行製作的仿牌',false]]],
    ['甲領有臨時牌照，乙有正常營業牌照及營運資格。',[['甲於許可時段及路線內作核准的移車',true],['甲沿途收費載貨',false],['甲順路收費載客',false],['乙依合法營運條件載客',true]]]
  ]]
);
registryRounds.push(
  ["考驗報名窗口的證明文件", [69, 337, 256, 287], "檢查各人的證明與考領限制。其他資格均符合題庫條件。", "受理報名", [["先處理有體檢紀錄的申請人。", [["現有酒精成癮情形", false], ["癲癇患者持醫院醫師最近二年以上未發作診斷證明", true], ["麻醉藥品成癮中", false], ["體檢合格，持醫師戒癮證明", true]]], ["改核對監理紀錄。", [["原無照，現仍在所定最長吊扣期間內", false], ["終身不得考領處分後已符合再考條件且限制期間屆滿，已完成應有程序", true], ["原無照，雖繳清罰款但所定最長吊扣期間未過", false]]]]],
  ["接班車隊的派車簿", [236, 178, 340], "依據車種、准駕資格、核定座位及道路條件派車。", "發派車單", [["今日需派一部大貨車；三人都只持列出的駕照。", [["甲：合格大客車駕照", true], ["乙：普通小型車駕照", false], ["丙：大貨車駕照", true]]], ["派自小客車上國道；其餘車況及駕駛資格均合規。", [["1,200 c.c. 五座，含駕駛五人", true], ["1,000 c.c. 四座，含駕駛五人", false], ["1,000 c.c. 四座，含駕駛四人", true]]]]],
  ["前擋隔熱紙的入庫量測", [158], "民國 115 年 2 月 28 日起新登檢領照的自用小客車。核對貼膜前擋的可見光透過率。", "簽收入庫", [["第一批車的實測值。", [["甲車．69%", false], ["乙車．70%", true], ["丙車．75%", true]]], ["第二批車已改貼，依複測單放行。", [["丁車．由 65% 升到 68%", false], ["戊車．由 68% 升到 71%", true]]]]],
  ["准許進場的車輛與行人", [271, 275, 719], "依入口牌面與當前勤務，逐批放行。", "登錄名單", [["禁止四輪以上汽車進入。", [["普通重型機車", true], ["小客車", false], ["四輪貨車", false]]], ["禁止任何車輛進入；有勤務證明的消防車正緊急救災。", [["步行通過的行人", true], ["一般自行車騎乘通過", false], ["執行緊急任務的消防車", true], ["無勤務機車", false]]], ["改掛「禁止通行」，下列均無緊急任務；僅將須攔下的人車列入管制名單。", [["行人", true], ["自行車", true], ["小客車", true]]]]],
  ["連續舉發的行車時間軸", [365, 376, 1036], "將符合本題條件的證據送交舉發。除標明隧道外，均在一般道路。", "送出證據", [["第一次超速後再測得超速，核對地點、時間和路口。", [["相距 6 公里／4 分鐘／無路口", true], ["相距 3 公里／5 分鐘／無路口", false], ["相距 4 公里／6 分鐘／無路口", true], ["相距 2 公里／4 分鐘／經過一個路口", true]]], ["審核科學儀器紀錄可逕行舉發的違規。", [["影像顯示行駛未開放路肩", true], ["儀器與影像確認未保持安全距離", true], ["僅拍到車輛依限速在主線行駛", false]]]]],
  ["號牌異動前的結清清單", [366, 379], "核對通知單送達日及違規款項狀態。", "受理這批文件", [["依題庫條件，送交可在指定處所不經裁決逕繳的案件。", [["收到通知第 12 日", true], ["收到通知第 30 日", true], ["收到通知第 35 日", false]]], ["過戶及換發證照的其他文件都備齊了，哪些可受理？", [["甲車過戶，全部違規罰鍰已結清", true], ["乙換駕照，尚有未結違規罰鍰", false], ["丙車復駛，未結罰鍰剛已繳清", true]]]]],
  ["緊急車隊勤務簿", [238, 257, 290, 409, 501], "按任務狀態核准可執行的路線與勤務。", "核准勤務", [["消防車正出勤救災，確認安全後需要下列安排。", [["依實際需要使用內側車道", true], ["依實際需要使用外側車道", true], ["為救災需要在現場停車", true]]], ["逐項核准速度與路口安排。", [["緊急任務中按需要及安全條件運用緊急車速度例外", true], ["勤務結束返隊仍以緊急速度趕回", false], ["勤務結束依一般速限返隊", true], ["未執行勤務未鳴警號的救護車逕闖紅燈", false]]]]],
  ["公告開放路段的重機行前檢查", [234, 764, 840], "題庫情境設定車種、路段與時段均已公告開放。核准合規的行駛安排。", "核准出發", [["三輛車都在白天進入已開放的快速公路。", [["單人、全天開頭燈、合格安全帽", true], ["白天關頭燈，進隧道才開", false], ["附載一名乘客", false]]], ["同一車道有前後兩輛車。", [["維持前後次序", true], ["騎到前車側方並行", false], ["從同一車道內的空隙超車", false]]]]]
);
registryRounds.push(['兩年未發作證明的報名單',[264],'依題庫條件核對駕照種類與醫師證明。其他報考資格均已具備。','受理報名',[
  ['醫師開具最近兩年以上未發作診斷證明，為這位申請人受理可考類別。',[['機車駕照',true],['普通小型車駕照',true],['職業大客車駕照',false]]],
  ['兩位申請人都要報考普通小型車。',[['甲持醫師開具的最近三年未發作診斷證明',true],['乙只有本人聲明',false]]]
]]);
for(const [title,ids,tip,action,rounds] of registryRounds)missions.push({title,type:'registryDesk',ids,tip,action,rounds,lesson:'已依個案條件完成各批名單，可展開原題核對。'});
function registryDesk(box,m,finish){
  const caption=node('strong'),list=node('div',undefined,'dispatch-board'),hint=node('p'),send=button('核定本批名單',submit);
  hint.setAttribute('role','status');box.append(caption,list,send,hint);
  let index=0;const selected=new Set();
  function show(){
    selected.clear();list.replaceChildren();caption.textContent=(index+1)+' / '+m.rounds.length+'　'+m.rounds[index][0];
    const entries=m.rounds[index][1].map(([label],i)=>({label,i}));
    for(let end=entries.length-1;end>0;end--){const j=Math.floor(Math.random()*(end+1));[entries[end],entries[j]]=[entries[j],entries[end]];}
    for(const {label,i} of entries){
      const b=button(label,()=>{
        if(selected.has(i))selected.delete(i);else selected.add(i);
        b.setAttribute('aria-pressed',String(selected.has(i)));b.textContent=label+(selected.has(i)?'　✓ '+m.action:'');
      });b.setAttribute('aria-pressed','false');list.append(b);
    }
    coachTip(hint,m.tip);
  }
  function submit(){
    const records=m.rounds[index][1];
    const bad=records.findIndex(([,eligible],i)=>selected.has(i)!==eligible);
    if(bad!==-1){coachTip(hint,'請覆核「'+records[bad][0]+'」的條件，再核定這一批。');return;}
    if(++index===m.rounds.length)finish();else show();
  }
  show();
}
