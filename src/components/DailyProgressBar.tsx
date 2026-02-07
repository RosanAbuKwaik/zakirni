import { motion } from "framer-motion";
import { CheckCircle2, PartyPopper } from "lucide-react";
import { useState, useEffect } from "react";

interface DailyProgressBarProps {
  completed: number;
  total: number;
}

export function DailyProgressBar({ completed, total }: DailyProgressBarProps) {
  const [showConfetti, setShowConfetti] = useState(false);
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  const isComplete = total > 0 && completed >= total;

  useEffect(() => {
    if (isComplete) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isComplete]);

  if (total === 0) return null;

  const getProgressColor = () => {
    if (percentage >= 100) return "from-[hsl(var(--success))] to-[hsl(142,76%,46%)]";
    if (percentage >= 60) return "from-[hsl(var(--primary))] to-[hsl(35,100%,50%)]";
    if (percentage >= 30) return "from-[hsl(var(--important))] to-[hsl(var(--primary))]";
    return "from-[hsl(var(--urgent))] to-[hsl(var(--important))]";
  };

  return (
    <div className="mb-6 relative">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">تقدم اليوم</span>
        </div>
        <span className="text-sm font-bold">
          {completed}/{total} ({percentage}%)
        </span>
      </div>
      <div className="h-3 bg-muted rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(percentage, 100)}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={`h-full rounded-full bg-gradient-to-l ${getProgressColor()}`}
        />
      </div>

      {/* Confetti effect */}
      {showConfetti && (
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          className="absolute -top-2 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-success/20 text-success px-4 py-2 rounded-full border border-success/30"
        >
          <PartyPopper className="w-4 h-4" />
          <span className="text-sm font-bold">أنجزت كل مهام اليوم! 🎉</span>
        </motion.div>
      )}
    </div>
  );
}
