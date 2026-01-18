import { useState } from "react";
import { X, Flame, Star, Clock, Plus } from "lucide-react";
import { TaskPriority } from "@/types/task";
import { cn } from "@/lib/utils";

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (task: {
    title: string;
    description?: string;
    priority: TaskPriority;
    dueTime?: string;
  }) => void;
}

const priorities: { value: TaskPriority; label: string; icon: React.ReactNode; color: string }[] = [
  { value: "urgent", label: "عاجل", icon: <Flame className="w-5 h-5" />, color: "bg-urgent text-urgent-foreground" },
  { value: "important", label: "مهم", icon: <Star className="w-5 h-5" />, color: "bg-important text-important-foreground" },
  { value: "later", label: "لاحقاً", icon: <Clock className="w-5 h-5" />, color: "bg-later text-later-foreground" },
];

export function AddTaskModal({ isOpen, onClose, onAdd }: AddTaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("important");
  const [dueTime, setDueTime] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    
    onAdd({
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      dueTime: dueTime || undefined,
    });
    
    setTitle("");
    setDescription("");
    setPriority("important");
    setDueTime("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-md gradient-card rounded-2xl border border-border p-6 shadow-card animate-scale-in">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 p-2 rounded-lg hover:bg-muted transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-2xl font-bold mb-6 text-gradient-gold">مهمة جديدة</h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium mb-2">عنوان المهمة</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: إنهاء تقرير العمل"
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              autoFocus
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">الوصف (اختياري)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="تفاصيل إضافية..."
              rows={2}
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
            />
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-medium mb-3">الأولوية</label>
            <div className="flex gap-2">
              {priorities.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setPriority(p.value)}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all",
                    priority === p.value
                      ? p.color
                      : "bg-muted hover:bg-muted/80 text-muted-foreground"
                  )}
                >
                  {p.icon}
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Time */}
          <div>
            <label className="block text-sm font-medium mb-2">الوقت (اختياري)</label>
            <input
              type="time"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-muted border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={!title.trim()}
            className="w-full py-4 rounded-xl gradient-gold text-primary-foreground font-bold text-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed shadow-gold"
          >
            <Plus className="w-5 h-5" />
            إضافة المهمة
          </button>
        </form>
      </div>
    </div>
  );
}
