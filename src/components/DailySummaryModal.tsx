import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Task, UserStats } from "@/types/task";
import { Trophy, Target, Flame, Star, Clock, TrendingUp, Sparkles } from "lucide-react";
import { useMemo } from "react";

interface DailySummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  stats: UserStats;
}

export function DailySummaryModal({ isOpen, onClose, tasks, stats }: DailySummaryModalProps) {
  const summary = useMemo(() => {
    const completed = tasks.filter(t => t.completed);
    const pending = tasks.filter(t => !t.completed);
    const pointsEarned = completed.reduce((acc, t) => acc + t.points, 0);
    
    const urgentCompleted = completed.filter(t => t.priority === 'urgent').length;
    const importantCompleted = completed.filter(t => t.priority === 'important').length;
    const laterCompleted = completed.filter(t => t.priority === 'later').length;
    
    const urgentPending = pending.filter(t => t.priority === 'urgent').length;
    const importantPending = pending.filter(t => t.priority === 'important').length;
    const laterPending = pending.filter(t => t.priority === 'later').length;
    
    const completionRate = tasks.length > 0 
      ? Math.round((completed.length / tasks.length) * 100) 
      : 0;
    
    return {
      completed,
      pending,
      pointsEarned,
      completionRate,
      urgentCompleted,
      importantCompleted,
      laterCompleted,
      urgentPending,
      importantPending,
      laterPending,
    };
  }, [tasks]);

  const getMotivationalMessage = () => {
    if (summary.completionRate === 100) {
      return "🎉 أداء مذهل! أنجزت كل مهامك اليوم!";
    } else if (summary.completionRate >= 75) {
      return "💪 عمل رائع! أنت قريب جداً من إتمام كل شيء!";
    } else if (summary.completionRate >= 50) {
      return "👍 أنت في المسار الصحيح! استمر!";
    } else if (summary.completionRate >= 25) {
      return "🌱 بداية جيدة! كل خطوة تقربك من هدفك!";
    } else {
      return "✨ يوم جديد = فرصة جديدة! ابدأ الآن!";
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Sparkles className="w-6 h-6 text-primary" />
            ملخص اليوم
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Motivational Message */}
          <div className="text-center p-4 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20">
            <p className="text-lg font-bold">{getMotivationalMessage()}</p>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 rounded-xl bg-success/10 border border-success/20">
              <Trophy className="w-8 h-8 text-success mx-auto mb-2" />
              <p className="text-2xl font-bold text-success">{summary.completed.length}</p>
              <p className="text-sm text-muted-foreground">مهام منجزة</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-muted border border-border">
              <Target className="w-8 h-8 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold">{summary.pending.length}</p>
              <p className="text-sm text-muted-foreground">مهام متبقية</p>
            </div>
          </div>

          {/* Points & Level */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-amber-500" />
                <span className="font-bold">النقاط المكتسبة اليوم</span>
              </div>
              <span className="text-2xl font-bold text-amber-500">+{summary.pointsEarned}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm text-muted-foreground">
              <span>المستوى الحالي</span>
              <span className="font-bold text-foreground">المستوى {stats.level}</span>
            </div>
          </div>

          {/* Completion Progress */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold">نسبة الإنجاز</span>
              <span className="text-lg font-bold text-primary">{summary.completionRate}%</span>
            </div>
            <div className="h-3 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-l from-primary to-accent transition-all duration-500"
                style={{ width: `${summary.completionRate}%` }}
              />
            </div>
          </div>

          {/* Task Breakdown */}
          <div className="space-y-3">
            <h4 className="font-bold">تفصيل المهام</h4>
            
            <div className="flex items-center justify-between text-sm p-2 rounded-lg bg-urgent/10">
              <span className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-urgent" />
                عاجل
              </span>
              <span>
                <span className="text-success font-bold">{summary.urgentCompleted}</span>
                <span className="text-muted-foreground"> / </span>
                <span className="font-bold">{summary.urgentCompleted + summary.urgentPending}</span>
              </span>
            </div>
            
            <div className="flex items-center justify-between text-sm p-2 rounded-lg bg-important/10">
              <span className="flex items-center gap-2">
                <Star className="w-4 h-4 text-important" />
                مهم
              </span>
              <span>
                <span className="text-success font-bold">{summary.importantCompleted}</span>
                <span className="text-muted-foreground"> / </span>
                <span className="font-bold">{summary.importantCompleted + summary.importantPending}</span>
              </span>
            </div>
            
            <div className="flex items-center justify-between text-sm p-2 rounded-lg bg-later/10">
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-later" />
                لاحقاً
              </span>
              <span>
                <span className="text-success font-bold">{summary.laterCompleted}</span>
                <span className="text-muted-foreground"> / </span>
                <span className="font-bold">{summary.laterCompleted + summary.laterPending}</span>
              </span>
            </div>
          </div>

          {/* Streak */}
          <div className="text-center p-3 rounded-xl bg-orange-500/10 border border-orange-500/20">
            <p className="text-sm text-muted-foreground">سلسلة الإنجاز</p>
            <p className="text-2xl font-bold text-orange-500">🔥 {stats.streak} أيام</p>
          </div>

          <Button onClick={onClose} className="w-full">
            استمر في التألق! ✨
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
