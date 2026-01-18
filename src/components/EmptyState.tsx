import { Sparkles, Plus } from "lucide-react";

interface EmptyStateProps {
  onAddTask: () => void;
}

export function EmptyState({ onAddTask }: EmptyStateProps) {
  return (
    <div className="text-center py-16 animate-slide-up">
      <div className="w-24 h-24 mx-auto mb-6 rounded-2xl gradient-gold flex items-center justify-center shadow-gold animate-float">
        <Sparkles className="w-12 h-12 text-primary-foreground" />
      </div>
      <h3 className="text-2xl font-bold mb-2">لا توجد مهام بعد!</h3>
      <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
        ابدأ بإضافة مهامك وأفكارك، وسأساعدك في تنظيمها وتذكيرك بها
      </p>
      <button
        onClick={onAddTask}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl gradient-gold text-primary-foreground font-bold hover:opacity-90 transition-opacity shadow-gold"
      >
        <Plus className="w-5 h-5" />
        أضف مهمة جديدة
      </button>
    </div>
  );
}
