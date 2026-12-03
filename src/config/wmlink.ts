/**
 * wmlink 自营网关的站点事实。国际版与国内版是两套独立域名，Key 不通用，
 * 所以站点信息只在预设、关于页和钱包条各读一次这里，不要另写一遍域名。
 *
 * 端点按协议分开：网关的 OpenAI 兼容入口带 `/v1`，Claude Code 与 Gemini 的
 * 入口不带（由本地代理按 `apiFormat` 转换），所以不做「一个 base 拼三种」。
 */

export type WmlinkRegion = "intl" | "cn";

export interface WmlinkSite {
  region: WmlinkRegion;
  /** 预设里的显示名，也是 family 分组下「版本」的名字 */
  label: string;
  /** 站点首页（关于页的官网按钮、余额充值入口都落这里） */
  homepage: string;
  /** 控制台里创建 API Key 的页面 */
  apiKeyUrl: string;
  /** Codex / OpenAI 兼容入口，带 /v1 */
  openaiBaseUrl: string;
  /** Claude Code 入口，不带 /v1；协议差异见 claudeApiFormat */
  claudeBaseUrl: string;
  /** Gemini 入口，不带 /v1beta */
  geminiBaseUrl: string;
}

export const WMLINK_SITES: Record<WmlinkRegion, WmlinkSite> = {
  intl: {
    region: "intl",
    label: "稳明光语纪 国际版",
    homepage: "https://wenming7.com",
    apiKeyUrl: "https://wenming7.com",
    openaiBaseUrl: "https://wenming7.com/api/v1",
    claudeBaseUrl: "https://wenming7.com/api",
    geminiBaseUrl: "https://wenming7.com/api",
  },
  cn: {
    region: "cn",
    label: "稳明光语纪 国内版",
    homepage: "https://wenming7.cn",
    apiKeyUrl: "https://wenming7.cn",
    openaiBaseUrl: "https://wenming7.cn/api/v1",
    claudeBaseUrl: "https://wenming7.cn/api",
    geminiBaseUrl: "https://wenming7.cn/api",
  },
};

/**
 * 走 Anthropic 原生直通。两条依据：
 * 1. 官网接入文档给 Claude Code 的地址是 `/api`（不带 `/v1`），Claude Code 自己会拼
 *    `/v1/messages`；若走 `openai_chat`，base 得自带 `/v1`（参照 Cline 的 `/api/v1`）。
 * 2. 本机一份真实在用的配置（Claude 国内版）配的就是 `https://wenming7.cn/api`，
 *    同一份库里 Gemini 与 Pi 也都是 `/api`。
 *
 * 仍未用真 Key 冒烟：假 Key 下 `/api/v1/messages`、`/api/v1/v1/messages` 与任意不存在的
 * 路径返回同一个 401，鉴权先于路由，无法据此判断网关是否真的实现了 `/v1/messages`。
 * 若真机发现网关只有 OpenAI 格式，把 `claudeBaseUrl` 尾部加 `/v1` 并把这里改成
 * "openai_chat"（本地代理会把 Anthropic 请求转成 Chat Completions）。
 */
export const WMLINK_CLAUDE_API_FORMAT = "anthropic" as const;

/** 简体中文界面默认落到国内版；其余语言落到国际版。 */
export function defaultWmlinkRegion(language: string): WmlinkRegion {
  return language.startsWith("zh") ? "cn" : "intl";
}

export function wmlinkSite(region: WmlinkRegion): WmlinkSite {
  return WMLINK_SITES[region];
}

/**
 * 写进供应商列表的显示名。预设和「连接」按钮共用这一个，避免同一台机器上出现
 * 「稳明光语纪 国内版」和「wmlink 国内版」两套同源配置。
 */
export function wmlinkProviderName(region: WmlinkRegion): string {
  return WMLINK_SITES[region].label;
}
