import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { OptionalUrlField } from "@/components/molecules/event-post/OptionalUrlField";

const renderField = (enabled: boolean, onEnabledChange = vi.fn()) =>
  render(
    <OptionalUrlField
      id="external-url"
      toggleId="external-url-toggle"
      enabled={enabled}
      url=""
      onEnabledChange={onEnabledChange}
      onUrlChange={() => {}}
    />,
  );

describe("OptionalUrlField", () => {
  it("スイッチは ON/OFF の文字を出さず、横の見出しを名前として読み上げる", () => {
    renderField(false);

    const toggle = screen.getByRole("switch", {
      name: "外部サイトのレポートを使う",
    });
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(toggle).toHaveAccessibleDescription(
      "オンにすると、以下の記入欄は不要になります。",
    );
    expect(toggle).toHaveTextContent("");
    expect(screen.queryByText("ON")).toBeNull();
    expect(screen.queryByText("OFF")).toBeNull();
  });

  it("スイッチを押すとオン/オフが切り替わる", () => {
    const onEnabledChange = vi.fn();
    renderField(true, onEnabledChange);

    const toggle = screen.getByRole("switch", {
      name: "外部サイトのレポートを使う",
    });
    expect(toggle).toHaveAttribute("aria-checked", "true");

    fireEvent.click(toggle);
    expect(onEnabledChange).toHaveBeenCalledWith(false);
  });

  it("見出しを押してもスイッチが切り替わる", () => {
    const onEnabledChange = vi.fn();
    renderField(false, onEnabledChange);

    fireEvent.click(screen.getByText("外部サイトのレポートを使う"));
    expect(onEnabledChange).toHaveBeenCalledWith(true);
  });
});
