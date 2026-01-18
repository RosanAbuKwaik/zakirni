import { Plus } from "lucide-react";

interface FloatingButtonProps {
  onClick: () => void;
}

export function FloatingButton({ onClick }: FloatingButtonProps) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 left-6 w-16 h-16 rounded-2xl gradient-gold flex items-center justify-center shadow-gold hover:scale-110 transition-transform animate-pulse-gold z-50"
    >
      <Plus className="w-8 h-8 text-primary-foreground" />
    </button>
  );
}
