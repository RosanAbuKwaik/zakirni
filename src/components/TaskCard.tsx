import { Check, Clock, Flame, Star, Trash2, Pencil, Repeat, Timer } from "lucide-react";
import { Task, TaskPriority, TaskRecurrence } from "@/types/task";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface TaskCardProps {
  task: Task;
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
  onFocus?: (task: Task) => void;
  index: number;
}

const priorityConfig: Record<TaskPriority, { 
  label: string; 
  icon: React.ReactNode; 
  classes: string;
  badge: string;
  glow: string;
}> = {
  urgent: {
    label: "عاجل",
    icon: <Flame className="w-3.5 h-3.5" />,
    classes: "border-[hsl(var(--urgent))]/25 bg-[hsl(var(--urgent))]/5 hover:border-[hsl(var(--urgent))]/40",
    badge: "bg-[hsl(var(--urgent))] text-[hsl(var(--urgent-foreground))]",
    glow: "hover:shadow-[0_4px_20px_-4px_hsl(var(--urgent)/0.25)]",
  },
  important: {
    label: "مهم",
    icon: <Star className="w-3.5 h-3.5" />,
    classes: "border-[hsl(var(--important))]/25 bg-[hsl(var(--important))]/5 hover:border-[hsl(var(--important))]/40",
    badge: "bg-[hsl(var(--important))] text-[hsl(var(--important-foreground))]",
    glow: "hover:shadow-[0_4px_20px_-4px_hsl(var(--important)/0.25)]",
  },
  later: {
    label: "لاحقاً",
    icon: <Clock className="w-3.5 h-3.5" />,
    classes: "border-[hsl(var(--later))]/25 bg-[hsl(var(--later))]/5 hover:border-[hsl(var(--later))]/40",
    badge: "bg-[hsl(var(--later))] text-[hsl(var(--later-foreground))]",
    glow: "hover:shadow-[0_4px_20px_-4px_hsl(var(--later)/0.25)]",
  },
};

const recurrenceLabels: Record<NonNullable<TaskRecurrence>, string> = {
  daily: "يومياً",
  weekly: "أسبوعياً",
  monthly: "شهرياً",
};

export function TaskCard({ task, onComplete, onDelete, onEdit, onFocus, index }: TaskCardProps) {
  const config = priorityConfig[task.priority];
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -2 }}
      className={cn(
        "group relative rounded-2xl border p-4 transition-all duration-300",
        config.classes,
        config.glow,
        task.completed && "opacity-40 scale-[0.98]"
      )}
    >
      {/* Priority Badge */}
      <div className={cn(
        "absolute -top-2.5 -right-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 shadow-sm",
        config.badge
      )}>
        {config.icon}
        {config.label}
      </div>

      {/* Points */}
      <div className="absolute -top-2.5 -left-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary text-primary-foreground flex items-center gap-0.5 shadow-sm">
        +{task.points}
        <Star className="w-2.5 h-2.5 fill-current" />
      </div>

      <div className="flex items-start gap-3 mt-2">
        {/* Complete Button */}
        <motion.button
          whileTap={{ scale: 0.8 }}
          onClick={() => onComplete(task.id)}
          className={cn(
            "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all shrink-0 mt-0.5",
            task.completed 
              ? "bg-[hsl(var(--success))] border-[hsl(var(--success))] text-[hsl(var(--success-foreground))]" 
              : "border-muted-foreground/40 hover:border-primary hover:bg-primary/10"
          )}
        >
          {task.completed && <Check className="w-3.5 h-3.5" />}
        </motion.button>

        {/* Task Content */}
        <div className="flex-1 min-w-0">
          <h3 className={cn(
            "font-bold text-base leading-tight",
            task.completed && "line-through text-muted-foreground"
          )}>
            {task.title}
          </h3>
          {task.description && (
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          )}
          {(task.dueDate || task.dueTime || task.recurrence) && (
            <div className="flex items-center gap-2 mt-2 text-[10px] text-muted-foreground flex-wrap">
              {(task.dueDate || task.dueTime) && (
                <div className="flex items-center gap-1 bg-muted/50 px-2 py-0.5 rounded-full">
                  <Clock className="w-3 h-3" />
                  {task.dueTime && <span>{task.dueTime}</span>}
                  {task.dueDate && (
                    <span>
                      {new Date(task.dueDate).toLocaleDateString('ar-SA', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </span>
                  )}
                </div>
              )}
              {task.recurrence && (
                <div className="flex items-center gap-1 bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                  <Repeat className="w-3 h-3" />
                  <span>{recurrenceLabels[task.recurrence]}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          {!task.completed && onFocus && (
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={() => onFocus(task)}
              className="p-1.5 rounded-lg hover:bg-primary/10 text-primary transition-colors"
              title="وضع التركيز"
            >
              <Timer className="w-4 h-4" />
            </motion.button>
          )}
          {!task.completed && (
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={() => onEdit(task)}
              className="p-1.5 rounded-lg hover:bg-primary/10 text-primary transition-colors"
              title="تعديل"
            >
              <Pencil className="w-4 h-4" />
            </motion.button>
          )}
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={() => onDelete(task.id)}
            className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive transition-colors"
            title="حذف"
          >
            <Trash2 className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
