"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { UnsavedChangesStatus } from "@/hooks/useNavigationGuard";
import { Check, Pencil, X } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";

type InlineTextFieldProps = {
  value: string;
  onSave: (newValue: string) => Promise<void>;
  placeholder?: string;
  isEditable?: boolean;
  className?: string;
  textClassName?: string;
  editTrigger?: (onClick: () => void) => ReactNode;
  /** 外部から編集モードを開始するためのフラグ */
  forceEdit?: boolean;
  /** forceEdit を消費したことを親に通知する */
  onConsumeForceEdit?: () => void;
  /** 未保存の変更の有無・保存中かどうかが変わったことを親に通知する */
  onStatusChange?: (status: UnsavedChangesStatus) => void;
};

export function InlineTextField({
  value: initialValue,
  onSave,
  placeholder,
  isEditable = false,
  className = "",
  textClassName = "",
  editTrigger,
  forceEdit,
  onConsumeForceEdit,
  onStatusChange,
}: InlineTextFieldProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialValue);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isEditing) setValue(initialValue);
  }, [initialValue, isEditing]);

  useEffect(() => {
    if (forceEdit) {
      setIsEditing(true);
      onConsumeForceEdit?.();
    }
  }, [forceEdit, onConsumeForceEdit]);

  const isDirty = isEditing && value !== initialValue;
  useEffect(() => {
    onStatusChange?.({ isDirty, isSubmitting: isLoading });
  }, [isDirty, isLoading, onStatusChange]);

  const handleSave = async () => {
    // 空欄、または変更がない場合は何もしない（元の値に戻して閉じる）
    if (!value.trim() || value === initialValue) {
      setIsEditing(false);
      setValue(initialValue);
      return;
    }

    setIsLoading(true);
    try {
      await onSave(value);
      setIsEditing(false);
    } catch (error) {
      console.error("保存に失敗しました", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setValue(initialValue);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div
        className={`grid min-w-0 grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-1 sm:gap-2 ${className}`}
      >
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={isLoading}
          placeholder={placeholder}
          className="h-9 min-w-0"
          autoFocus
        />
        {/* disabledはローディング中、または「空欄」の時のみ（変更がなくても押せる） */}
        <Button
          type="button"
          aria-label="保存する"
          size="icon"
          variant="ghost"
          onClick={handleSave}
          disabled={isLoading || !value.trim()}
          className="h-8 w-8 text-emerald-600 hover:text-emerald-700"
        >
          <Check className="w-4 h-4" />
        </Button>
        <Button
          type="button"
          aria-label="キャンセルする"
          size="icon"
          variant="ghost"
          onClick={handleCancel}
          disabled={isLoading}
          className="h-8 w-8 text-slate-500 hover:text-slate-700"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
    );
  }

  return (
    <div
      className={`group flex max-w-full flex-row items-start gap-2 ${className}`}
    >
      <span
        className={`block min-w-0 max-w-full ${textClassName}`}
        title={initialValue} // マウスホバー時にフルネームを表示
      >
        {initialValue}
      </span>
      {isEditable &&
        (editTrigger ? (
          editTrigger(() => setIsEditing(true))
        ) : (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="shrink-0 h-8 w-8 text-slate-400 hover:text-slate-600 transition-colors"
            onClick={() => setIsEditing(true)}
            aria-label="編集する"
          >
            <Pencil className="w-3.5 h-3.5" />
          </Button>
        ))}
    </div>
  );
}
