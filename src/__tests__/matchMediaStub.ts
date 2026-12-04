// jsdom には window.matchMedia が無いため、画面幅を見る部品（？ボタン・レポート画像のカルーセルなど）用に差し替える。
// 戻り値の関数で元に戻す（元が無ければ削除する）。
export const stubMatchMedia = (matches = true): (() => void) => {
  const original = window.matchMedia;
  window.matchMedia = ((query: string) => ({
    matches,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
  return () => {
    if (original) {
      window.matchMedia = original;
    } else {
      Reflect.deleteProperty(window, "matchMedia");
    }
  };
};
