import type { ReactNode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useWmlinkConnect, useWmlinkStatus } from "@/hooks/useWmlinkConnect";
import { WMLINK_SITES } from "@/config/wmlink";
import type { Provider } from "@/types";

/**
 * 「连接 wmlink」会写用户的客户端配置，写错就是把别人的 Codex / Claude 弄坏。
 * 这里锁住三件事：新接入只 add 一次（addToLive=false）再 switch；重连时原地
 * update 而不是堆重复卡（按站点域名认，用户自己起的名字也认得出来）；三个客户端
 * 各自写到自己的地址上。
 */

const apiMocks = vi.hoisted(() => ({
  getAll: vi.fn(),
  getCurrent: vi.fn(),
  add: vi.fn(),
  update: vi.fn(),
  switch: vi.fn(),
}));

const toastMocks = vi.hoisted(() => ({
  success: vi.fn(),
  error: vi.fn(),
}));

vi.mock("@/lib/api/providers", () => ({
  providersApi: {
    getAll: (...args: unknown[]) => apiMocks.getAll(...args),
    getCurrent: (...args: unknown[]) => apiMocks.getCurrent(...args),
    add: (...args: unknown[]) => apiMocks.add(...args),
    update: (...args: unknown[]) => apiMocks.update(...args),
    switch: (...args: unknown[]) => apiMocks.switch(...args),
  },
}));

vi.mock("@/lib/toast", () => ({ toast: toastMocks }));

// i18n 只用来挑区域和拼 toast，直接给中文，避免为测试挂整套 i18n
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) =>
      opts ? `${key}:${JSON.stringify(opts)}` : key,
    i18n: { language: "zh" },
  }),
}));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

function renderConnect(app: "claude" | "codex" | "gemini") {
  return renderHook(() => useWmlinkConnect(app), { wrapper });
}

function renderStatus() {
  return renderHook(() => useWmlinkStatus(), { wrapper });
}

const existingWmlink = (id: string, key: string): Provider =>
  ({
    id,
    name: "稳明光语纪 国内版",
    settingsConfig: {
      env: {
        ANTHROPIC_BASE_URL: "https://wenming7.cn/api",
        ANTHROPIC_AUTH_TOKEN: key,
      },
    },
  }) as Provider;

describe("useWmlinkConnect", () => {
  beforeEach(() => {
    // resetAllMocks 而非 clearAllMocks：上一个用例设的 mockResolvedValue 会留到下一个
    vi.resetAllMocks();
    apiMocks.getAll.mockResolvedValue({});
    apiMocks.getCurrent.mockResolvedValue("");
    apiMocks.add.mockResolvedValue(true);
    apiMocks.update.mockResolvedValue(true);
    apiMocks.switch.mockResolvedValue({});
  });

  it("简体中文用国内站，Claude 写到 /api 且用 AUTH_TOKEN", async () => {
    const { result } = renderConnect("claude");
    await act(async () => {
      await result.current.connect("claude", "sk-test");
    });

    const [provider, app, addToLive] = apiMocks.add.mock.calls[0];
    expect(app).toBe("claude");
    // 先入库不写 live，下面统一 switch 一次，避免重复写客户端文件
    expect(addToLive).toBe(false);
    expect(provider.settingsConfig).toEqual({
      env: {
        ANTHROPIC_BASE_URL: WMLINK_SITES.cn.claudeBaseUrl,
        ANTHROPIC_AUTH_TOKEN: "sk-test",
      },
    });
    expect(provider.meta).toEqual({ apiFormat: "anthropic" });
    expect(apiMocks.switch).toHaveBeenCalledWith(provider.id, "claude");
    expect(toastMocks.error).not.toHaveBeenCalled();
  });

  it("Codex 写 auth.json 的 Key 并声明 openai_chat", async () => {
    const { result } = renderConnect("codex");
    await act(async () => {
      await result.current.connect("codex", "sk-test");
    });

    const [provider] = apiMocks.add.mock.calls[0];
    expect(provider.settingsConfig.auth).toEqual({ OPENAI_API_KEY: "sk-test" });
    expect(provider.meta).toEqual({ apiFormat: "openai_chat" });
    // config.toml 来自预设，地址必须是 /api/v1
    expect(provider.settingsConfig.config).toContain(
      `base_url = "${WMLINK_SITES.cn.openaiBaseUrl}"`,
    );
  });

  it("Gemini 写到 gemini 入口并填 GEMINI_API_KEY", async () => {
    const { result } = renderConnect("gemini");
    await act(async () => {
      await result.current.connect("gemini", "sk-test");
    });

    const [provider] = apiMocks.add.mock.calls[0];
    expect(provider.settingsConfig.env).toMatchObject({
      GOOGLE_GEMINI_BASE_URL: WMLINK_SITES.cn.geminiBaseUrl,
      GEMINI_API_KEY: "sk-test",
    });
  });

  it("重连时原地更新已有的同站点卡，不新增重复卡", async () => {
    apiMocks.getAll.mockResolvedValue({
      "old-id": existingWmlink("old-id", "sk-old"),
    });

    const { result } = renderConnect("claude");
    await act(async () => {
      await result.current.connect("claude", "sk-new");
    });

    expect(apiMocks.add).not.toHaveBeenCalled();
    const [provider, app, originalId] = apiMocks.update.mock.calls[0];
    expect(app).toBe("claude");
    expect(originalId).toBe("old-id");
    expect(provider.id).toBe("old-id");
    expect(apiMocks.switch).toHaveBeenCalledWith("old-id", "claude");
  });

  it("已有 wmlink 卡时把 Key 读出来供预填", async () => {
    apiMocks.getAll.mockResolvedValue({
      "old-id": existingWmlink("old-id", "sk-existing"),
    });
    apiMocks.getCurrent.mockResolvedValue("old-id");

    const { result } = renderStatus();
    await waitFor(() =>
      expect(result.current.claude).toMatchObject({
        connected: true,
        apiKey: "sk-existing",
      }),
    );
  });

  it("未接入时 connected 为假，且不可连接的应用不给按钮", async () => {
    const { result } = renderStatus();
    await waitFor(() => expect(result.current.claude?.connected).toBe(false));

    const other = renderHook(() => useWmlinkConnect("opencode"), { wrapper });
    expect(other.result.current.isConnectable).toBe(false);
  });

  it("失败时报错且不静默吞掉", async () => {
    apiMocks.switch.mockRejectedValue(new Error("boom"));

    const { result } = renderConnect("claude");
    let ok: boolean | undefined;
    await act(async () => {
      ok = await result.current.connect("claude", "sk-test");
    });

    expect(ok).toBe(false);
    expect(toastMocks.error).toHaveBeenCalled();
    expect(toastMocks.success).not.toHaveBeenCalled();
  });
});
