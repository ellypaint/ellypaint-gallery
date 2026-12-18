# Elly 老師的畫畫教學園地（新版）

手帳拼貼風學員作品網站，舊站 https://ellypaint.github.io/ 不動、只作來源。

- `index.html` / `styles.css` / `app.js`：網站本體
- `artworks.json`：作品資料（名稱、學員、媒材、主題、日期）
- `data.js`：由 `python3 sync_data.py` 從 artworks.json 產生
- `images/artworks/`：作品照片；`images/author.jpg`：老師照片

新增作品：照片放進 `images/artworks/`，在 artworks.json 加一筆，跑 sync_data.py，再上傳。
