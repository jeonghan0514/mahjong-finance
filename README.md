# 麻將財務委員會 🀄

奶油白 × 麻將綠個人收支網站。一場牌局結算一次，含牌桌日誌、損益報表、牌友分析、生涯戰績、年度結算圖片、匯入匯出與 Firebase 同步。

## 1. 使用 GitHub Pages
1. 登入 GitHub，建立新的 Repository，例如 `mahjong-finance`。免費 GitHub Pages 通常使用 Public repository；網站程式碼公開，但不得將私人牌局資料、密碼或服務帳戶金鑰放入 repository。
2. 將這個壓縮檔解壓縮，把其中所有檔案上傳至 repository 根目錄（不要上傳包含這些檔案的外層資料夾）。`index.html` 必須位於根目錄。如果圖形介面無法上傳隱藏檔案 `.nojekyll`，也可以上傳其餘檔案。
3. 在 repository 的 Settings → Pages，於 Build and deployment 選擇 Deploy from a branch，再選 main / (root)，Save。
4. 等待 Pages 發布完成，使用 GitHub 提供的網址開啟網站。
5. 目前可先使用本機帳本；只有啟用 Firebase 並登入後，牌局才能跨裝置同步。若曾於其他網址使用本機帳本，請先匯出 JSON 備份再於新網址匯入。

## 2. 建立新的 Firebase 專案
1. 前往 https://console.firebase.google.com/ ，新增獨立專案，不使用原本 SVT 記帳專案。Google Analytics 可依需求選擇是否啟用。
2. 在 Project overview 新增 Web App（</>），取得 Web App 的 firebaseConfig。不要建立或公開服務帳戶金鑰。
3. Authentication → Sign-in method，啟用 Email/Password 登入。
4. Firestore Database → Create database，選擇合適的區域，使用 production mode。
5. Firestore → Rules，將本資料夾中的 `firestore.rules` 內容貼上，按 Publish。這些規則僅允許登入者存取自己的牌局紀錄，其他路徑預設禁止。
6. 在 GitHub 編輯 `firebase-config.js`，將預設的 null 改為 Firebase Web 設定物件，例如 `window.MAHJONG_FIREBASE_CONFIG = {apiKey:"...", projectId:"...", authDomain:"...", appId:"..."};` 。此處僅放公開的 Firebase Web 設定，安全性由 Authentication 和 Firestore Rules 管理。不要把密碼、管理員憑證、服務帳戶金鑰或個人戰績寫進程式碼。也可以直接在網站的系統設定貼上設定，每個裝置分別設定。
7. GitHub Pages 更新後，在網站的「系統設定」建立個人帳號並登入。每個裝置使用同一帳號。若有既存本機紀錄，使用「匯入本機紀錄至雲端」。

## 3. 手機安裝
iPhone 使用 Safari 開啟 GitHub Pages 網址 → 分享 → 加入主畫面。Android Chrome 可從選單選安裝應用程式（如瀏覽器提供）。

## 備份及驗證
- 系統設定支援 JSON 備份與匯入、CSV 匯出。
- 報表依日期和每場已結算金額計算；勝率包含打平場次在分母。
- 每將平均損益僅計入已填寫將數的牌局。
- 新 Firebase 專案設定後應測試登入、儲存戰績、另一裝置登入後同步，再正式使用。
- 目前程式碼及核心統計函式已檢查，尚未對使用者的 Firebase 專案實測。
