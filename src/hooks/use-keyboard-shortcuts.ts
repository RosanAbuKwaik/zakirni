import { useEffect, useCallback } from "react";

export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  description: string;
  action: () => void;
}

export function useKeyboardShortcuts(shortcuts: KeyboardShortcut[], enabled = true) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!enabled) return;

      // Don't trigger shortcuts when typing in inputs
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable;

      for (const shortcut of shortcuts) {
        const ctrlMatch = shortcut.ctrl ? (e.ctrlKey || e.metaKey) : !(e.ctrlKey || e.metaKey);
        const shiftMatch = shortcut.shift ? e.shiftKey : !e.shiftKey;
        const altMatch = shortcut.alt ? e.altKey : !e.altKey;
        const keyMatch = e.key.toLowerCase() === shortcut.key.toLowerCase();

        if (keyMatch && ctrlMatch && shiftMatch && altMatch) {
          // Allow some shortcuts even in inputs (like Escape)
          if (isInput && shortcut.key.toLowerCase() !== "escape") continue;

          e.preventDefault();
          e.stopPropagation();
          shortcut.action();
          return;
        }
      }
    },
    [shortcuts, enabled]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
}

// Predefined shortcut keys list for the help dialog
export const SHORTCUT_DEFINITIONS = [
  { keys: ["N"], description: "إضافة مهمة جديدة" },
  { keys: ["B"], description: "إضافة مهام متعددة" },
  { keys: ["S"], description: "فتح الإحصائيات" },
  { keys: ["D"], description: "فتح ملخص اليوم" },
  { keys: ["M"], description: "تبديل وضع عدم الإزعاج" },
  { keys: ["/"], description: "التركيز على شريط البحث السريع" },
  { keys: ["Escape"], description: "إغلاق النافذة المفتوحة" },
  { keys: ["?"], description: "عرض اختصارات لوحة المفاتيح" },
  { keys: ["H"], description: "العودة للصفحة الرئيسية" },
];
