# HSE 每月有獎徵答

- 前端：`index.html`（GitHub Pages）
- 後端：`quiz-gas/`（Apps Script，綁定試算表「HSE每月有獎徵答」）
  - 正式部署 ID：`AKfycbz4Z_J1t67l8pzq86fYk0djAGr8cbT0xWp08Jge_hv_rzTt4aT6rTYJaE04NXwryQi-8A`
  - 更新：`clasp push -f` → `clasp deploy -i <上面的 ID>`（網址不變）
  - 試算表：https://drive.google.com/open?id=1Jnk7CZs5wQkocZWlQvFPqxI2fTjIaNG8VllA9DLgK-U

## 每月換題
1. `quiz-gas/Code.js`：改 `QUIZ_ID`、`ANSWERS`
2. `index.html`：改 `VIDEO_ID`、`QUESTIONS`、標題文字與規則
3. 部署後端、push 前端
