# 三大醫療AI中心 作業系統（純 HTML 展示版）

以既有「負責任AI治理平台」（React 版）為基礎，改寫為純 HTML / Vanilla JS，並擴充為衛福部「三大醫療AI中心」制度下的三套完全切割的作業系統。

## 線上展示

已部署於 GitHub Pages，免安裝即可瀏覽：

**https://pwc-jack.github.io/ai_governance_three_in_one/**

| 入口 | 網址 |
|------|------|
| 三大中心入口 | https://pwc-jack.github.io/ai_governance_three_in_one/ |
| 臨床AI取證驗證中心 | https://pwc-jack.github.io/ai_governance_three_in_one/certification-center/ |
| 負責任AI執行中心 | https://pwc-jack.github.io/ai_governance_three_in_one/execution-center/ |
| AI影響性研究中心 | https://pwc-jack.github.io/ai_governance_three_in_one/impact-center/ |

登入帳號見下方「角色與示範帳號」。所有操作只寫入你自己瀏覽器的 localStorage，不會影響其他使用者；要回到初始狀態，請在入口頁按「重置示範資料」。

## 本機開啟

三個中心皆為靜態網頁，不需要 Node.js。建議以本機 HTTP 伺服器開啟（跨中心同步以瀏覽器 localStorage 模擬，同一來源才會互通）：

```bash
git clone https://github.com/Pwc-Jack/ai_governance_three_in_one.git
cd ai_governance_three_in_one
python3 -m http.server 8765
# 瀏覽器開啟 http://localhost:8765/
```

也可直接雙擊 `index.html` 以 `file://` 開啟；Tailwind 與 lucide 圖示由 CDN 載入，需要網路連線。

## 部署

GitHub Pages 直接從 `main` 分支的根目錄發布，沒有建置步驟：推送到 `main` 後約一分鐘內線上版本就會更新。根目錄的 `.nojekyll` 用來關閉 Jekyll 處理，讓檔案原樣發布。

## 目錄結構

```
ai_governance_three_in_one/
├── index.html                 三大中心入口（含三關卡流程圖、重置示範資料）
├── .nojekyll                  關閉 GitHub Pages 的 Jekyll 處理
├── assets/pwc-logo.png
├── shared/
│   ├── base.css               共用樣式（card / btn / badge / 流程動畫 / 列印）
│   ├── core.js                共用框架：UI 元件、SVG 圖表、hash 路由、登入權限、localStorage 狀態與跨中心橋接
│   └── admin.js               共用「系統管理」模組（用戶管理、權限設定、系統設定、審計追蹤）與獨立的「稽核報告」頁（歷次報告清單、產出整個中心的稽核報告）
├── certification-center/      1. 臨床AI取證驗證中心（上市前）
│   ├── index.html · data.js · app.js · pages-ops.js
├── execution-center/          2. 負責任AI執行中心（落地時）＝既有平台之 HTML 版
│   ├── index.html · data.js（由 src/data/mockData.js 轉換）· app.js
│   ├── pages-catalog.js       資源清冊（模型清冊 / 資料清冊）、審查作業（獨立頁）、納管申請表單、模型文件化
│   ├── pages-validation.js    模型驗證（模型指標 / 上架放行 / 外部驗證）
│   ├── pages-monitoring.js    模型監控（Data Drift / 呼叫紀錄 / 使用者回饋 / 可解釋性 / 執行結果紀錄）＋ LLM 監控
│   ├── pages-risk.js          風險評估（風險評估表 / 風險評估矩陣 / AI風險判斷）
│   └── pages-admin.js         系統管理與稽核報告內容
├── impact-center/             3. AI影響性研究中心（上市後）
│   ├── index.html · data.js · app.js · pages-ops.js
├── 兩中心功能規劃_四角色.md     取證驗證中心與影響性研究中心的四角色功能規劃
├── 圖2v2_納管申請與審核流程.drawio              負責任AI執行中心納管流程圖
├── 圖3_臨床AI取證驗證申請與審核流程.drawio · .png   取證驗證中心流程圖
└── 圖4_AI影響性研究申請與審核流程.drawio · .png     影響性研究中心流程圖
```

## 三個中心

| 中心 | 關卡 | 主要功能 |
|------|------|----------|
| 臨床AI取證驗證中心 | 上市前（回溯性驗證） | **同一頁面所有角色版面一致，只依權限過濾資料**：首頁（含「提交驗證申請」按鈕）與案件總覽對廠商與院內人員長得一樣，廠商只看得到本公司案件；廠商另有我的申請、通知、補件重新送審、簽署後下載報告；醫院操作人員另有審查作業（含待收件）、驗證作業；醫院管理人員另有待核決、稽核報告。受理收件與環節推進皆有確認視窗；審查會議排會與決議在案件頁內操作；系統管理人員（系統首頁、系統管理）。每一環節分「操作人員整理 → 管理人員核定」兩步，案件頁依角色遮蔽分頁與欄位 |
| 負責任AI執行中心 | 落地時 | 首頁生命週期流程圖、資源清冊、審查作業、模型驗證、模型監控、風險評估、稽核報告、系統管理（用戶／權限／設定／審計追蹤）。審查作業可看到來自影響性研究中心的跨中心送審案件 |
| AI影響性研究中心 | 上市後（RCT + HTA） | **同一頁面所有角色版面一致，只依權限過濾資料**：首頁（含「提交試驗申請」按鈕，申請表含負責任 AI 納管申請內容，送出後鎖定）與案件總覽對廠商與院內人員長得一樣，廠商只看得到本公司 AI 參與之試驗；廠商另有我的申請、通知、HTA 決議後的報告摘要；醫院操作人員（主持人申請與不良事件通報、研究協調師收件／形式審查整理／IRB 送件／負責任AI同步送審／試驗登錄／收案／HTA 報告彙整、統計師期中分析／資料鎖定／結局分析、衛經分析師衛生經濟分析）；醫院管理人員（主任核定／確認執行中心核准／核准立案／DSMB 決議／簽署 HTA；IRB 委員專屬「IRB 待審」工作台；不良事件與 DSMB 於案件頁「安全性」分頁處理）；系統管理人員 |

## 跨中心同步

- 影響性研究中心審查時，「負責任AI同步審查」會以來源「影響性研究中心」在負責任AI執行中心建立納管申請（`審查作業`）。執行中心核准後，影響性研究中心才可「核准立案」。
- 取證驗證中心僅以歷史資料驗證效能，模型不進入臨床環境，因此不納入負責任AI執行中心管理範圍，兩者之間沒有資料同步。
- 同步資料存於 `localStorage` 的 `mai.bridge.intake`；各中心自身狀態以 `mai.exec.*`、`mai.cert.*`、`mai.impact.*` 前綴隔離。入口頁提供「重置示範資料」。

## 角色與示範帳號（每個中心四個）

三個中心的角色一致：**User（廠商）**、**User（院內審查人員）**、**Super User（院內管理人員）**、**Admin（系統管理人員）**。主功能列依層級顯示：User 看到作業功能（廠商僅看得到自己公司的案件與對外資訊）；Super User 另有待核決、稽核報告（可依即時資料產出整個中心的稽核報告）；Admin 看到完整的所有功能（含系統管理）。個人功能（我的申請、我的待辦、通知）放在右上角點擊帳號後的下拉選單。

| 角色 | 取證驗證中心 | 影響性研究中心 | 負責任AI執行中心 |
|---|---|---|---|
| User（廠商） | `vendor / vendor123` | `vendor / vendor123` | `vendor / vendor123` |
| User（院內審查人員） | `reviewer / review123` | `reviewer / review123` | `doctor1 / doctor123` |
| Super User | `super / super123` | `super / super123` | `auditor / audit123` |
| Admin | `admin / admin123` | `admin / admin123` | `admin / admin123` |

所有角色都從首頁按鈕提交申請（主功能列不設申請頁，待收件併入「審查作業」），申請表的檢附文件以檔案上傳；取證驗證中心申請表含中榮「驗證專案申請表」欄位（申請單位資格、醫材商資格、QMS、工作原理、技術特點、取證進度、FDC／NIH／MCT、產品階段、專案需求議題），影響性研究中心申請表亦帶入廠商資格、工作原理與技術特點並同步至負責任AI中心，並在「我的申請」（右上角帳號下拉）或首頁、案件總覽／資源清冊看到自己案件所在環節；負責任AI執行中心的廠商在「我的納管申請」（右上角帳號下拉）以九環節流程看到納管申請從審核到生命週期各階段的進度，首頁與資源清冊與院內人員版面相同、只顯示本公司模型。院內審查人員可執行流程中所有院內作業步驟（收件、整理、評估、擷取、驗證、撰寫報告、收案、分析…）；院內管理人員可執行所有核決步驟（核定、確認、審查會議決議、IRB 審查、DSMB、簽署、結案）。

## 注意

- 所有資料皆為模擬資料，操作（審核、推進、驗證、收案、分析）僅寫入瀏覽器本機儲存。
- 圖表以 SVG 手繪，列印／匯出 PDF 使用瀏覽器列印。
