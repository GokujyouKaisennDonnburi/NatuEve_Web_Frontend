// @vitest-environment node
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WebAnalytics } from "@/components/layouts/WebAnalytics";

const { requestHeaders } = vi.hoisted(() => ({
  requestHeaders: new Headers(),
}));
vi.mock("next/headers", () => ({ headers: async () => requestHeaders }));

const render = async () => renderToStaticMarkup(await WebAnalytics());

afterEach(() => {
  requestHeaders.delete("x-web-analytics-nonce");
  vi.unstubAllEnvs();
});

describe("WebAnalytics", () => {
  it("proxy から nonce が渡されたら、nonce とトークンの付いた計測タグを出す", async () => {
    vi.stubEnv("NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN", "test-token");
    requestHeaders.set("x-web-analytics-nonce", "abc123");
    const html = await render();

    expect(html).toContain('type="module"');
    expect(html).toContain(
      'src="https://static.cloudflareinsights.com/beacon.min.js"',
    );
    expect(html).toContain('nonce="abc123"');
    expect(html).toContain(
      'data-cf-beacon="{&quot;token&quot;:&quot;test-token&quot;}"',
    );
  });

  it.each([
    ["ない", undefined],
    ["空文字の", ""],
  ])("nonce が%sときはタグを出さない", async (_, nonce) => {
    vi.stubEnv("NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN", "test-token");
    if (nonce !== undefined) {
      requestHeaders.set("x-web-analytics-nonce", nonce);
    }

    expect(await render()).toBe("");
  });
});
