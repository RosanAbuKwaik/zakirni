import { motion } from "framer-motion";
import { Target, Clock, Gift, CheckCircle2, Users } from "lucide-react";

interface DailyChallengeProps {
  challenge: {
    title: string;
    description: string;
    icon: string;
    progress: number;
    target: number;
    completed: boolean;
  };
  timeLeft: { hours: number; minutes: number };
  isDuo?: boolean;
}

export function DailyChallenge({ challenge, timeLeft, isDuo }: DailyChallengeProps) {
  const percentage = Math.min(100, Math.round((challenge.progress / challenge.target) * 100));

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className={`gradient-card rounded-2xl border p-4 shadow-card ${
        challenge.completed
          ? "border-[hsl(var(--success))]/30 bg-[hsl(var(--success))]/5"
          : "border-border"
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">{challenge.icon}</span>
          <div>
            <h3 className="font-bold text-sm flex items-center gap-1">
              {isDuo ? <Users className="w-4 h-4 text-primary" /> : <Target className="w-4 h-4 text-primary" />}
              {isDuo ? "تحدي الفريق" : "تحدي اليوم"}
            </h3>
            <p className="text-xs text-muted-foreground">{challenge.description}</p>
          </div>
        </div>

        {challenge.completed ? (
          <div className="flex items-center gap-1 bg-[hsl(var(--success))]/20 px-3 py-1 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5 text-[hsl(var(--success))]" />
            <span className="text-xs font-bold text-[hsl(var(--success))]">مكتمل!</span>
          </div>
        ) : (
          <div className="flex items-center gap-1 text-muted-foreground">
            <Clock className="w-3.5 h-3.5" />
            <span className="text-xs">{timeLeft.hours}س {timeLeft.minutes}د</span>
          </div>
        )}
      </div>

      {/* Progress */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 0.6 }}
            className={`h-full rounded-full ${
              challenge.completed
                ? "bg-[hsl(var(--success))]"
                : "bg-gradient-to-l from-[hsl(var(--primary))] to-[hsl(35,100%,50%)]"
            }`}
          />
        </div>
        <span className="text-xs font-bold min-w-[40px] text-left">
          {challenge.progress}/{challenge.target}
        </span>
      </div>

      {/* Reward */}
      {!challenge.completed && (
        <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
          <Gift className="w-3 h-3 text-primary" />
          <span>المكافأة: +{isDuo ? "75" : "50"} نقطة</span>
        </div>
      )}
    </motion.div>
  );
}
