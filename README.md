# 穩當路試

側視物理路試小遊戲：小心控制油門與煞車，讓還沒完全鎖緊的試作車穩穩開到旗門。衝太猛會翻車，撞擊過大時車頂、貨物或輪軸可能脫落。

- 公開示範：https://yuanmi-dev.github.io/wendang-lushi/
- 儲存庫：https://github.com/Yuanmi-dev/wendang-lushi
- 這是 GitHub Pages 示範站，不是正式官網，也不會部署到 yuanmi.tw。日後預計放到 wantcar.autos 的遊戲站，本資料夾保持自我完整。

本遊戲是每週小遊戲線的第 1 週，預定可玩日為 2026-12-02（週三，Asia/Taipei）。名稱「穩當路試」為原創；曾考慮「還沒鎖緊」「細踏路試」。不是 Drive Mad 的名稱、關卡或美術。

## 怎麼玩

觸控用畫面上的「油門」「煞車」兩顆按鈕：點下去先是輕踩（約四分之一力），按住約 0.6 秒加到滿力，放開約 0.1 秒收掉；按住時上下滑可直接調力度。電腦可用方向鍵或 W／S、A／D，空白鍵也可煞車，同樣會逐漸加力。煞車會把車輪剎住（可停在坡上）。完全停穩後再按一次，或停住後按住約 0.6 秒，才會倒車；倒車時煞車鍵上方會顯示「倒車」。鬆開所有按鍵時有輕微的引擎煞車，但陡坡仍可能緩緩滑下。開始與重開前有 3 秒倒數。

過關依時間給 1～3 顆星；若該關有陶罐，陶罐掉落或摔破會立刻失敗。零件脫落會少一顆星。進度存在瀏覽器 `localStorage`（鍵名 `wendangLushi.v1`）。右上可開關聲音，狀態存在同一存檔的 `muted` 欄位；預設音量較低。

目前 18 關。第 1 關已放慢成教學跑道，新玩家比較不容易一開始就翻車，但油門踩到底仍會衝出跑道。第 13～18 關加入結冰／濕滑低摩擦、定時閘門、活動棧橋、碼頭卸貨、夜間與側風。失敗方式不再只是「過旗門後的懸崖」：全速衝關可能掉進棧橋缺口、衝出碼頭、在冰面上彈飛，或沒停穩卸貨。

## 畫面：Sculta 建模＋動森風 3D（2026-12-18，本機改版，待確認）

- 畫面改由 Three.js（r170）3D 場景繪製，物理、關卡、無限模式、每日挑戰與存檔（`wendangLushi.v1`、`wendangLushi.intro`）完全不變；原本的 2D canvas 只保留為 3D 載入失敗時的後備畫面。
- `render3d.js`：側視略俯視、略斜角的透視相機跟拍原有鏡頭位置；地形由物理地面線往下擠出成 3D 草地／土層帶（冰面、濕地換色），木橋、棧道下加木橋墩；蹺板、木橋、木板、閘門、棧橋、木箱依物理 body 的位置與角度繪製。
- 車輛是以核准樣品小車為基礎改的奶油黃圓潤小車，引擎蓋上有木質小貨斗與陶甕貨物，背景有動森風果樹、小屋、路燈、長椅、信箱與圓丘。模型放在 `assets/models/`。
- 車損在 3D 中以凹陷貼片、車身變髒變暗、冒煙、車頂飛落、保險桿脫落呈現。
- 夜間關改成溫暖的動森夜晚：深藍紫天空、月亮、星星、路燈與車頭燈暖光。
- 介面改為奶油粉彩圓角風格；暫停卡與關卡提示卡改成和結果卡一致的底部滑出面板，不遮中間遊戲畫面。
- `vendor/three.module.min.js`、`vendor/GLTFLoader.js`：自足的 Three.js 與 GLTFLoader（授權見 `vendor/THREE-LICENSE.txt`），以 importmap 相對路徑載入。

## 架構

- `index.html`：繁中介面、全螢幕版面、踏板、選單與靜音按鈕。
- `render3d.js`：Sculta 動森風 3D 渲染層（只讀物理狀態）。
- `assets/models/`：Sculta `.glb` 模型與 `.sculta` 原始檔。
- `game.js`：關卡、物理、繪製、存檔、音效、廣告呼叫點與自動檢查介面 `window.__WENDANG__`。
- `assets/bg/`：可水平平鋪的視差背景（天空、遠景、中景，webp）。
- `assets/audio/`：引擎迴圈、煞車、撞擊、落地、過關與點擊音效，以及一軌配樂迴圈（mp3／ogg）。
- `vendor/planck.min.js`：本機打包的 [planck.js](https://github.com/shakiba/planck.js) 1.5.1（MIT，Box2D 的 JS 移植）。授權見 `vendor/planck.LICENSE.txt`。

固定 60 Hz 模擬（`World.step`，速度迭代 8、位置迭代 3）。重力 9.81 m/s²。車輛有車體、可焊斷的車頂、前後輪的 WheelJoint（扭力、懸吊彈簧與阻尼、地面摩擦）；陶罐在部分關卡是可掉落的獨立剛體。關卡以手刻路段組合：平地、坡、跳台、蹺板、木橋、脆弱棧道、餘弦凹槽與圓丘。畫面含車體精靈與視差背景，並有泥土紋理、草邊、影子高光、粒子與暗角；幀率不足時會自動降低特效。音效用 Web Audio API，第一次點擊後解鎖，廣告期間會暫時靜音。

廣告採 Google Ad Placement API 預埋 `adBreak`／`adConfig`，寫法與白雞跳跳 v0.2 相同。尚無 publisher id；預設 `CFG.ADS_ENABLED` 為關閉。沒有廣告、被擋或回呼失敗時，遊戲會照常進行。

## CFG 重要參數

都寫在 `game.js` 開頭的 `CFG` 物件：

| 參數 | 說明 |
| --- | --- |
| `GRAVITY`、`TICK`、`VEL_IT`、`POS_IT` | 重力與固定步長 |
| `MOTOR_SPEED`、`TORQUE_REAR`／`FRONT`、`BRAKE_TORQUE` | 輪上扭力與煞車 |
| `SPRING_HZ`、`SPRING_ZETA`、`WHEEL_R` | 懸吊與輪徑 |
| `BREAK_PART`、`BREAK_CARGO` | 車頂、貨物的關節反力閾值 |
| `BREAK_WHEEL_IMPACT`、`BREAK_PLANK` | 輪子與木板改看撞擊衝量，避免懸吊彈簧誤拆輪 |
| `COUNTDOWN_S` | 開始與重開前的倒數 |
| `ADS_ENABLED` | 是否啟用廣告呼叫。正式投放前請保持 `false` |
| `ADS_TEST_MODE` | `true` 時加上 `data-adbreak-test="on"`，只顯示測試廣告 |
| `ADS_CLIENT` | 日後填入 `ca-pub-…`。現在請留空 |
| `ADS_INTERSTITIAL_EVERY` | 每完成 N 關（下一關前）插一次 interstitial（預設 3） |

## URL 參數

可組合使用，例如 `?debug=1&fakead=1`。

| 參數 | 說明 |
| --- | --- |
| `debug` | `1` 時顯示座標、速度、幀率與零件數 |
| `fakead` | `1` 時用本機模擬廣告流程，不向 Google 發請求；建議搭配 `debug=1` |
| `ads` | `1` 強制開啟廣告呼叫（仍受測試模式與空的 client 限制）；`0` 強制關閉 |
| `level` | 進入頁面後直接開指定關卡編號 |
| `bot` | `1` 時用內建路點控制器自動開 |

檢查可用瀏覽器主控台：`__WENDANG__.beatAll()`、`__WENDANG__.beatLevel(id)`、`__WENDANG__.challengeAll({ driver: "skilled" | "full" | "neverBrake" | "tap" })`、`__WENDANG__.traceLevel(id, seconds)`、`__WENDANG__.inputLatency()`、`__WENDANG__.adsState()`。熟練 bot 應 18／18 過關且皆為 3 星；full、neverBrake、tap 應全部失敗。

## 部署

1. 先 `git pull --rebase`，再改檔，一般 `git push`，不要 force push。
2. 把本資料夾（`index.html`、`game.js`、`assets/`、`vendor/`、README、run-log）提交到本儲存庫的 `main`。GitHub Pages 由此分支根目錄發布。
3. 不要部署到 yuanmi.tw 或其他正式網域，除非另行決定。
4. 本機預覽可用 `python3 -m http.server 8765`，瀏覽器打開 `http://localhost:8765/`。測試廣告流程請用 `http://localhost:8765/?debug=1&fakead=1`。

要換成正式 AdSense 時：申請並通過 AdSense／H5 遊戲廣告、取得 `ca-pub-` 編號，填入 `CFG.ADS_CLIENT`，將 `ADS_ENABLED` 設為 `true`，並在確定可投放後把 `ADS_TEST_MODE` 改為 `false`（同時不要再輸出 `data-adbreak-test="on"`）。網域要加到 AdSense 網站，且廣告標籤必須與遊戲在同一份文件（若用 iframe 包住遊戲，標籤要放在 iframe 內，並加上 `allow="autoplay"`）。

驗證紀錄見 `run-log.md`。

## 與考照練習場分開（2026-12-15）

- 考照練習場已搬到獨立網站 https://yuanmi-dev.github.io/kaozhao-lianxi/ （儲存庫 `Yuanmi-dev/kaozhao-lianxi`）。
- `license/index.html` 現在只是轉址頁：meta refresh 加上 JavaScript，查詢字串與 # 後面的內容會一起帶過去。原本 `license/` 裡的題庫與程式已移到新儲存庫。
- 穩當路試回到自己的駕駛玩法：18 關（操作教學 3 關＋自由挑戰 15 關），不再有筆試原題、考照題號對應與考照連結。外觀沿用 12/11 的米色樣式，引導流程（單一開始按鈕、可略過的操作說明、失敗後立刻重試）保留。
- 設計規格：`docs/wendang-design-spec.md`。

## 無限模式與每日挑戰

破完第 18 關後解鎖；未解鎖時兩張卡片是灰色，並寫「破完 18 關解鎖」。第 18 關過關後，結算畫面的主要按鈕是「挑戰無限模式」。

- 一次挑戰是一連串隨機路段，每段結尾是旗門，停穩就自動接下一段，失敗這次就結束。成績是通過的段數。
- 難度 d = min(1, n/12)：地形數量 1→5、坡更陡、缺口更寬、旗門區 6.4→4.6，後面加入蹺板、結冰、木橋、定時閘門、活動棧橋、陶罐與夜路。
- 無限模式的最佳段數存在本機。每日挑戰的路段由台北日期產生，同一天所有人相同，記錄今天最佳與連續天數。
- 舊存檔（`wendangLushi.v1`、`wendangLushi.intro`）照常讀取。
- 測試：`__WENDANG__.startEndless()`、`startDaily()`、`beatRun(kind, {driver, seed, date, cap})`、`dailyHash(date)`、`setToday(d)`。
