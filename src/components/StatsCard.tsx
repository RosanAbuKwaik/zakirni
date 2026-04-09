import { Trophy, Flame, Target, Zap, Award, Quote } from "lucide-react";
import { UserStats } from "@/types/task";
import { getTodayQuote } from "@/data/quotes";
import { motion } from "framer-motion";

interface StatsCardProps {
  stats: UserStats;
  unlockedAchievements?: number;
  totalAchievements?: number;
}

export function StatsCard({ stats, unlockedAchievements = 0, totalAchievements = 0 }: StatsCardProps) {
  const levelProgress = (stats.totalPoints % 100) / 100;
  const quote = getTodayQuote();
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="gradient-card rounded-2xl border border-border/60 p-5 shadow-card"
    >
      {/* Level & Points Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <motion.div
            whileHover={{ scale: 1.1, rotate: 5 }}
            className="w-12 h-12 rounded-xl gradient-gold flex items-center justify-center shadow-gold"
          >
            <Trophy className="w-6 h-6 text-primary-foreground" />
          </motion.div>
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">المستوى</p>
            <p className="text-2xl font-extrabold text-gradient-gold leading-tight">{stats.level}</p>
          </div>
        </div>
        <div className="text-left">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">النقاط</p>
          <p className="text-2xl font-extrabold leading-tight">{stats.totalPoints}</p>
        </div>
      </div>

      {/* Level Progress */}
      <div className="mb-5">
        <div className="flex justify-between text-[10px] text-muted-foreground mb-1.5">
          <span>تقدم المستوى</span>
          <span className="font-bold">{Math.round(levelProgress * 100)}%</span>
        </div>
        <div className="h-2 bg-muted/50 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${levelProgress * 100}%` }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="h-full gradient-gold rounded-full relative"
          >
            <div className="absolute inset-0 bg-gradient-to-l from-white/20 to-transparent rounded-full" />
          </motion.div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { icon: <Target className="w-4 h-4 text-[hsl(var(--success))]" />, value: stats.completedToday, label: "مهام اليوم" },
          { icon: <Flame className="w-4 h-4 text-[hsl(var(--urgent))]" />, value: stats.streak, label: "أيام متتالية" },
          { icon: <Award className="w-4 h-4 text-primary" />, value: `${unlockedAchievements}/${totalAchievements}`, label: "إنجازات" },
        ].map((stat, i) => (
          <motion.div
            key={i}
            whileHover={{ scale: 1.03 }}
            className="bg-muted/30 rounded-xl p-3 text-center border border-border/30 transition-colors hover:border-border/60"
          >
            <div className="flex justify-center mb-1">{stat.icon}</div>
            <p className="text-lg font-extrabold">{stat.value}</p>
            <p className="text-[9px] text-muted-foreground">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Motivation Message */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-3 p-2.5 rounded-xl bg-primary/8 border border-primary/15"
      >
        <div className="flex items-center gap-2 text-xs">
          <Zap className="w-3.5 h-3.5 text-primary shrink-0" />
          <span className="text-primary font-medium">
            {stats.completedToday >= 3 
              ? "أداء رائع! استمر 🔥" 
              : "أكمل 3 مهام لتحصل على مكافأة!"}
          </span>
        </div>
      </motion.div>

      {/* Daily Quote */}
      <div className="mt-2.5 p-2.5 rounded-xl bg-muted/20 border border-border/30">
        <div className="flex gap-2">
          <Quote className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-0.5" />
          <div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">"{quote.text}"</p>
            <p className="text-[9px] text-muted-foreground/60 mt-0.5">— {quote.author}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
