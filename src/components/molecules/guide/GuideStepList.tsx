import type { ReactNode } from "react";

import { ScreenExamplePlaceholder } from "@/components/atoms/guide/ScreenExamplePlaceholder";
import { StepNumberBadge } from "@/components/atoms/guide/StepNumberBadge";

type GuideStep = {
  key: string;
  title: ReactNode;
  // 手順の横に「画面例」のプレースホルダーを置くかどうか。
  example?: boolean;
};

// 手順リスト。番号バッジ + 本文（+ 画面例）を縦に並べる（#475）。
export function GuideStepList({ steps }: { steps: GuideStep[] }) {
  return (
    <ol className="space-y-4">
      {steps.map((step, index) => (
        <li key={step.key} className="flex items-start gap-3">
          <StepNumberBadge step={index + 1} />
          <div className="min-w-0 flex-1">{step.title}</div>
          {step.example ? <ScreenExamplePlaceholder /> : null}
        </li>
      ))}
    </ol>
  );
}
