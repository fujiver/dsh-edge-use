# dsh-edge-use

让 DeepSeek Harness 通过本机 **Microsoft Edge** 读取、操作和调试已登录的网页。

`dsh-edge-use` 是基于 [`tao1020/dsh-chrome-use`](https://github.com/tao1020/dsh-chrome-use) `0.33.0` 的独立衍生连接器，保留 MIT 许可和原有版权声明。Edge 与 Chrome 同属 Chromium，因此复用经过验证的浏览器控制核心；对外包名、工具、环境变量、默认端口、设置页和扩展均已改成 Edge 专用身份，可以与原来的 `dsh-chrome-use` 同时安装、同时运行。

> 这是本地手动分发的衍生版本，**未上架任何浏览器扩展商店**，也不会自动更新。它不是 Microsoft 或上游项目维护者的官方产品。

## 与 dsh-chrome-use 并行使用

| 项目 | dsh-chrome-use | dsh-edge-use |
|---|---|---|
| DSH 插件包 | `dsh-chrome-use` | `dsh-edge-use` |
| Agent 工具 | `chrome_*` | `edge_*` |
| 运行时技能 | `dsh-chrome-use` | `dsh-edge-use`（原有 `feishu-docs` 技能也随此插件提供） |
| 默认桥接端口 | `18791` | `18793` |
| 状态目录 | `~/.dsh/dsh-chrome-use` | `~/.dsh/dsh-edge-use` |
| 环境变量前缀 | `DSH_CHROME_USE_` | `DSH_EDGE_USE_` |
| 目标浏览器 | Google Chrome | Microsoft Edge |
| 扩展分发 | Chrome 应用商店 | 手动加载本包提供的未打包扩展 |
| 设置页服务 | `chromeUseStatus` | `edgeUseStatus` |

默认端口不同，因此两个插件可以分别服务 Chrome 和 Edge。Edge 浏览器里请只安装本项目的 `dsh-edge-use` 扩展；原 Chrome 版扩展属于另一个扩展身份，不应拿来代替 Edge 包。

## 安装

### 1. DSH 插件

在支持插件管理的 DSH Profile 中安装本项目的插件包（`dsh-edge-use-0.33.0.tgz`），或使用工作区目录 `dsh-edge-use/`。桌面版可以通过「设置 → 插件」安装/检查；Agent 使用 `plugin_manager` 的 `install_bundle`。安装后在插件页应能看到 `dsh-edge-use`，设置页会提供手动安装和配对指引。

### 2. Edge 扩展（手动）

1. 解压 `dsh-edge-use-0.33.0.zip`，得到一个包含 `manifest.json`、`background.js` 等文件的 `dsh-edge-use` 文件夹。也可以直接使用工作区 `dsh-edge-use/dist/extension/`。
2. 在 Microsoft Edge 地址栏打开 `edge://extensions`。
3. 打开左侧/页面的「开发人员模式」。
4. 点击「加载解压缩的扩展」，选择 `dsh-edge-use` 文件夹（内含 `manifest.json` 的那一层）。
5. 在工具栏的扩展菜单里找到 `dsh-edge-use`，按需固定到工具栏，并确认卡片没有红色错误提示。

`dist/extension` 文件夹本身已经是可加载的未打包扩展；`dist/dsh-edge-use-0.33.0.zip` 是包含许可证、隐私说明和 README 的分发包，SHA-256 记录在同名 `.sha256` 文件中。

### 3. 配对

1. 在 DSH 的「设置 → dsh-edge-use」点击「生成配对码」，或者在对话中让 Agent 调用 `edge_pair`。
2. 点击 Edge 工具栏的 `dsh-edge-use` 扩展图标，粘贴 8 位配对码并点击「连接」。配对码包含实际端口（默认 `18793`），有效期为 10 分钟，无需另填端口。
3. 配对成功后设置页会自动变为「已连接 Edge」。重启 Harness 或 Edge 后会自动重连；在扩展弹窗点击「断开全部连接」会停止自动重连，之后可以留空配对码直接点击「连接」。

连接意味着 Harness 可以读取和操作此 Edge Profile 中的所有普通 HTTP(S) 标签页，包括已登录站点。页面文字、截图和调试信息可能发送到你配置的模型服务。详见 [PRIVACY.md](PRIVACY.md)。

## 使用

- 在输入框输入 `@`，选择「Edge 标签页」插入页面引用（形如 `[Edge 标签页 #123] ...`）；发送后对应 `tabId` 会交给 Agent，模型仍需先 `edge_claim` 才能读取或操作。
- 也可以使用 `edge_tabs`、`edge_claim`、`edge_snapshot`、`edge_content`、`edge_click`、`edge_fill`、`edge_screenshot` 等工具；工具名与 `chrome_*` 一一对应，只是前缀改为 `edge_`。
- `edge_status` 返回当前连接、端口、扩展版本、缺失能力和已占用标签页，不读取页面正文。
- `edge_setup` 返回插件自带 `extension/` 目录的绝对路径和手动加载步骤。
- `edge_pair` 生成配对码；`edge_doctor` 用于定位连接、挂载、验证码或页面健康问题。
- 飞书文档/多维表格相关工具也保留，但名称改为 `edge_feishu_*`，使用前请按运行时技能说明明确获得用户授权。

### 可选环境变量

所有原 Chrome 版配置项都有 Edge 对应项，默认值已独立，不需要为了并行而手工改端口：

| 环境变量 | 用途 |
|---|---|
| `DSH_EDGE_USE_PORT` | 显式指定桥接端口；不设置时首次使用 `18793` 并记入 `~/.dsh/dsh-edge-use/port.json`，被占用时不会悄悄换端口 |
| `DSH_EDGE_USE_NAME` | 扩展弹窗中的 Harness 显示名，例如 `Edge-DSH` |
| `DSH_EDGE_USE_BIND_HOST` | 监听的内网地址（必须同时显式设置端口；默认仅 `127.0.0.1`） |
| `DSH_EDGE_USE_PUBLIC_HOST` | 容器/端口转发时对外公布的内网地址，端口须与显式端口一致 |
| `DSH_EDGE_USE_ALLOWED_ACTIONS` | 逗号分隔的允许动作短名（如 `snapshot,tabs,click`），未列出的动作 fail-closed |
| `DSH_EDGE_USE_TOOL_MODE` | 设为 `tiered` 时按需加载工具，默认静态注册全部工具 |
| `DSH_EDGE_USE_AX_RENDER` | 设为 `json` 时快照返回原始 JSON 而不是紧凑表格 |

扩展弹窗还可设置前台/后台模式、关闭标签页前是否确认、空闲标签页自动关闭和高级服务器地址。扩展本身的偏好保存在 Edge 扩展存储中。

## 开发与验证

要求 Node.js 22 或更新版本（开发环境为 Node 24.22.3）。

```powershell
pnpm install --ignore-scripts
node scripts/build-client.mjs
node scripts/check.mjs
node --test --test-isolation=none
node scripts/package.mjs
```

- `src/` 是 DSH Host 与浏览器端设置模块；`extension/` 是 Edge Manifest V3 扩展；`test/` 是单元测试。
- `pnpm run package` / `node scripts/package.mjs` 生成 `dist/extension/`、`dist/dsh-edge-use-0.33.0.zip` 与 `.sha256`，不依赖外部 `zip` 命令。
- `src/client.js` 是由 `src/settings-client.js`、`src/settings-contract.js`、`src/settings-layout.js`、`src/mention.js` 生成的浏览器 bundle；修改这些源文件后运行 `node scripts/build-client.mjs`。
- 本衍生版本没有配置浏览器商店发布流水线；更新扩展是更新插件包后，在 `edge://extensions` 点击该扩展的「重新加载」并重新选择新解压目录。

## 许可与上游

MIT，保留上游 `LICENSE` 版权声明及 `THIRD_PARTY_NOTICES.md` 中的第三方许可。原项目地址：<https://github.com/tao1020/dsh-chrome-use>。
