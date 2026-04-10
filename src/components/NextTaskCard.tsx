import { motion } from "framer-motion";
import { Task } from "@/types/task";
import { ArrowLeft, Flame, Star, Clock, Zap } from "lucide-react";
import { Button } from "./ui/button";

interface NextTaskCardProps {
  task: Task;
  onComplete: (id: string) => void;
  onFocus: (task: Task) => void;
}

const priorityConfig = {
  urgent: { icon: Flame, label: "عاجل", color: "urgent", gradient: "from-[hsl(var(--urgent))]/20 to-[hsl(var(--urgent))]/5" },
  important: { icon: Star, label: "مهم", color: "important", gradient: "from-[hsl(var(--important))]/20 to-[hsl(var(--important))]/5" },
  later: { icon: Clock, label: "لاحقاً", color: "later", gradient: "from-[hsl(var(--later))]/20 to-[hsl(var(--later))]/5" },
};

export function NextTaskCard({ task, onComplete, onFocus }: NextTaskCardProps) {
  const config = priorityConfig[task.priority];
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", damping: 20 }}
      className={`relative overflow-hidden rounded-2xl border-2 border-primary/30 bg-gradient-to-br ${config.gradient} p-4 shadow-lg`}
    >
      {/* Glow effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
      
      <div className="relative">
        <div className="flex items-center gap-2 mb-2">
          <Zap className="w-4 h-4 text-primary" />
          <span className="text-xs font-bold text-primary uppercase tracking-wider">ابدأ بهذي</span>
        </div>

        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl bg-${config.color}/15 flex items-center justify-center shrink-0`}>
            <Icon className={`w-5 h-5 text-${config.color}`} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-foreground truncate">{task.title}</h3>
            {task.dueTime && (
              <p className="text-xs text-muted-foreground mt-0.5">
                <Clock className="w-3 h-3 inline ml-1" />
                {task.dueTime}
              </p>
            )}
          </div>
          <span className="text-sm font-extrabold text-primary">+{task.points}</span>
        </div>

        <div className="flex gap-2 mt-3">
          <Button
            size="sm"
            className="flex-1 rounded-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={() => onComplete(task.id)}
          >
            ✓ أنجزها الآن
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="rounded-xl border-primary/30 text-primary hover:bg-primary/10"
            onClick={() => onFocus(task)}
          >
            <Clock className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
