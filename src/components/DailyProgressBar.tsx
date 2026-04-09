import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, PartyPopper, Sparkles } from "lucide-react";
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
    <div className="mb-5 relative">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <motion.div
            animate={isComplete ? { rotate: [0, 15, -15, 0] } : {}}
            transition={{ duration: 0.5, repeat: isComplete ? Infinity : 0, repeatDelay: 2 }}
          >
            {isComplete ? (
              <Sparkles className="w-4 h-4 text-[hsl(var(--success))]" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
            )}
          </motion.div>
          <span className="text-xs font-medium text-muted-foreground">تقدم اليوم</span>
        </div>
        <motion.span
          key={completed}
          initial={{ scale: 1.3, color: "hsl(var(--primary))" }}
          animate={{ scale: 1, color: "hsl(var(--foreground))" }}
          className="text-xs font-bold"
        >
          {completed}/{total} ({percentage}%)
        </motion.span>
      </div>
      <div className="h-2.5 bg-muted/60 rounded-full overflow-hidden backdrop-blur-sm">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(percentage, 100)}%` }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className={`h-full rounded-full bg-gradient-to-l ${getProgressColor()} relative`}
        >
          {percentage > 10 && (
            <div className="absolute inset-0 bg-gradient-to-l from-white/20 to-transparent rounded-full" />
          )}
        </motion.div>
      </div>

      <AnimatePresence>
        {showConfetti && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute -top-1 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-[hsl(var(--success))]/15 text-[hsl(var(--success))] px-4 py-2 rounded-full border border-[hsl(var(--success))]/25 backdrop-blur-sm"
          >
            <PartyPopper className="w-4 h-4" />
            <span className="text-xs font-bold">أنجزت كل مهام اليوم! 🎉</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
