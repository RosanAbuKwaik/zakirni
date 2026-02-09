import { Check, Clock, Flame, Star, Trash2, Pencil, Repeat, Timer } from "lucide-react";
import { Task, TaskPriority, TaskRecurrence } from "@/types/task";
import { cn } from "@/lib/utils";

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
}> = {
  urgent: {
    label: "عاجل",
    icon: <Flame className="w-4 h-4" />,
    classes: "border-urgent/30 bg-urgent/5",
    badge: "bg-urgent text-urgent-foreground",
  },
  important: {
    label: "مهم",
    icon: <Star className="w-4 h-4" />,
    classes: "border-important/30 bg-important/5",
    badge: "bg-important text-important-foreground",
  },
  later: {
    label: "لاحقاً",
    icon: <Clock className="w-4 h-4" />,
    classes: "border-later/30 bg-later/5",
    badge: "bg-later text-later-foreground",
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
    <div
      className={cn(
        "group relative rounded-xl border-2 p-4 transition-all duration-300",
        "hover:shadow-card hover:scale-[1.02] hover:-translate-y-1",
        "animate-slide-up",
        config.classes,
        task.completed && "opacity-50 scale-95"
      )}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* Priority Badge */}
      <div className={cn(
        "absolute -top-2 -right-2 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1",
        config.badge
      )}>
        {config.icon}
        {config.label}
      </div>

      {/* Points */}
      <div className="absolute -top-2 -left-2 px-2 py-1 rounded-full text-xs font-bold bg-primary text-primary-foreground flex items-center gap-1">
        +{task.points}
        <Star className="w-3 h-3 fill-current" />
      </div>

      <div className="flex items-start gap-3 mt-2">
        {/* Complete Button */}
        <button
          onClick={() => onComplete(task.id)}
          className={cn(
            "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all",
            "hover:scale-110",
            task.completed 
              ? "bg-success border-success text-success-foreground" 
              : "border-muted-foreground/50 hover:border-primary"
          )}
        >
          {task.completed && <Check className="w-4 h-4" />}
        </button>

        {/* Task Content */}
        <div className="flex-1 min-w-0">
          <h3 className={cn(
            "font-bold text-lg leading-tight",
            task.completed && "line-through text-muted-foreground"
          )}>
            {task.title}
          </h3>
          {task.description && (
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
              {task.description}
            </p>
          )}
          {(task.dueDate || task.dueTime || task.recurrence) && (
            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground flex-wrap">
              {(task.dueDate || task.dueTime) && (
                <div className="flex items-center gap-1">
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
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {!task.completed && onFocus && (
            <button
              onClick={() => onFocus(task)}
              className="p-2 rounded-lg hover:bg-primary/10 text-primary"
              title="وضع التركيز"
            >
              <Timer className="w-4 h-4" />
            </button>
          )}
          {!task.completed && (
            <button
              onClick={() => onEdit(task)}
              className="p-2 rounded-lg hover:bg-primary/10 text-primary"
              title="تعديل"
            >
              <Pencil className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => onDelete(task.id)}
            className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"
            title="حذف"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
