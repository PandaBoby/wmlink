<div align="center">

# wmlink

### Claude Code / Codex / Gemini CLI 一键接入自营 AI 网关

**选一个客户端，贴一次 API Key，就完事了。不用再手改 JSON / TOML / `.env`。**

[![版本](https://img.shields.io/github/v/release/PandaBoby/wmlink?color=blue&label=version)](https://github.com/PandaBoby/wmlink/releases)
[![平台](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey.svg)](https://github.com/PandaBoby/wmlink/releases)
[![Tauri 2](https://img.shields.io/badge/built%20with-Tauri%202-orange.svg)](https://tauri.app/)
[![下载量](https://img.shields.io/github/downloads/PandaBoby/wmlink/total)](https://github.com/PandaBoby/wmlink/releases/latest)

[English](README.md) | 简体中文 | [更新日志](CHANGELOG.md)

### 🌐 两个站点

**[wenming7.cn](https://wenming7.cn)** 面向中国大陆 · **[wenming7.com](https://wenming7.com)** 面向海外

</div>

## wmlink 是什么

wmlink 是**稳明光语纪**的桌面客户端配套工具。我们的网关用**一个 API Key** 打通 30+ 个对话、图像和视频模型——Claude、GPT、Gemini、DeepSeek、GLM、Kimi、MiniMax、Qwen 等，全部走同一个 OpenAI 兼容入口。

问题在于，每个 AI 编程工具都要把这个 Key 写到不同地方：Claude Code 读 `settings.json`，Codex 读 `config.toml` 和 `auth.json`，Gemini CLI 读 `.env`。手写容易出错，而且错得很隐蔽。**wmlink 替你写**：选客户端、贴一次 Key，它把正确的配置写进去并直接切过去。

> **和 [cc-switch](https://github.com/farion1231/cc-switch) 同一套引擎，专注一个网关。** 本项目基于 cc-switch（MIT）分叉。供应商管理、路由、MCP、Skills、会话这些能力都还在——区别是第一屏围绕接入我们自己的网关来组织，并且把我们两个站点做成了内置预设。

## 为什么有两个站点

我们的网关有南北两套独立部署，域名、Key 和计费都不互通：

| | 国内站 | 国际站 |
| --- | --- | --- |
| 站点 | [wenming7.cn](https://wenming7.cn) | [wenming7.com](https://wenming7.com) |
| Codex / OpenAI 兼容 | `https://wenming7.cn/api/v1` | `https://wenming7.com/api/v1` |
| Claude Code | `https://wenming7.cn/api` | `https://wenming7.com/api` |
| Gemini | `https://wenming7.cn/api` | `https://wenming7.com/api` |

**两个站点的 Key 不通用。** 你的账号在哪个站就选哪个。wmlink 默认简体中文界面落国内站、其余语言落国际站，也可以随时切换——两个站点的预设一直都在。

## 下载与安装

### 系统要求

- **Windows**：Windows 10 及以上
- **macOS**：macOS 12 (Monterey) 及以上
- **Linux**：x86_64 或 ARM64，需要 glibc 2.35+ 与 WebKitGTK 4.1，例如 Ubuntu 22.04+、Debian 12+、较新的 Fedora；暂不支持 RHEL / Rocky / Alma 8–9

### Windows 用户

从 [Releases](../../releases) 下载 `wmlink-v{version}-Windows.msi` 安装版，或 `wmlink-v{version}-Windows-Portable.zip` 绿色版。Windows on ARM 请下载 `wmlink-v{version}-Windows-arm64.msi` 或 `wmlink-v{version}-Windows-arm64-Portable.zip`。

### macOS 用户

从 [Releases](../../releases) 下载 `wmlink-v{version}-macOS.dmg`，把 wmlink 拖进「应用程序」。

### Linux 用户

从 [Releases](../../releases) 下载对应架构的 `.AppImage`、`.deb` 或 `.rpm`。

### 从源码构建

需要 Node.js 20+、pnpm、Rust 工具链（版本见 `rust-toolchain.toml`），以及 [Tauri 的平台依赖](https://tauri.app/start/prerequisites/)。

```bash
pnpm install
pnpm tauri build          # 打当前平台的安装包
pnpm tauri dev            # 带热重载的开发窗口
```

## 快速开始

1. **拿一个 API Key** — 登录 [wenming7.cn](https://wenming7.cn)（国内）或 [wenming7.com](https://wenming7.com)（国际），在**个人中心 → API Keys** 创建
2. **打开 wmlink** — 第一屏会列出所有能自动配置的 AI 编程客户端
3. **点 Claude Code / Codex / Gemini CLI 行上的「连接 wmlink」**，把 Key 贴进去
4. **重启客户端** — Claude Code 立即生效；Codex 和 Gemini CLI 需要重开终端或应用
5. **验证** — 随便问一句，或者直接开始写代码。用量会实时出现在网关控制台

再接第二个客户端时会复用你已经输入过的 Key，一台机器上只需要输入一次。

> **说明**：wmlink 不会覆盖客户端原有配置，只改写连接信息——地址、Key 和模型，并且在第一次写入前备份原文件。你自己加的插件、钩子、MCP 服务器和注释都原样保留。

## 功能

### 网关接入

- **一键连接** — Claude Code、Codex、Gemini CLI 在第一屏各有按钮，点了就写入正确配置并切过去
- **幂等** — 重复连接是原地更新已有的网关供应商，不会堆出一堆重复项；客户端始终只指向一处
- **Key 复用** — 第一个客户端输入的 Key 会提供给后面的客户端
- **按语言选站点** — 简体中文默认国内站，其余语言默认国际站
- **钱包条占位** — 第一屏顶部预留了余额条，在网关余额接口接通前显示「未接入」。**不会显示编造的数字。**

### 供应商管理

- **90+ 供应商预设** — 除了我们两个站点，cc-switch 的完整预设目录仍在：AWS Bedrock、NVIDIA NIM、各类社区中转等。同一家的不同套餐和地区会合并成一行
- **只改关键字段** — 切换只替换地址、Key 和模型；插件、钩子、MCP、你自己改的设置和注释都保留。编辑器里能看到切换后配置文件的样子
- **项目** — 把 Claude Code 或 Codex 的一套设置（供应商、MCP、Skills、提示词文件）存成项目，一次性整体切换
- **通用供应商** — 一份配置同时同步到 Claude Code、Codex 和 Gemini CLI
- 拖拽排序、系统托盘切换、导入导出

### 本地路由与故障转移

- **协议转换** — 在 Anthropic Messages、OpenAI Chat Completions、OpenAI Responses 和 Gemini Native 之间转换，于是 Claude Code 能用 OpenAI 格式的供应商，Codex 也能用 Chat Completions 或 Anthropic 供应商
- **自动故障转移** — 按工具配置失败转移队列，请求失败后自动换下一家，配熔断和健康监测
- **整流器** — 自动修补某些上游处理不了的请求，例如 thinking 签名、图片不支持时的回落

### 聚合模式

- **一份模型列表，多个供应商** — 在 Claude Code 或 Codex 页面添加几家供应商，它们的模型会一起出现在客户端自己的模型选择器里，选哪个模型就走哪家
- 这套设计相当程度参考了 [opencodex](https://github.com/lidge-jun/opencodex)，感谢其作者与贡献者

### MCP、提示词与 Skills

- **统一 MCP 面板** — 一处管理所有 MCP 服务器，逐工具选择同步到哪些客户端
- **提示词** — 按工具划分的提示词库，带 Markdown 编辑器；写入前会把文件原有内容存回库里
- **Skills** — 搜索 skills.sh，从 GitHub 仓库或 ZIP 一键安装，自动同步到各工具

### 用量与会话

- **用量看板** — 扫描各工具的本地会话日志，按供应商和模型统计请求数、token、缓存命中率与花费，带趋势图、全年热力图和逐条请求日志
- **会话阅读视图** — 把会话日志解析成结构化内容：正文、思考、工具调用与结果分开显示，每轮工作折叠成一行摘要，支持会话内搜索和 Markdown 导出
- **应用页** — 查看各命令行的版本与安装位置，一键安装、升级或全部升级

### 系统与平台

- **深链接**（`wmlink://`，同时兼容 `ccswitch://`）— 通过链接一键导入供应商、MCP 服务器和提示词
- **云同步** — 通过 WebDAV 或 S3 兼容存储跨设备同步
- 深色 / 浅色 / 跟随系统主题、开机自启、自动更新、原子写入与自动备份
- 界面语言：简体中文、繁体中文、英文、日文、韩文、土耳其文、俄文、德文

## 常见问题

<details>
<summary><strong>wmlink 能一键配置哪些客户端？</strong></summary>

Claude Code、Codex 和 Gemini CLI。这三个在客户端里内置了我们两个站点的预设。

cc-switch 支持的其它客户端（Claude Desktop、Grok Build、OpenCode、OpenClaw、Hermes、Pi、MiniMax Code、Kimi Code、Oh My Pi、CodeBuddy）仍然可以在各自页面完整管理，只是还没有一键盘按钮，需要的话按自定义供应商添加。

</details>

<details>
<summary><strong>我在国内站，但 wmlink 默认选了国际站，怎么换？</strong></summary>

两个站点是供应商列表里两条独立预设，一直都在。打开 Claude Code、Codex 或 Gemini CLI 页面，添加你实际使用的那条预设，填对应站点的 Key 即可。两站 Key 不通用，一站的 Key 在另一站无效。

</details>

<details>
<summary><strong>wmlink 会覆盖我现有的配置吗？</strong></summary>

不会。它只改写连接信息——地址、Key 和模型，并且在第一次写入前备份配置文件。你自己加的插件、钩子、MCP 服务器和注释都不动。如果你已经手动建过指向我们网关的供应商，wmlink 会按站点域名认出那一张并原地更新，不会再插一条。

</details>

<details>
<summary><strong>接完之后需要重启终端吗？</strong></summary>

- **Claude Code**：不用，供应商改动立即生效
- **Codex、Gemini CLI**：重开终端或应用。（Codex 在各个终端间共用一个后台守护进程，所以新开一个 `codex` 不够——要完全退出应用或重启守护进程。）
- **Claude Desktop**：完全退出后重开；如果你用的是「模型映射」，wmlink 要保持运行

</details>

<details>
<summary><strong>我的 API Key 存在哪？</strong></summary>

存在你本机 wmlink 自己的供应商库里，接入后也会写进对应客户端的配置文件——也就是那个客户端本来会存 Key 的地方。不会上传给我们。如果想让某个客户端能单独吊销，建议每个客户端用不同的 Key。

</details>

<details>
<summary><strong>钱包条显示「未接入」，是坏了吗？</strong></summary>

不是，那是占位。网关的余额接口还没接，wmlink 宁可一个数字都不显示，也不编一个。目前请到网关控制台查看余额。

</details>

<details>
<summary><strong>我能用 wmlink 以外的供应商吗？</strong></summary>

能，这正是 cc-switch 的底子在起作用。完整预设目录、自定义端点、本地路由、聚合、MCP、Skills 和会话都还在。想用别家中转或厂商直连，按添加供应商的流程加就行，和 cc-switch 一样。

</details>

## 与 cc-switch 的关系

wmlink 是 Jason Young 的 [cc-switch](https://github.com/farion1231/cc-switch) 的分叉，依 MIT 许可使用。上游是通用的多网关供应商切换器；本分叉保留那套引擎，但把我们自己的网关放到第一位。

- 与我们网关无关的通用功能，报给上游更合适
- 涉及 wmlink 品牌、预设或网关接入的问题，请在本仓库提
- 配置目录、数据库文件名和供应商 ID 沿用原来的 `cc-switch` 命名，这样在两者之间迁移时不会丢数据

## 参与贡献

欢迎提 Issue 和建议。开发环境与提交前检查（typecheck、格式、clippy、测试）见 [CONTRIBUTING.md](CONTRIBUTING.md)。发布相关的签名密钥与 GitHub secrets 配置见 [docs/RELEASING.md](docs/RELEASING.md)。

**技术栈**：Tauri 2 · Rust · React 18 · TypeScript · SQLite

## 许可证

MIT © Jason Young。本分叉沿用原许可证，见 [LICENSE](LICENSE)。
