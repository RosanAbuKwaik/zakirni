import { motion } from "framer-motion";
import { Flame } from "lucide-react";

interface StreakCalendarProps {
  streak: number;
  className?: string;
}

export function StreakCalendar({ streak, className = "" }: StreakCalendarProps) {
  const days = ["ح", "ن", "ث", "ر", "خ", "ج", "س"];
  const today = new Date().getDay(); // 0=Sun
  
  // Calculate which days in the week had activity based on streak
  const activeDays: boolean[] = days.map((_, i) => {
    const dayIndex = i; // 0=Sun mapped to Arabic days
    const daysAgo = (today - dayIndex + 7) % 7;
    return daysAgo < streak && daysAgo >= 0;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`gradient-card rounded-2xl border border-border p-4 shadow-card ${className}`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-2xl"
          >
            🔥
          </motion.div>
          <div>
            <p className="text-xs text-muted-foreground">السلسلة</p>
            <p className="text-2xl font-extrabold text-primary leading-none">
              {streak} <span className="text-sm font-normal text-muted-foreground">يوم</span>
            </p>
          </div>
        </div>
        {streak >= 7 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="bg-primary/15 text-primary text-xs font-bold px-3 py-1 rounded-full"
          >
            🏆 أسبوع كامل!
          </motion.div>
        )}
      </div>

      {/* Weekly Calendar */}
      <div className="grid grid-cols-7 gap-1.5">
        {days.map((day, i) => {
          const isToday = i === today;
          const isActive = activeDays[i];
          return (
            <motion.div
              key={day}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="flex flex-col items-center gap-1"
            >
              <span className="text-[10px] text-muted-foreground">{day}</span>
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-all ${
                  isToday
                    ? "bg-primary text-primary-foreground ring-2 ring-primary/30"
                    : isActive
                    ? "bg-primary/20 text-primary"
                    : "bg-muted/50 text-muted-foreground"
                }`}
              >
                {isActive || isToday ? (
                  <Flame className="w-3.5 h-3.5" />
                ) : (
                  <span className="opacity-30">—</span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
