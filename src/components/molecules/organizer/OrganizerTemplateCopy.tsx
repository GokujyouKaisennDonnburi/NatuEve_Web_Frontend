"use client";

import { useRef, useState } from "react";

import {
  ORGANIZER_FOCUS_CLASS,
  ORGANIZER_H3_CLASS,
  ORGANIZER_PILL_CLASS,
} from "@/components/atoms/organizer/organizerStyles";
import { cn } from "@/lib/utils";

const TEMPLATE_TEXTAREA_ID = "organizer-description-template";

const DESCRIPTION_TEMPLATE = `【何をするか】

【誰向けか】

【当日の流れ】

【服装・注意】

【雨の場合】

【参加費用の支払い方法】

【緊急時の連絡先】
`;

// イベントの説明文のひな形と、そのコピー。
export function OrganizerTemplateCopy() {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [statusMessage, setStatusMessage] = useState("");

  const copyTemplate = async () => {
    // 同じ文言のままだと2回目以降の結果が読み上げられないため、いったん空にする。
    setStatusMessage("");
    try {
      await navigator.clipboard.writeText(DESCRIPTION_TEMPLATE);
      setStatusMessage("コピーしました");
    } catch (error) {
      console.error("ひな形のコピーに失敗しました:", error);
      // 自動でコピーできない環境でも、選択済みにして手動ですぐコピーできるようにする。
      textareaRef.current?.focus();
      textareaRef.current?.select();
      setStatusMessage(
        "ひな形を選択しました。そのままコピーしてお使いください",
      );
    }
  };

  return (
    <div className="flex flex-col">
      <h3 className={ORGANIZER_H3_CLASS}>
        <label htmlFor={TEMPLATE_TEXTAREA_ID}>説明文のひな形</label>
      </h3>
      <p>何を書くか迷ったら、この7つを埋めてください。</p>
      <textarea
        ref={textareaRef}
        id={TEMPLATE_TEXTAREA_ID}
        readOnly
        rows={14}
        value={DESCRIPTION_TEMPLATE}
        className={cn(
          "mt-3 min-h-[430px] w-full flex-1 resize-none rounded-xl border border-(--form-border) bg-white p-4 text-[16px] leading-[1.75]",
          ORGANIZER_FOCUS_CLASS,
        )}
      />
      <p className="mt-2 text-[14px] leading-[1.75] text-slate-600">
        ※
        説明文はだれでも見られます。公開してよい連絡先を書いてください（個人の電話番号の掲載にはご注意ください）。
      </p>
      <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="button"
          onClick={() => {
            void copyTemplate();
          }}
          className={cn(
            ORGANIZER_PILL_CLASS,
            "min-h-[50px] cursor-pointer",
            ORGANIZER_FOCUS_CLASS,
          )}
        >
          ひな形をコピーする
        </button>
        <span role="status" className="text-[15px]">
          {statusMessage}
        </span>
      </div>
    </div>
  );
}
