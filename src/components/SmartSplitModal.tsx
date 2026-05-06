import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Loader2, Flame, Star, Clock, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { TaskPriority } from "@/types/task";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface Subtask {
  title: string;
  priority: TaskPriority;
  dueTime?: string;
}

interface SmartSplitModalProps {
  open: boolean;
  onClose: () => void;
  onAdd: (subtasks: Array<{ title: string; priority: TaskPriority; dueTime?: string }>) => Promise<void>;
}

const priorityIcons = {
  urgent: { icon: Flame, color: "text-urgent", bg: "bg-urgent/10" },
  important: { icon: Star, color: "text-important", bg: "bg-important/10" },
  later: { icon: Clock, color: "text-later", bg: "bg-later/10" },
};

export function SmartSplitModal({ open, onClose, onAdd }: SmartSplitModalProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const reset = () => {
    setInput("");
    setSubtasks([]);
    setSelected(new Set());
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSplit = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("split-task", {
        body: { input: input.trim() },
      });
      if (error) throw error;
      if (data?.error) {
        if (data.error.includes("Rate")) toast.error("تجاوزت الحد، حاول لاحقاً");
        else if (data.error.includes("Payment")) toast.error("تم استنفاد الرصيد");
        else toast.error("خطأ في التقسيم");
        return;
      }
      const list: Subtask[] = data?.subtasks || [];
      if (list.length === 0) {
        toast.error("لم نتمكن من تقسيم المهمة");
        return;
      }
      setSubtasks(list);
      setSelected(new Set(list.map((_, i) => i)));
    } catch (err) {
      console.error(err);
      toast.error("تعذّر الاتصال بالذكاء الاصطناعي");
    } finally {
      setLoading(false);
    }
  };

  const toggle = (i: number) => {
    const next = new Set(selected);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    setSelected(next);
  };

  const handleAddAll = async () => {
    const chosen = subtasks.filter((_, i) => selected.has(i));
    if (chosen.length === 0) return;
    await onAdd(chosen);
    toast.success(`تمت إضافة ${chosen.length} خطوات!`);
    handleClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-w-lg" dir="rtl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            تقسيم ذكي للمهمة
          </DialogTitle>
          <DialogDescription>
            اكتب مهمة كبيرة أو مشروع، وسيقسّمها الذكاء الاصطناعي إلى خطوات صغيرة
          </DialogDescription>
        </DialogHeader>

        {subtasks.length === 0 ? (
          <div className="space-y-3">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="مثال: تجهيز عرض تقديمي عن المبيعات للربع الأخير"
              rows={3}
              className="resize-none"
              disabled={loading}
            />
            <Button
              onClick={handleSplit}
              disabled={loading || !input.trim()}
              className="w-full font-bold"
            >
              {loading ? (
                <><Loader2 className="w-4 h-4 ml-2 animate-spin" /> جاري التقسيم...</>
              ) : (
                <><Sparkles className="w-4 h-4 ml-2" /> قسّم المهمة</>
              )}
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              اختر الخطوات التي تريد إضافتها ({selected.size} / {subtasks.length})
            </p>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              <AnimatePresence>
                {subtasks.map((s, i) => {
                  const cfg = priorityIcons[s.priority];
                  const Icon = cfg.icon;
                  const isSelected = selected.has(i);
                  return (
                    <motion.button
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={() => toggle(i)}
                      className={cn(
                        "w-full text-right rounded-xl border-2 p-3 flex items-center gap-3 transition-all",
                        isSelected
                          ? "border-primary bg-primary/5"
                          : "border-border bg-card hover:border-primary/30"
                      )}
                    >
                      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center shrink-0", cfg.bg)}>
                        <Icon className={cn("w-4 h-4", cfg.color)} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">{s.title}</p>
                        {s.dueTime && (
                          <p className="text-xs text-muted-foreground">⏰ {s.dueTime}</p>
                        )}
                      </div>
                      <div
                        className={cn(
                          "w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0",
                          isSelected ? "bg-primary border-primary" : "border-muted-foreground/30"
                        )}
                      >
                        {isSelected && <Check className="w-3 h-3 text-primary-foreground" />}
                      </div>
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={reset} className="flex-1">
                إعادة
              </Button>
              <Button onClick={handleAddAll} disabled={selected.size === 0} className="flex-1 font-bold">
                إضافة {selected.size}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
