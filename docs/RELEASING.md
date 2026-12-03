# wmlink 发布配置

本仓库是从 [cc-switch](https://github.com/farion1231/cc-switch) 分叉改造的自营网关接入器。
发版走自建签名 + 自建发布源：应用内更新只认本仓库的 GitHub Releases。

## 已经改好、不需要再动的

- `src-tauri/tauri.conf.json`
  - `identifier` = `com.wmlink.desktop`
  - `updater.endpoints` = `https://github.com/PandaBoby/wmlink/releases/latest/download/latest.json`
  - `updater.pubkey` = 本项目的 minisign 公钥（对应 `.github/workflows/release.yml` 里
    用 `TAURI_SIGNING_PRIVATE_KEY` 签出来的产物）
  - `deep-link.schemes` = `["wmlink", "ccswitch"]`（后者为了不破坏已印在光语纪接入文档里的链接）
- 产物文件名 `wmlink-<version>-<platform>.*`

## 发布前必须在 GitHub 仓库里配的 secrets

`Settings → Secrets and variables → Actions`。缺任何一个，macOS 那条流水线会失败。

| Secret | 用途 | 没有会怎样 |
| --- | --- | --- |
| `TAURI_SIGNING_PRIVATE_KEY` | 更新包签名（**必须**） | 更新包没有 `.sig`，客户端拒收所有更新 |
| `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | 上面那把私钥的密码 | 同上 |
| `APPLE_CERTIFICATE` | macOS Developer ID 证书（base64 p12） | macOS 无法签名公证，用户打开会被 Gatekeeper 拦 |
| `APPLE_CERTIFICATE_PASSWORD` | 证书密码 | 同上 |
| `APPLE_ID` / `APPLE_PASSWORD` / `APPLE_TEAM_ID` | 公证 | 同上 |
| `KEYCHAIN_PASSWORD` | CI 临时钥匙串密码（任意字符串） | 同上 |

### 签名密钥

私钥这次是在本机生成的，**没有**进仓库：

- 私钥：`~/.wmlink-signing/wmlink.key`（密码为空）
- 公钥：已写进 `src-tauri/tauri.conf.json` 的 `updater.pubkey`

把私钥内容（整个文件，一行）填进 `TAURI_SIGNING_PRIVATE_KEY`，
`TAURI_SIGNING_PRIVATE_KEY_PASSWORD` 留空即可。

> **私钥丢了就再也发不出能被老客户端接受的更新**（客户端只认这个公钥）。
> 请立刻把它备份到密码管理器；如果确实丢了，只能重新生成密钥对并让用户手动重装一次。

`APPLE_*` 与 `KEYCHAIN_PASSWORD` 需要你自己的 Apple Developer 账号；没有的话
macOS 产物只能在本地自签，不能对外分发。

## 当前状态（2026-12-03）

| Secret | 状态 |
| --- | --- |
| `TAURI_SIGNING_PRIVATE_KEY` | ✅ 已配（已用本地私钥实际签名并比对 key id，与本仓库 pubkey 一致） |
| `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | ✅ 已配（空值） |
| `APPLE_CERTIFICATE` | ❌ 未配 |
| `APPLE_CERTIFICATE_PASSWORD` | ❌ 未配 |
| `APPLE_ID` / `APPLE_PASSWORD` / `APPLE_TEAM_ID` | ❌ 未配 |
| `KEYCHAIN_PASSWORD` | ❌ 未配 |

**影响**：`APPLE_*` 只作用在 macOS 的两个 job（`runs-on: macos-15`）。缺它们时
**Windows 与 Linux 产物照常产出，macOS 那个 job 会失败**。也就是说现在打 tag 发版，
能拿到 Windows / Linux 安装包，拿不到可对外分发的 macOS 包。

要么补上 Apple 开发者凭据，要么接受 macOS 暂时只本地自签、不随 Release 分发。

## 已知的密钥扫描拦截

推 `main` 时 GitHub 会拦 `src-tauri/src/services/subscription.rs:1375-1376`，
报 "Google OAuth Client ID / Secret"。那是 Google 官方 `gemini-cli` 仓库
（`packages/core/src/code_assist/oauth2.ts:85`）公开的同一串凭据，随客户端分发，
不是私密密钥；代码来自上游 cc-switch。已在仓库的 secret scanning 页面放行一次。
换仓库或重建历史时需要重新放行。

## 检查清单

1. 上面的 secrets 都配好。
2. `src/whats-new/<version>.json` 存在（发 tag 时 CI 会强制检查，缺了直接拒绝发版）。
3. 打 tag：`git tag v4.0.47 && git push origin v4.0.47`（推送需要你明确授权）。
4. 流水线建的是 **prerelease**；确认产物没问题后再手动改成正式发布，
   `releases/latest/download/latest.json` 才会指向它。

## 已经被删掉的上游配置

- `.github/workflows/sync-r2.yml`：把产物镜像到 `dl.ccswitch.io`（上游的 Cloudflare R2），
  我们既没有那个 bucket 也不该往里写。
- `FUNDING.yml`、`CODEOWNERS`、`ISSUE_TEMPLATE/`、`labeler`/`stale`/`schema-version`
  等只服务于上游社区运营的文件。
