import { beforeEach, describe, expect, it } from "vitest";
import {
  VIEW_STORAGE_KEY,
  parseView,
  readStoredView,
  storeView,
} from "@/lib/navigation";

/**
 * 首屏落点是产品契约：wmlink 是自营网关的客户端接入器，第一次打开应该看到
 * 「哪些客户端接上了」，而不是供应商列表。这条改动的代价是集成测试原先默认
 * 从供应商页开始，需要在那些用例里显式指定 (见 tests/integration/App.test.tsx)。
 */
describe("navigation default landing", () => {
  beforeEach(() => {
    localStorage.removeItem(VIEW_STORAGE_KEY);
  });

  it("首次启动落在接入页", () => {
    expect(readStoredView()).toBe("apps");
  });

  it("记住用户上次停留的页面，不再回落到接入页", () => {
    storeView("providers");
    expect(readStoredView()).toBe("providers");
  });

  it("存档里的值不认识时回落到接入页", () => {
    localStorage.setItem(VIEW_STORAGE_KEY, "not-a-page");
    expect(readStoredView()).toBe("apps");
  });

  it("仍然认得所有既有页面名", () => {
    for (const view of ["providers", "apps", "usage", "skills", "settings"]) {
      expect(parseView(view)).toBe(view);
    }
  });
});
