import {
  WEB_ANALYTICS_NONCE_HEADER,
  WEB_ANALYTICS_SCRIPT_URL,
  getWebAnalyticsToken,
} from "@/lib/webAnalytics";
import { headers } from "next/headers";

// Cloudflare Web Analytics の計測タグ（#553）。
// 出すかどうかは proxy が文書ごとに決める（src/lib/webAnalytics.ts）。root layout は画面内の移動では
// 描画し直されないため、参加確定ページから開いた文書では、ほかのページへ移った後も計測しない。
export async function WebAnalytics() {
  const nonce = (await headers()).get(WEB_ANALYTICS_NONCE_HEADER);
  if (!nonce) {
    return null;
  }

  return (
    <script
      type="module"
      src={WEB_ANALYTICS_SCRIPT_URL}
      nonce={nonce}
      data-cf-beacon={JSON.stringify({ token: getWebAnalyticsToken() })}
    />
  );
}
