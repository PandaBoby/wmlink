import { describe, expect, it } from "vitest";
import { providerPresets } from "@/config/claudeProviderPresets";
import { codexProviderPresets } from "@/config/codexProviderPresets";
import { geminiProviderPresets } from "@/config/geminiProviderPresets";
import { PRESET_FAMILIES, PRESET_REGION_KEYS } from "@/config/presetFamilies";
import {
  WMLINK_SITES,
  WMLINK_CLAUDE_API_FORMAT,
  defaultWmlinkRegion,
  wmlinkProviderName,
  type WmlinkRegion,
} from "@/config/wmlink";

/**
 * 自营网关的三个协议各两条（国际版 / 国内版）。地址、协议格式和鉴权字段是
 * 「能连上」的全部前提，写错了只有用户拿真 Key 才会发现，所以在这里钉死。
 */

const REGIONS = ["intl", "cn"] as const;

// 预设名就是写进供应商列表的显示名：两处共用 wmlinkProviderName，不许各写一遍
const presetName = (region: WmlinkRegion) => wmlinkProviderName(region);

function find<T extends { name: string }>(list: T[], name: string): T {
  const preset = list.find((item) => item.name === name);
  if (!preset) throw new Error(`Missing preset: ${name}`);
  return preset;
}

/** 三个应用的预设数组形状不同，只取比对分组字段共用的那几项。 */
function findFamilyPreset(
  list: { name: string; websiteUrl: string; apiKeyUrl?: string }[],
  name: string,
) {
  return find(list, name);
}

describe("wmlink presets", () => {
  it("把 wmlink 注册成一个只有地区维度的 family", () => {
    expect(PRESET_FAMILIES.wmlink.name).toBe("wmlink");
    // 只有地区一个维度：不写 planOrder，套餐栏不会出现在选择器里
    expect("planOrder" in PRESET_FAMILIES.wmlink).toBe(false);
    expect([...PRESET_REGION_KEYS]).toEqual(["cn", "intl"]);
  });

  it.each(REGIONS)("每个应用都有 %s 版且共用同一份站点事实", (region) => {
    const site = WMLINK_SITES[region];
    const name = presetName(region);

    for (const list of [
      providerPresets,
      codexProviderPresets,
      geminiProviderPresets,
    ]) {
      const preset = findFamilyPreset(list, name);
      expect(preset).toMatchObject({
        websiteUrl: site.homepage,
        apiKeyUrl: site.apiKeyUrl,
      });
    }

    // family / regionKey 各自断言，避免异构数组在 toMatchObject 处退化
    expect(find(providerPresets, name).family).toBe("wmlink");
    expect(find(providerPresets, name).regionKey).toBe(region);
    expect(find(codexProviderPresets, name).family).toBe("wmlink");
    expect(find(codexProviderPresets, name).regionKey).toBe(region);
    expect(find(geminiProviderPresets, name).family).toBe("wmlink");
    expect(find(geminiProviderPresets, name).regionKey).toBe(region);
  });

  it("Claude 走 Anthropic 原生，地址只到 /api 且不覆盖模型", () => {
    for (const region of REGIONS) {
      const site = WMLINK_SITES[region];
      const preset = find(providerPresets, presetName(region));

      expect(preset.apiFormat).toBe(WMLINK_CLAUDE_API_FORMAT);
      expect(preset.icon).toBe("wmlink");

      const env = (preset.settingsConfig as { env: Record<string, string> })
        .env;
      expect(env.ANTHROPIC_BASE_URL).toBe(site.claudeBaseUrl);
      // 文档给的 Claude Code 地址不带 /v1：Claude Code 自己拼 /v1/messages
      expect(env.ANTHROPIC_BASE_URL.endsWith("/v1")).toBe(false);
      // Key 用 AUTH_TOKEN（走 Bearer），与网关文档的 Authorization 一致
      expect(env.ANTHROPIC_AUTH_TOKEN).toBe("");
      expect(env).not.toHaveProperty("ANTHROPIC_API_KEY");
      // 模型留给 Claude Code 默认，网关侧做映射
      expect(Object.keys(env).sort()).toEqual([
        "ANTHROPIC_AUTH_TOKEN",
        "ANTHROPIC_BASE_URL",
      ]);
    }
  });

  it("Codex 地址带 /v1 且声明 openai_chat", () => {
    for (const region of REGIONS) {
      const site = WMLINK_SITES[region];
      const preset = find(codexProviderPresets, presetName(region));

      expect(preset.apiFormat).toBe("openai_chat");
      expect(preset.endpointCandidates).toEqual([site.openaiBaseUrl]);
      expect(site.openaiBaseUrl.endsWith("/api/v1")).toBe(true);
      expect(preset.config).toContain(`base_url = "${site.openaiBaseUrl}"`);
      expect(preset.config).toContain('wire_api = "responses"');
      expect(preset.auth).toEqual({ OPENAI_API_KEY: "" });
    }
  });

  it("Gemini 地址不带 /v1beta，客户端自己拼路径", () => {
    for (const region of REGIONS) {
      const site = WMLINK_SITES[region];
      const preset = find(geminiProviderPresets, presetName(region));

      expect(preset.baseURL).toBe(site.geminiBaseUrl);
      expect(preset.baseURL?.endsWith("/v1beta")).toBe(false);
      expect(preset.settingsConfig).toMatchObject({
        env: {
          GOOGLE_GEMINI_BASE_URL: site.geminiBaseUrl,
          GEMINI_API_KEY: "",
        },
      });
    }
  });

  it("预设名与写进供应商列表的名字是同一个，不许各写一遍", () => {
    for (const region of REGIONS) {
      const name = wmlinkProviderName(region);
      // 这三处曾经各写一遍 "wmlink 国内版"，改中文名时漏了一处就会在用户列表里
      // 出现「稳明光语纪 国内版」和「wmlink 国内版」两张同源卡
      expect(find(providerPresets, name).name).toBe(name);
      expect(find(codexProviderPresets, name).name).toBe(name);
      expect(find(geminiProviderPresets, name).name).toBe(name);
    }
  });

  it("两个站点域名互不相同，Key 不通用", () => {
    expect(WMLINK_SITES.intl.homepage).not.toBe(WMLINK_SITES.cn.homepage);
    expect(WMLINK_SITES.intl.openaiBaseUrl).not.toBe(
      WMLINK_SITES.cn.openaiBaseUrl,
    );
  });

  it("简体中文默认落地国内版，其余语言落国际版", () => {
    expect(defaultWmlinkRegion("zh")).toBe("cn");
    expect(defaultWmlinkRegion("zh-TW")).toBe("cn");
    expect(defaultWmlinkRegion("en")).toBe("intl");
    expect(defaultWmlinkRegion("ja")).toBe("intl");
  });
});
