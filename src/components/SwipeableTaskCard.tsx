import { useState, useRef } from "react";
import { motion, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { Check, Trash2 } from "lucide-react";
import { Task } from "@/types/task";
import { TaskCard } from "./TaskCard";
import { useIsMobile } from "@/hooks/use-mobile";

interface SwipeableTaskCardProps {
  task: Task;
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
  onFocus?: (task: Task) => void;
  index: number;
}

const SWIPE_THRESHOLD = 100;

export function SwipeableTaskCard({ task, onComplete, onDelete, onEdit, onFocus, index }: SwipeableTaskCardProps) {
  const isMobile = useIsMobile();
  const [isDismissed, setIsDismissed] = useState(false);
  const x = useMotionValue(0);
  
  // Right swipe (complete) - green background
  const rightBgOpacity = useTransform(x, [0, SWIPE_THRESHOLD], [0, 1]);
  const rightIconScale = useTransform(x, [0, SWIPE_THRESHOLD], [0.5, 1.2]);
  
  // Left swipe (delete) - red background
  const leftBgOpacity = useTransform(x, [0, -SWIPE_THRESHOLD], [0, 1]);
  const leftIconScale = useTransform(x, [0, -SWIPE_THRESHOLD], [0.5, 1.2]);

  if (!isMobile) {
    return (
      <TaskCard
        task={task}
        onComplete={onComplete}
        onDelete={onDelete}
        onEdit={onEdit}
        onFocus={onFocus}
        index={index}
      />
    );
  }

  const handleDragEnd = (_: any, info: PanInfo) => {
    const offset = info.offset.x;
    if (offset > SWIPE_THRESHOLD && !task.completed) {
      setIsDismissed(true);
      setTimeout(() => onComplete(task.id), 300);
    } else if (offset < -SWIPE_THRESHOLD) {
      setIsDismissed(true);
      setTimeout(() => onDelete(task.id), 300);
    }
  };

  return (
    <motion.div
      className="relative overflow-hidden rounded-xl"
      initial={{ opacity: 1, height: "auto" }}
      animate={isDismissed ? { opacity: 0, height: 0, marginBottom: 0 } : { opacity: 1 }}
      transition={{ duration: 0.3 }}
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* Complete background (right swipe) */}
      <motion.div
        className="absolute inset-0 flex items-center justify-start px-6 rounded-xl bg-success"
        style={{ opacity: rightBgOpacity }}
      >
        <motion.div style={{ scale: rightIconScale }}>
          <Check className="w-8 h-8 text-success-foreground" />
        </motion.div>
        <span className="mr-2 text-success-foreground font-bold text-sm">إكمال</span>
      </motion.div>

      {/* Delete background (left swipe) */}
      <motion.div
        className="absolute inset-0 flex items-center justify-end px-6 rounded-xl bg-destructive"
        style={{ opacity: leftBgOpacity }}
      >
        <span className="ml-2 text-destructive-foreground font-bold text-sm">حذف</span>
        <motion.div style={{ scale: leftIconScale }}>
          <Trash2 className="w-8 h-8 text-destructive-foreground" />
        </motion.div>
      </motion.div>

      {/* Draggable card */}
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.7}
        onDragEnd={handleDragEnd}
        style={{ x }}
        className="relative z-10"
      >
        <TaskCard
          task={task}
          onComplete={onComplete}
          onDelete={onDelete}
          onEdit={onEdit}
          onFocus={onFocus}
          index={0}
        />
      </motion.div>
    </motion.div>
  );
}
