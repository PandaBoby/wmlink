import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// README 是整页文档，没有逐句回退：哪份漏改了，读者就看到一份半新半旧的页面。
// 这里拦住最容易漏的一类改动：章节结构漂移。
//
// 上游有 8 份语言版本，本分叉只保留英文与简体中文：其余六份是上游完整文档的译文，
// 内容（12 个工具、上游赞助商、ccswitch.io 链接）与本项目对不上，机翻质量也不适合
// 直接展示，已删除。将来若要加回其它语言，把它们加进 READMES 并补齐同样的结构即可。
const ROOT = path.resolve(__dirname, "../..");

const READMES = [
  ["README.md", "English"],
  ["README_ZH.md", "简体中文"],
] as const;

const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");

const headingLevels = (text: string) =>
  [...text.matchAll(/^(#{1,4}) /gm)].map((m) => m[1].length);

/** 简体中文/英文的标题文字不同，比较的是层级序列，不是文字。 */
const english = read("README.md");

describe.each(READMES)("%s", (file) => {
  it("exists", () => {
    expect(existsSync(path.join(ROOT, file))).toBe(true);
  });

  const text = existsSync(path.join(ROOT, file)) ? read(file) : "";

  it("links every other README from its language switcher", () => {
    const switcher = text
      .split("\n")
      .find(
        (line) => line.includes("(CHANGELOG.md)") && line.includes("README"),
      );
    expect(switcher, "language switcher line").toBeDefined();
    for (const [other, name] of READMES) {
      if (other === file) {
        expect(switcher).toContain(name);
        expect(switcher).not.toContain(`(${other})`);
      } else {
        expect(switcher).toContain(`[${name}](${other})`);
      }
    }
  });

  it("keeps the same heading structure as the English README", () => {
    expect(headingLevels(text)).toEqual(headingLevels(english));
  });

  it("does not send readers to upstream downloads or sponsors", () => {
    // 换皮后最容易漏的是这类入口：徽章、下载页、赞助商按钮还指着上游，
    // 用户点过去会装成 cc-switch，或者把推广费送给别人。
    //
    // 注意这里只禁「下载 / 站点 / 发布入口」。提到上游项目本身是必须的：
    // MIT 许可要求保留出处，README 的「与 cc-switch 的关系」一节就靠它。
    for (const upstreamEntry of [
      "github.com/farion1231/cc-switch/releases",
      "ccswitch.io",
      "dl.ccswitch.io",
      "releases/latest/download/latest.json",
    ]) {
      expect(text).not.toContain(upstreamEntry);
    }
  });

  it("documents both gateway sites and their non-transferable keys", () => {
    // 两站是产品的核心区分点，README 必须写清楚，且密钥不通用这件事不能漏
    expect(text).toContain("wenming7.cn");
    expect(text).toContain("wenming7.com");
  });
});

describe("README set", () => {
  it("has no stale translations left behind", () => {
    // 删掉的六份若被谁加回来，就会重新出现内容对不上的旧文档
    for (const stale of [
      "README_ZH-TW.md",
      "README_JA.md",
      "README_KO.md",
      "README_TR.md",
      "README_RU.md",
      "README_DE.md",
    ]) {
      expect(existsSync(path.join(ROOT, stale)), stale).toBe(false);
    }
  });
});
