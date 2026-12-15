# HSE Engagement Prize Quiz（每月有獎徵答）

網址：https://d9533472.github.io/NMDCHSEQuiz/

| 路徑 | 說明 |
|---|---|
| `index.html` | 每月總覽首頁（本月大卡片 + 歷月列表） |
| `2026-12/index.html` | 各月份測驗頁（資料夾名稱 = 月份代碼） |
| `admin.html` | 共用後台（密碼驗證在後端），可切換月份 |
| `assets/` | NMDC logo、悠遊卡圖片 |

後端：`quiz-gas/`（Apps Script，綁定試算表「HSE每月有獎徵答」）。**含答案，不進公開 repo（已 .gitignore）**。
- 正式部署 ID：`AKfycbz4Z_J1t67l8pzq86fYk0djAGr8cbT0xWp08Jge_hv_rzTt4aT6rTYJaE04NXwryQi-8A`
- 更新：`clasp push -f` → `clasp deploy -i <上面的 ID>`（網址不變）

## 新增一個月份（例如 2027-01）
1. 複製 `2026-12/` 成 `2027-01/`，改裡面的 `QUIZ`、`DEADLINE`、`video.mp4`（替換成該月影片，建議用 ffmpeg 壓到 720p、50MB 內）、`QUESTIONS`、月份與主題文字
2. 後端 `quiz-gas/Code.js` 的 `QUIZZES` 加一筆（name、answers、deadline），部署後端
3. 首頁 `index.html` 的 `MONTHS` 最上面加一筆
4. 後台 `admin.html` 的 `QMETA` 加上該月題目簡稱
5. commit + push
