import { Trophy, Flame, Target, Zap, Award, Quote } from "lucide-react";
import { UserStats } from "@/types/task";
import { getTodayQuote } from "@/data/quotes";

interface StatsCardProps {
  stats: UserStats;
  unlockedAchievements?: number;
  totalAchievements?: number;
}

export function StatsCard({ stats, unlockedAchievements = 0, totalAchievements = 0 }: StatsCardProps) {
  const levelProgress = (stats.totalPoints % 100) / 100;
  const quote = getTodayQuote();
  
  return (
    <div className="gradient-card rounded-2xl border border-border p-6 shadow-card">
      {/* Level & Points Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-xl gradient-gold flex items-center justify-center shadow-gold animate-pulse-gold">
            <Trophy className="w-7 h-7 text-primary-foreground" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">المستوى</p>
            <p className="text-3xl font-bold text-gradient-gold">{stats.level}</p>
          </div>
        </div>
        <div className="text-left">
          <p className="text-sm text-muted-foreground">النقاط</p>
          <p className="text-2xl font-bold">{stats.totalPoints}</p>
        </div>
      </div>

      {/* Level Progress */}
      <div className="mb-6">
        <div className="flex justify-between text-xs text-muted-foreground mb-2">
          <span>تقدم المستوى</span>
          <span>{Math.round(levelProgress * 100)}%</span>
        </div>
        <div className="h-3 bg-muted rounded-full overflow-hidden">
          <div 
            className="h-full gradient-gold rounded-full transition-all duration-500"
            style={{ width: `${levelProgress * 100}%` }}
          />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-muted/50 rounded-xl p-3 text-center">
          <div className="flex justify-center mb-1">
            <Target className="w-5 h-5 text-success" />
          </div>
          <p className="text-xl font-bold">{stats.completedToday}</p>
          <p className="text-[10px] text-muted-foreground">مهام اليوم</p>
        </div>
        <div className="bg-muted/50 rounded-xl p-3 text-center">
          <div className="flex justify-center mb-1">
            <Flame className="w-5 h-5 text-urgent" />
          </div>
          <p className="text-xl font-bold">{stats.streak}</p>
          <p className="text-[10px] text-muted-foreground">أيام متتالية</p>
        </div>
        <div className="bg-muted/50 rounded-xl p-3 text-center">
          <div className="flex justify-center mb-1">
            <Award className="w-5 h-5 text-primary" />
          </div>
          <p className="text-xl font-bold">{unlockedAchievements}/{totalAchievements}</p>
          <p className="text-[10px] text-muted-foreground">إنجازات</p>
        </div>
      </div>

      {/* Motivation Message */}
      <div className="mt-4 p-3 rounded-xl bg-primary/10 border border-primary/20">
        <div className="flex items-center gap-2 text-sm">
          <Zap className="w-4 h-4 text-primary shrink-0" />
          <span className="text-primary font-medium">
            {stats.completedToday >= 3 
              ? "أداء رائع! استمر 🔥" 
              : "أكمل 3 مهام لتحصل على مكافأة!"}
          </span>
        </div>
      </div>

      {/* Daily Quote */}
      <div className="mt-3 p-3 rounded-xl bg-muted/30 border border-border/50">
        <div className="flex gap-2">
          <Quote className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
          <div>
            <p className="text-xs text-muted-foreground leading-relaxed">"{quote.text}"</p>
            <p className="text-[10px] text-muted-foreground/70 mt-1">— {quote.author}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
