<div align="center">

# wmlink

### One-click setup for Claude Code, Codex & Gemini CLI — on our own AI gateway

**Pick a client, paste one API key, done. No hand-editing JSON, TOML or `.env` files ever again.**

[![Version](https://img.shields.io/github/v/release/PandaBoby/wmlink?color=blue&label=version)](https://github.com/PandaBoby/wmlink/releases)
[![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey.svg)](https://github.com/PandaBoby/wmlink/releases)
[![Built with Tauri](https://img.shields.io/badge/built%20with-Tauri%202-orange.svg)](https://tauri.app/)
[![Downloads](https://img.shields.io/github/downloads/PandaBoby/wmlink/total)](https://github.com/PandaBoby/wmlink/releases/latest])

English | [简体中文](README_ZH.md) | [Changelog](CHANGELOG.md)

### 🌐 Two Sites

**[wenming7.cn](https://wenming7.cn)** for mainland China · **[wenming7.com](https://wenming7.com)** for the rest of the world

</div>

## What Is wmlink?

wmlink is the desktop companion for **稳明光语纪 (Wenming)**, our AI model gateway. The gateway gives you one API key for 30+ chat, image and video models — Claude, GPT, Gemini, DeepSeek, GLM, Kimi, MiniMax, Qwen and more — behind a single OpenAI-compatible endpoint.

Every AI coding tool wants that key written somewhere different: Claude Code reads `settings.json`, Codex reads `config.toml` and `auth.json`, Gemini CLI reads `.env`. Getting all of them right by hand is tedious and easy to get subtly wrong. **wmlink does it for you**: pick the client, paste your key once, and it writes the correct configuration and switches to it.

> **Same engine as [cc-switch](https://github.com/farion1231/cc-switch), focused on one gateway.** This project is a fork of cc-switch (MIT). All the provider-management, routing, MCP, Skills and session tooling is still here — the difference is that the first screen is built around connecting our own gateway, and our two sites ship as built-in presets.

## Why Two Sites?

Our gateway runs two independent deployments with separate domains, keys and billing:

| | Mainland China | International |
| --- | --- | --- |
| Site | [wenming7.cn](https://wenming7.cn) | [wenming7.com](https://wenming7.com) |
| Codex / OpenAI-compatible | `https://wenming7.cn/api/v1` | `https://wenming7.com/api/v1` |
| Claude Code | `https://wenming7.cn/api` | `https://wenming7.com/api` |
| Gemini | `https://wenming7.cn/api` | `https://wenming7.com/api` |

**Keys are not interchangeable between the two.** Pick the site where your account lives. wmlink defaults to the mainland site for Simplified Chinese and to the international site otherwise, and you can switch any time — the presets for both are always listed.

## Download & Installation

### System Requirements

- **Windows**: Windows 10 and above
- **macOS**: macOS 12 (Monterey) and above
- **Linux**: x86_64 or ARM64 with glibc 2.35+ and WebKitGTK 4.1 — e.g. Ubuntu 22.04+, Debian 12+, and recent Fedora releases; RHEL / Rocky / Alma 8–9 are not supported yet

### Windows Users

Download the latest `wmlink-v{version}-Windows.msi` installer or `wmlink-v{version}-Windows-Portable.zip` portable version from the [Releases](../../releases) page. On Windows on ARM, download `wmlink-v{version}-Windows-arm64.msi` or `wmlink-v{version}-Windows-arm64-Portable.zip`.

### macOS Users

Download `wmlink-v{version}-macOS.dmg` from the [Releases](../../releases) page and drag wmlink into Applications.

### Linux Users

Download the `.AppImage`, `.deb` or `.rpm` for your architecture from the [Releases](../../releases) page.

### Build From Source

Requires Node.js 20+, pnpm, the Rust toolchain (see `rust-toolchain.toml`) and the [Tauri prerequisites](https://tauri.app/start/prerequisites/) for your platform.

```bash
pnpm install
pnpm tauri build          # installer for your current platform
pnpm tauri dev            # development window with hot reload
```

## Quick Start

1. **Get an API key** — sign in at [wenming7.cn](https://wenming7.cn) (mainland) or [wenming7.com](https://wenming7.com) (international), then create one under **Profile → API Keys**.
2. **Open wmlink** — the first screen lists every AI coding client it can configure.
3. **Click "Connect wmlink"** next to Claude Code, Codex or Gemini CLI and paste your key.
4. **Restart the client** — Claude Code picks the change up immediately; Codex and Gemini CLI need the terminal or app restarted.
5. **Verify** — ask the client who it is, or just start coding. Usage shows up in your gateway console in real time.

Connecting again for a second client reuses the key you already entered, so you type it once per machine.

> **Note**: wmlink keeps each client's existing configuration intact. It rewrites only the connection details — endpoint, key and model — and backs up each config file before its first write. Plugins, hooks, MCP servers and comments you added yourself stay exactly as they were.

## Features

### Gateway Connection

- **One-click connect** — Claude Code, Codex and Gemini CLI each get a button on the first screen that writes the right configuration and switches to it
- **Idempotent** — connecting again updates the existing gateway provider in place instead of piling up duplicates; the client is only ever pointed at one place
- **Key reuse** — the key you paste for the first client is offered for the rest
- **Region-aware defaults** — Simplified Chinese lands on the mainland site, everything else on the international one
- **Wallet placeholder** — a balance strip is reserved at the top of the first screen; it reads "Not connected" until the gateway's balance endpoint is wired up. **It does not show a fabricated number.**

### Provider Management

- **90+ provider presets** — Beyond our two sites, the full cc-switch preset catalogue is still available: AWS Bedrock, NVIDIA NIM, community relays and more. A vendor's different plans and regions are merged into one row
- **Key fields only** — Switching replaces only the endpoint, key and model; plugins, hooks, MCP, settings you added yourself, and comments stay as they are. The editor previews what the config file will look like after switching
- **Projects** — Save a Claude Code or Codex setup (provider, MCP, Skills, prompt files) as a project and switch the whole thing at once
- **Universal providers** — One config syncs to Claude Code, Codex and Gemini CLI
- Drag-and-drop sorting, system tray switching, import/export

### Local Routing & Failover

- **API format conversion** — Converts between Anthropic Messages, OpenAI Chat Completions, OpenAI Responses and Gemini Native, so Claude Code can use OpenAI-format providers and Codex can use Chat Completions or Anthropic providers
- **Auto-failover** — Configure a failover queue per tool; failed requests move to the next provider automatically, backed by a circuit breaker and health monitoring
- **Rectifier** — Automatically fixes requests some upstreams can't handle, such as thinking signatures or image fallbacks

### Aggregation Mode

- **One model list, many providers** — On the Claude Code or Codex page, add several providers and their models all appear in the client's own picker; each request goes to the provider of the model you pick
- Much of this design draws on [opencodex](https://github.com/lidge-jun/opencodex) — thanks to its author and contributors

### MCP, Prompts & Skills

- **Unified MCP panel** — Manage MCP servers in one place and choose which tools to sync each one to
- **Prompts** — A per-tool prompt library with a Markdown editor; existing file content is saved back to the library before being replaced
- **Skills** — Search skills.sh, install from GitHub repos or ZIP files, and sync to each tool automatically

### Usage & Session Tools

- **Usage dashboard** — Scans each tool's local session logs and tracks requests, tokens, cache hit rate and spending by provider and model, with trends, a yearly heatmap and per-request logs
- **Session reading view** — Parses session logs into structured content: text, thinking, tool calls and results shown separately, each turn collapsed into a one-line summary, with in-session search and Markdown export
- **Apps page** — See each CLI's version and install location, then install, upgrade or upgrade all in one click

### System & Platform

- **Deep Link** (`wmlink://`, and `ccswitch://` for backward compatibility) — Import providers, MCP servers and prompts in one click from a link
- **Cloud sync** — Sync across devices via WebDAV or S3-compatible storage
- Dark / Light / System theme, auto-launch, auto-updater, atomic writes and automatic backups
- i18n: Simplified Chinese, Traditional Chinese, English, Japanese, Korean, Turkish, Russian, German

## FAQ

<details>
<summary><strong>Which clients can wmlink configure in one click?</strong></summary>

Claude Code, Codex and Gemini CLI. These three have built-in presets for both our sites.

Every other client cc-switch supports (Claude Desktop, Grok Build, OpenCode, OpenClaw, Hermes, Pi, MiniMax Code, Kimi Code, Oh My Pi, CodeBuddy) is still fully manageable from its own page — the gateway just isn't offered as a one-click button there yet, so you'd add it as a custom provider.

</details>

<details>
<summary><strong>I'm on the mainland site but wmlink picked the international one. How do I change it?</strong></summary>

The two sites are separate presets in the provider list, both always available. Open the Claude Code, Codex or Gemini CLI page, add the preset for the site you actually use, and enter that site's key. Keys are not interchangeable, so a key from one site will not work on the other.

</details>

<details>
<summary><strong>Does wmlink overwrite my existing setup?</strong></summary>

No. It only rewrites the connection details — endpoint, key and model — and backs up the config file before its first write. Plugins, hooks, MCP servers and comments you added yourself are left alone. If you already created a provider pointing at our gateway by hand, wmlink recognises it by site domain and updates that one in place rather than adding a second.

</details>

<details>
<summary><strong>Do I need to restart my terminal after connecting?</strong></summary>

- **Claude Code**: no, it picks up provider changes immediately.
- **Codex, Gemini CLI**: restart the terminal or app. (Codex shares one background daemon across terminals, so opening a new `codex` isn't enough — quit the app fully or restart the daemon.)
- **Claude Desktop**: quit and reopen the app; if you use "Model Mapping", keep wmlink running.

</details>

<details>
<summary><strong>Where is my API key stored?</strong></summary>

In wmlink's own provider store on your machine, and in each client's config file after you connect — the same place that client would have stored it. Nothing is uploaded to us. Use a separate key per client if you want to revoke one without disrupting the others.

</details>

<details>
<summary><strong>The wallet strip says "Not connected". Is that a bug?</strong></summary>

No, it's a placeholder. The gateway's balance endpoint isn't wired up yet, so wmlink deliberately shows no number rather than an invented one. Check your balance in the gateway console for now.

</details>

<details>
<summary><strong>Can I use a provider other than wmlink?</strong></summary>

Yes — and this is where the cc-switch heritage shows. wmlink still manages the full preset catalogue, custom endpoints, local routing, aggregation, MCP, Skills and sessions. If you'd rather use a different relay or a direct vendor endpoint, add it as a provider exactly as you would in cc-switch.

</details>

## Relationship to cc-switch

wmlink is a fork of [cc-switch](https://github.com/farion1231/cc-switch) by Jason Young, used under the MIT license. The upstream project is a general-purpose provider switcher supporting many gateways; this fork keeps that engine but puts our own gateway front and centre.

- Upstream remains the right place for features that aren't specific to our gateway — please report general cc-switch bugs there.
- Bug reports and issues specific to wmlink's branding, presets or gateway integration belong here.
- The configuration directory, database file and provider IDs keep their original `cc-switch` names so that existing data is not lost when moving between the two.

## Contributing

Issues and suggestions are welcome. For development setup and the pre-submit checks (typecheck, formatting, clippy, tests), see [CONTRIBUTING.md](CONTRIBUTING.md). For release configuration — signing keys and the required GitHub secrets — see [docs/RELEASING.md](docs/RELEASING.md).

**Tech stack**: Tauri 2 · Rust · React 18 · TypeScript · SQLite

## License

MIT © Jason Young. This fork retains the original license; see [LICENSE](LICENSE).
