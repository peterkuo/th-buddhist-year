# th-buddhist-year 接手紀錄

## 專案定位與地區標記
- **產品名稱**：TH Buddhist Year (BE/CE)（中文：泰國佛曆 BE 與西曆換算）
- **Slug / Repo**：`th-buddhist-year` / `peterkuo/th-buddhist-year`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`TH`**（Thailand），公開清單 `webApps` 標記 `data-region="TH"`。
- **語系政策**：產品內文 UI 支援 `th`（泰文）與 `en`（英文），其餘首選語系依規範回退 `en`（轉正前可補齊全 18 語系）；`tools/directory-names.json` 已填齊全部 18 語系簡短在地名稱並註明適用泰國（TH）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 雙導流與品味規範落實
- **作品主頁連結（`id="moreApps"`）**：固定指向 `https://peterkuo.github.io/webApps/`（`target="_blank" rel="noopener noreferrer"`，無參數），僅放於「？」說明彈窗底部（`#feedback` 旁），不放主頁；`offline.html` 已保留並列入 `tools/verify.mjs` 與 `tools/history.mjs` 精確白名單。
- **分享按鈕（`id="share"`）**：依 R053 純個人試算工具分類，放於「？」說明彈窗頂端，守住主頁極簡。
- **極簡視覺與單手操作**：零 emoji 主圖示（採用純淨線條感 SVG）、數字等寬（`tabular-nums`）不抖動、零 CDN、零上傳、手機全部可見按鈕 ≥ 44×44px。

## 預覽編號與離線單檔
- 已執行 `node tools/icons.mjs` 產生雙向曆法圖示（180 / 192 / 512 px）及 `node tools/prepare-preview.mjs` 確認 `v001` 並產出零 CDN 單檔 `offline.html`。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs th-buddhist-year --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs th-buddhist-year
```

## GitHub 儲存庫與待發布狀態（GH 單線解耦）
- **目前狀態**：已完成本機獨立 Git 初始化（`main` 分支）與 `v001 · Beta` 乾淨本機提交，已登記共用庫 Local 清單（`catalog.mjs`）。
- **下一步（待處理）**：**待 GH 發布員統一建倉（`peterkuo/th-buddhist-year`）、推送 `main`、啟用 GitHub Pages、線上驗收並投遞 `directory-queue`（標記 `data-region="TH"` 與 `Beta` 標籤）**。本開發對話依單線解耦規範未執行 `gh repo create` 或 `git push`。
- **預計 Pages 正式網址**：`https://peterkuo.github.io/th-buddhist-year/`

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步建置零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 佛曆/西曆雙向換算、閏年、`1941` 年前提示、7/15/18/20/70 歲里程碑與國民身分證/護照效期邊界測試、`(A)` 類 `th`+`en` 語系回退、18 語 `directory-names.json`、`#moreApps` + `#feedback` 離線白名單、SW 一致性與無孤兒控件檢查）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs th-buddhist-year --strict`：PASS（`0 error(s), 0 warn(s)`）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs th-buddhist-year`（於 `concurrency-gate` 槽位保護下執行）：PASS（`5/5 gates`）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800`、`390x844`、`en`/`th`、12 月份頁籤切換、`?` 彈窗 `#share`/`#moreApps`/`#feedback`、`Reset + Undo`、`file:///.../offline.html`）：PASS（0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px、0 console/page error）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據（2025–2026）：泰國佛曆標準公式 `พ.ศ. = ค.ศ. + 543`（自 พ.ศ. 2484 / 1941 年起固定 1 月 1 日新年）、泰國國民身分證法 B.E. 2554（7–70 歲強制持有、效期 8 年生日到期、到期前 60 天可提前換發、70 歲起終身有效）、泰國民商法第 19 條（20 歲成年 `บรรลุนิติภาวะ` 可獨立申辦 10 年期護照）與國際旅遊 6 個月護照效期規範。

## 已知限制與下一步
- 1941 年（พ.ศ. 2484）前泰國曾以 4 月 1 日為新年（1889–1940）；工具維持現代 `พ.ศ. = ค.ศ. + 543` 主計算並於輸入落於 1941 年前 1–3 月時顯示提醒。
- 待轉正（移除 `Beta`）前須補齊全 18 語系產品內文 UI 翻譯並通過 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T02:51:31.467Z
- **GitHub 儲存庫**：https://github.com/peterkuo/th-buddhist-year（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/th-buddhist-year/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs th-buddhist-year --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
