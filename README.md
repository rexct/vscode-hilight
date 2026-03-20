# TextLog Highlight

一個 Visual Studio Code 擴充套件，可在 `.textlog` 檔案中根據自訂規則對關鍵字或正規表達式進行高亮顯示。

## 功能

- 支援純文字與正規表達式 (Regular Expression) 匹配
- 可自訂前景色、背景色、粗體、斜體等樣式
- 設定變更後即時生效，無需重新載入
- 預設包含 `ERROR`（紅色）、`WARN`（橘色）、`INFO`（綠色）三條規則

## 設定方式

在 VS Code 的 `settings.json` 中加入 `textlogHighlight.rules` 陣列來定義 highlight 規則：

```jsonc
"textlogHighlight.rules": [
    {
        "pattern": "ERROR",
        "color": "#ff0000",
        "backgroundColor": "#ff000030"
    },
    {
        "pattern": "WARN",
        "color": "#ffa500",
        "backgroundColor": "#ffa50030"
    },
    {
        "pattern": "INFO",
        "color": "#00ff00"
    },
    {
        "pattern": "\\d{4}-\\d{2}-\\d{2}",
        "isRegex": true,
        "color": "#66ccff",
        "italic": true
    }
]
```

### 規則屬性

| 屬性 | 類型 | 必填 | 預設值 | 說明 |
|------|------|------|--------|------|
| `pattern` | `string` | 是 | — | 要 highlight 的文字或正規表達式 |
| `isRegex` | `boolean` | 否 | `false` | 設為 `true` 時，`pattern` 會被當作正規表達式處理 |
| `color` | `string` | 否 | — | 前景色，例如 `"#ff0000"` 或 `"red"` |
| `backgroundColor` | `string` | 否 | — | 背景色，例如 `"#ff000030"`（末兩碼為透明度） |
| `bold` | `boolean` | 否 | `false` | 是否以粗體顯示 |
| `italic` | `boolean` | 否 | `false` | 是否以斜體顯示 |

> 若規則未指定任何樣式屬性，將套用預設的黃色半透明背景。

## 開發與建置

```bash
# 安裝相依套件
npm install

# 編譯 TypeScript
npm run compile

# 持續監聽檔案變更並自動編譯
npm run watch
```

## 測試

1. 在 VS Code 中按 `F5` 啟動 **Extension Development Host**
2. 在新開的 VS Code 視窗中打開 `sample.textlog`
3. 即可看到 `ERROR`、`WARN`、`INFO` 等關鍵字以不同顏色高亮顯示

## 專案結構

```
vscode-hilight/
├── package.json          # 擴充套件 manifest 與預設設定
├── tsconfig.json         # TypeScript 編譯設定
├── src/
│   └── extension.ts      # 擴充套件主程式
├── out/                  # 編譯輸出目錄
├── sample.textlog        # 範例測試檔案
└── .vscodeignore         # 打包時忽略的檔案
```
