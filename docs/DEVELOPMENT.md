# 开发与发布

## 本地开发

安装 Node.js 22.14+ 和 npm，直接在源码根目录运行以下命令。PowerShell 若限制脚本，使用 `npm.cmd` 代替 `npm`。

```sh
npm run build
npm run check
npm pack
```

构建仅使用 Node 标准库，无需下载依赖。模块由构建脚本依次合并进同一工厂作用域，顶层使用具名 `export function` 或 `export const`；新增模块须登记在 `scripts/build.mjs` 的模块表中。`client.js` 与 `preview/index.html` 均为生成文件，提交前同步更新。离线播放器可用浏览器直接打开。

| 模块 | 责任 |
| --- | --- |
| `index.js`、`cordis.patch.yml` | Host 空入口与唯一插件行 |
| `src/plugin.js` | 通过 DSH 提供的 React 注册 `shell.overlay` 和 `settings.section`；用原生 dialog 管理焦点，关闭时释放监听 |
| `src/core.js` | 参数归一化、本地日期与播放频率、六段时间线、统一结束逻辑 |
| `src/renderer.js` | 镜头、三维缓冲与自动降分辨率；电影档上限 8294400 像素 |
| `src/foundry.js` | 倒角环件、六个锁爪、三层转子、十二片光圈和凸透镜的索引网格 |
| `src/optics.js` | GLSL ES 3.00 动画、光学窗口、拉丝纹理、接触阴影与色调映射 |
| `src/astral.js`、`src/orbit.js` | 共用星图、交互窗口和常驻壁纸生命周期 |
| `src/hud.js` | 独立 Canvas 层：兼容绘制、火花、镜头光晕、工程标注和问候 |
| `src/audio.js` | 生成金属瞬态、伺服扫频、气动排气、短脉冲混响，销毁时关闭 AudioContext |
| `src/messages.js`、`locale/` | 前者为 DSH 客户端词典，后者为插件管理器元数据 |
| `src/style.css`、`src/player.html` | 覆盖层和主题化设置样式、独立播放器模板 |
| `tests/` | 配置、频率、分镜、文案和分发契约检查 |

## 兼容性与手工验收

以 `@deepseek-ai/dsh` 0.2.2-rc.5 为适配基线。扩展依据为同版本 `@deepseek-ai/dsh-client-ui-layout/src/client/index.ts` 的 `shell.overlay`、`@deepseek-ai/dsh-client-ui-settings/src/client/contract/slots.ts` 的 `settings.section` 和 `@deepseek-ai/dsh-client-locale` 的词典 API。完整版使用 WebGL 2，兼容版使用 Canvas 2D。两者依赖 Canvas 2D、原生 dialog 和可选 Web Audio。

1. 暂停其他启动动画，在真实 DSH 中加载一次，确认退出后能输入文字，切换会话不会重新触发。
2. 进入设置，在两种宿主主题下分别切换光谱，重播，检查宽屏与窄屏排版，按 Esc 和点击测试，确认焦点返回。
3. 测试仅手动、每日、首次和强制减少动态效果。确认重启保留选项。在隐藏页面、禁用插件时检查音频和动画停止。
4. 查看插件管理器中英文标题、图标、详情及客户端控制台。测试结果以实际客户端为准，离线预览与纯逻辑测试不能替代该步骤。

5. 按空格、→、Enter 检查三次声光反馈。逐段超时、跳过、切换主题、关闭壁纸，核对正文可读、鼠标穿透、后台暂停与资源释放。

## GitHub 发布

在 GitHub 新建空仓库（建议名 `dsh-aether`），使用 GitHub Desktop 添加本目录，提交并发布为公开仓库。也可在本目录执行：

```sh
git init -b main
git add .
git commit -m "Release AETHER 3.2.0"
git remote add origin https://github.com/YOUR_ACCOUNT/dsh-aether.git
git push -u origin main
```

替换 `YOUR_ACCOUNT` 为个人或组织账号。保留 `.github` 目录。工作流在推送和拉取请求时检查生成文件并打包。要发布版本，确保 `package.json` 版本与标签匹配并更新变更日志，再执行 `git tag v3.2.0` 和 `git push origin v3.2.0`。标签任务用 GitHub 自带令牌创建 Release 并上传 `.tgz`，不会自动发布到 npm。`release/` 仅保存本地交付副本，Git 默认忽略。
