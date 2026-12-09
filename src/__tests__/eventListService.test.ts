import { beforeEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "@/services/apiClient";
import { fetchEventList } from "@/services/event";

// 認証まわり(Supabase)に依存せず、組み立てたパスだけを検証するため apiFetch を差し替える
vi.mock("@/services/apiClient", () => ({
  apiFetch: vi.fn(),
}));

const mockApiFetch = vi.mocked(apiFetch);

// 一覧取得のリクエストパスに載せたクエリパラメータを取り出す
const fetchRequestParams = async (
  request: Parameters<typeof fetchEventList>[0],
): Promise<URLSearchParams> => {
  await fetchEventList(request);

  const path = mockApiFetch.mock.calls[0][0];
  if (typeof path !== "string") {
    throw new Error("apiFetch には文字列のパスが渡されること");
  }
  return new URL(path, "http://localhost").searchParams;
};

describe("fetchEventList", () => {
  beforeEach(() => {
    mockApiFetch.mockReset();
    mockApiFetch.mockResolvedValue(
      Response.json({ events: [], limit: 15, offset: 0, totalCount: 0 }),
    );
  });

  it("hasReport が true のときは hasReport=true を付ける", async () => {
    const params = await fetchRequestParams({ hasReport: true });

    expect(params.getAll("hasReport")).toEqual(["true"]);
  });

  // API は hasReport=false を 400 で返すため、絞り込まないときはパラメータ自体を付けない
  it.each([
    ["false", false],
    ["未指定", undefined],
  ])("hasReport が%sのときは hasReport を付けない", async (_, hasReport) => {
    const params = await fetchRequestParams({ hasReport });

    expect(params.has("hasReport")).toBe(false);
  });
});
