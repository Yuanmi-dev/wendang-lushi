# 車輛精靈

遊戲車身改用 `refs/fal-concepts/concept-03.png` 的裁切精靈，不再手繪車體。

- `car-body.webp`：去背、去掉輪胎後的車身（輪拱為深色空腔）。朝右。
- `car-wheel.webp`：從概念圖裁下的輪胎與五幅輪圈，可旋轉。
- `car-roof.webp`：車頂區塊，完好時不另畫（已含在車身裡）；斷開後才飛出。

去背使用 fal `fal-ai/birefnet/v2`。輪拱與輪圈精靈在本機由概念圖裁切與清理，以保持與 concept-03 相同的外形與顏色。無商標、無文字。

## 2026-12-18 更新

目前畫面使用 `assets/models/` 內的 Sculta 3D 模型（`.glb` 與 `.sculta` 原始檔）；上面的 2D 車輛精靈只在 3D 載入失敗的後備畫面使用。
