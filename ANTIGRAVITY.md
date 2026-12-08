# 列國紀元 · 真實大地（教學版鏡像）

## 專案規範
- **用途**：台灣國中歷史教學用即時戰略網頁遊戲（完整鏡像並加上內部資源門禁保護）。
- **門禁安全**：
  - 嚴禁在任何程式碼、HTML、設定檔、文件或 Git 提交日誌中儲存或提及通行金鑰明文。
  - 前端通行驗證採用原生 Web Crypto API（PBKDF2-HMAC-SHA256），由 `gate.js` 統一負責。
- **部署**：GitHub Pages（`yaoshuchin/real-lands`）。
