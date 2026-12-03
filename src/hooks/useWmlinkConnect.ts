import { useCallback, useMemo, useState } from "react";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { toast } from "@/lib/toast";
import { providersApi } from "@/lib/api/providers";
import type { AppId } from "@/lib/api";
import type { Provider } from "@/types";
import { providersQueryOptions } from "@/lib/query/queries";
import { generateUUID } from "@/utils/uuid";
import { extractErrorMessage } from "@/utils/errorUtils";
import {
  WMLINK_SITES,
  WMLINK_CLAUDE_API_FORMAT,
  defaultWmlinkRegion,
  wmlinkProviderName,
  type WmlinkRegion,
} from "@/config/wmlink";
import { codexProviderPresets } from "@/config/codexProviderPresets";

/**
 * 「连接 wmlink」：给一个客户端写好指向自营网关的供应商并切过去。
 *
 * 这个应用里已经有 wmlink 供应商时按名字认出来原地更新（用户换了 Key 或换站点就重写
 * 那一张），没有才新建——反复点不会在列表里堆出多张同名卡。
 *
 * 读状态和写动作分两层：应用页一次批量读各客户端的状态（`useWmlinkStatus`），
 * 写动作每行一个实例（`useWmlinkConnect`）。若让每行各自订阅一次查询，15 行就是
 * 15 个观察者，且每行的测试都得 mock 一遍接口。
 */

/** 能一键连接的客户端；其余应用没有对应的自营预设，给它们显示「打开终端」更诚实。 */
export const WMLINK_CONNECTABLE: AppId[] = ["claude", "codex", "gemini"];

/**
 * 认出「这张卡是不是自营网关」。按站点域名判而不是按名字：用户可能自己起过
 * 别的名字（本机就有一份「明稳光语纪-国内版」），名字不可靠，域名才可靠。
 */
function isWmlinkProvider(provider: Provider): boolean {
  const text = JSON.stringify(provider.settingsConfig ?? {});
  return text.includes("wenming7.cn") || text.includes("wenming7.com");
}

/** 从已存在的 wmlink 供应商里取 Key，省得每个客户端各输一次。 */
function readExistingKey(
  providers: Record<string, Provider> | undefined,
): string | undefined {
  if (!providers) return undefined;
  for (const provider of Object.values(providers)) {
    if (!isWmlinkProvider(provider)) continue;
    const env = (provider.settingsConfig as { env?: Record<string, string> })
      .env;
    const key = env?.ANTHROPIC_AUTH_TOKEN || env?.ANTHROPIC_API_KEY;
    if (key) return key;
    // Codex：auth.json 的 OPENAI_API_KEY
    const auth = (provider.settingsConfig as { auth?: Record<string, string> })
      .auth;
    if (auth?.OPENAI_API_KEY) return auth.OPENAI_API_KEY;
  }
  return undefined;
}

/** 各客户端的配置形状不同，只在这里拼一次，别处不要再写一遍网关地址。 */
function buildProvider(
  appId: AppId,
  region: WmlinkRegion,
  apiKey: string,
  existingId?: string,
): Provider {
  const site = WMLINK_SITES[region];
  const base = {
    id: existingId ?? generateUUID(),
    name: wmlinkProviderName(region),
    websiteUrl: site.homepage,
    category: "third_party" as const,
    icon: "wmlink",
    createdAt: Date.now(),
  };

  if (appId === "codex") {
    const preset = codexProviderPresets.find(
      (item) => item.name === wmlinkProviderName(region),
    );
    if (!preset) throw new Error("missing wmlink codex preset");
    return {
      ...base,
      // Codex 的 config.toml 由预设生成，只有 Key 要填进 auth.json
      settingsConfig: {
        auth: { OPENAI_API_KEY: apiKey },
        config: preset.config,
      },
      meta: { apiFormat: "openai_chat" },
    };
  }

  if (appId === "gemini") {
    return {
      ...base,
      settingsConfig: {
        env: {
          GOOGLE_GEMINI_BASE_URL: site.geminiBaseUrl,
          GEMINI_API_KEY: apiKey,
          GEMINI_MODEL: "gemini-3.1-flash",
        },
      },
    };
  }

  // Claude 与其余走 Anthropic 协议的客户端
  return {
    ...base,
    settingsConfig: {
      env: {
        ANTHROPIC_BASE_URL: site.claudeBaseUrl,
        ANTHROPIC_AUTH_TOKEN: apiKey,
      },
    },
    meta: { apiFormat: WMLINK_CLAUDE_API_FORMAT },
  };
}

export interface WmlinkAppStatus {
  /** 这个客户端里是否已有指向 wmlink 的供应商 */
  connected: boolean;
  /** 已存的那把 Key，用于弹框预填和直接重连 */
  apiKey?: string;
}

/**
 * 页面级批量读：每个可连接的客户端一次，读不到就当未连接。
 *
 * 这里不复用 `providersQueryOptions`：那个 queryFn 会把「读不到」打成 console.error，
 * 而对这个按钮来说「还没接入」是正常状态，不是故障；它顺带还会去取当前供应商，这里
 * 用不上。key 与 providers 列表同源，切换后失效时一起刷新。
 */
export function useWmlinkStatus(): Record<string, WmlinkAppStatus> {
  const { i18n } = useTranslation();
  // 与写入侧同一个判据：简中落国内版，其余落国际版
  const name = wmlinkProviderName(defaultWmlinkRegion(i18n.language));
  const results = useQueries({
    queries: WMLINK_CONNECTABLE.map((app) => ({
      queryKey: ["providers", app] as const,
      queryFn: async (): Promise<Record<string, Provider>> => {
        try {
          return await providersApi.getAll(app);
        } catch {
          // 未安装 / 无配置都走这里，按未连接处理
          return {};
        }
      },
      retry: false,
      gcTime: Infinity,
    })),
  });

  return useMemo(() => {
    const status: Record<string, WmlinkAppStatus> = {};
    WMLINK_CONNECTABLE.forEach((app, index) => {
      const providers = results[index]?.data;
      const connected = Boolean(
        providers && Object.values(providers).some((p) => p.name === name),
      );
      status[app] = { connected, apiKey: readExistingKey(providers) };
    });
    return status;
  }, [results, name]);
}

export function useWmlinkConnect(activeApp: AppId) {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const [connectingApp, setConnectingApp] = useState<AppId | null>(null);

  const region = defaultWmlinkRegion(i18n.language);
  const name = wmlinkProviderName(region);

  const connect = useCallback(
    async (targetApp: AppId, apiKey: string) => {
      setConnectingApp(targetApp);
      try {
        const all = await providersApi.getAll(targetApp);
        // 先按「同一站点」找：用户可能已经自己配过这家（本机就有「明稳光语纪-国内版」），
        // 那不是我们建的卡，但也不该在它旁边再插一张同源的。原地更新那张最贴近用户意图。
        const existing =
          Object.values(all).find((p) => p.name === name) ??
          Object.values(all).find(isWmlinkProvider);
        const provider = buildProvider(targetApp, region, apiKey, existing?.id);

        if (existing) {
          await providersApi.update(provider, targetApp, existing.id);
        } else {
          // addToLive=false：先只入库，下面统一 switch 一次，避免多写一遍客户端配置
          await providersApi.add(provider, targetApp, false);
        }
        await providersApi.switch(provider.id, targetApp);

        await queryClient.invalidateQueries({
          queryKey: providersQueryOptions(targetApp).queryKey,
        });
        toast.success(t("wmlink.connected", { app: targetApp }));
        return true;
      } catch (error) {
        toast.error(extractErrorMessage(error) || t("wmlink.connectFailed"));
        return false;
      } finally {
        setConnectingApp(null);
      }
    },
    [name, queryClient, region, t],
  );

  return {
    connect,
    connectingApp,
    region,
    site: WMLINK_SITES[region],
    isConnectable: WMLINK_CONNECTABLE.includes(activeApp),
  };
}
