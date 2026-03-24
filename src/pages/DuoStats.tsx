import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Users, Trophy, Flame, Zap, Target, CheckCircle2, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDuo } from "@/hooks/use-duo";
import { useTasks } from "@/hooks/use-tasks";
import { useProfile } from "@/hooks/use-profile";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const chartTooltipStyle = {
  backgroundColor: "hsl(222, 47%, 14%)",
  border: "1px solid hsl(217, 33%, 25%)",
  borderRadius: "12px",
  color: "hsl(210, 40%, 98%)",
  fontSize: "13px",
  direction: "rtl" as const,
};

export default function DuoStats() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { partnership, partnerProfile, partnerTasks, hasPartner } = useDuo();
  const { tasks, loading: tasksLoading } = useTasks();
  const { profile, loading: profileLoading } = useProfile();

  const stats = useMemo(() => {
    if (!profile || !partnerProfile) return null;

    const myCompleted = tasks.filter(t => t.completed).length;
    const myPending = tasks.filter(t => !t.completed).length;
    const partnerCompleted = partnerTasks.filter(t => t.completed).length;
    const partnerPending = partnerTasks.filter(t => !t.completed).length;

    const myAssignedToPartner = tasks.filter(t => (t as any).assigned_to && (t as any).assigned_to !== user?.id).length;
    const partnerAssignedToMe = partnerTasks.filter(t => t.assigned_to === user?.id).length;

    return {
      myPoints: profile.stats?.totalPoints ?? 0,
      partnerPoints: partnerProfile.totalPoints,
      myCompleted,
      partnerCompleted,
      myPending,
      partnerPending,
      myStreak: profile.stats?.streak ?? 0,
      partnerStreak: partnerProfile.streak,
      myLevel: profile.stats?.level ?? 1,
      partnerLevel: partnerProfile.level,
      totalCombined: myCompleted + partnerCompleted,
      combinedPoints: (profile.stats?.totalPoints ?? 0) + partnerProfile.totalPoints,
      assignedToPartner: myAssignedToPartner,
      assignedToMe: partnerAssignedToMe,
    };
  }, [profile, partnerProfile, tasks, partnerTasks, user]);

  const comparisonData = useMemo(() => {
    if (!stats) return [];
    return [
      { category: "النقاط", أنت: stats.myPoints, الشريك: stats.partnerPoints },
      { category: "المنجزة", أنت: stats.myCompleted, الشريك: stats.partnerCompleted },
      { category: "السلسلة", أنت: stats.myStreak, الشريك: stats.partnerStreak },
      { category: "المستوى", أنت: stats.myLevel, الشريك: stats.partnerLevel },
    ];
  }, [stats]);

  if (tasksLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!hasPartner) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-4">
        <Users className="w-16 h-16 text-muted-foreground" />
        <h2 className="text-xl font-bold">ليس لديك شريك بعد</h2>
        <p className="text-muted-foreground text-center">
          اذهب للصفحة الرئيسية وأنشئ دعوة أو انضم لشريك لرؤية الإحصائيات المشتركة
        </p>
        <Button onClick={() => navigate("/")} className="gap-2">
          العودة
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    );
  }

  if (!stats) return null;

  const leader = stats.myPoints >= stats.partnerPoints ? "أنت" : (partnerProfile?.displayName || "الشريك");
  const leadDiff = Math.abs(stats.myPoints - stats.partnerPoints);

  return (
    <div className="min-h-screen pb-12">
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/50 border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="w-7 h-7 text-accent" />
            <h1 className="text-2xl font-bold text-gradient-gold">إحصائيات Duo</h1>
          </div>
          <Button variant="ghost" onClick={() => navigate("/")} className="gap-2">
            العودة
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Combined Stats */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <StatCard icon={<Trophy className="w-6 h-6 text-primary" />} label="النقاط المشتركة" value={stats.combinedPoints} />
          <StatCard icon={<CheckCircle2 className="w-6 h-6 text-success" />} label="المهام المنجزة معاً" value={stats.totalCombined} />
          <StatCard icon={<Target className="w-6 h-6 text-important" />} label="مهام مُسندة لك" value={stats.assignedToMe} />
          <StatCard icon={<Zap className="w-6 h-6 text-accent" />} label="مهام أسندتها" value={stats.assignedToPartner} />
        </motion.div>

        {/* Leader Badge */}
        <motion.div
          className="gradient-card rounded-2xl border border-accent/30 p-6 shadow-card text-center"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Trophy className="w-10 h-10 text-primary mx-auto mb-2" />
          {leadDiff === 0 ? (
            <p className="text-lg font-bold">تعادل مثالي! ⚡ أنتم فريق رائع</p>
          ) : (
            <>
              <p className="text-lg font-bold">{leader} في المقدمة! 🏆</p>
              <p className="text-sm text-muted-foreground mt-1">
                بفارق {leadDiff} نقطة
              </p>
            </>
          )}
        </motion.div>

        {/* VS Cards */}
        <motion.div
          className="grid grid-cols-2 gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <div className={cn(
            "rounded-2xl border p-5 text-center",
            stats.myPoints >= stats.partnerPoints ? "bg-primary/10 border-primary/30" : "bg-muted border-border"
          )}>
            <p className="text-sm text-muted-foreground mb-1">أنت</p>
            <p className="text-3xl font-bold text-primary">{stats.myPoints}</p>
            <div className="flex items-center justify-center gap-3 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Flame className="w-3 h-3 text-urgent" />{stats.myStreak}</span>
              <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-primary" />مستوى {stats.myLevel}</span>
            </div>
            <p className="text-xs mt-2">{stats.myCompleted} منجزة · {stats.myPending} متبقية</p>
          </div>

          <div className={cn(
            "rounded-2xl border p-5 text-center",
            stats.partnerPoints > stats.myPoints ? "bg-primary/10 border-primary/30" : "bg-muted border-border"
          )}>
            <p className="text-sm text-muted-foreground mb-1">{partnerProfile?.displayName || "الشريك"}</p>
            <p className="text-3xl font-bold text-primary">{stats.partnerPoints}</p>
            <div className="flex items-center justify-center gap-3 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Flame className="w-3 h-3 text-urgent" />{stats.partnerStreak}</span>
              <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-primary" />مستوى {stats.partnerLevel}</span>
            </div>
            <p className="text-xs mt-2">{stats.partnerCompleted} منجزة · {stats.partnerPending} متبقية</p>
          </div>
        </motion.div>

        {/* Comparison Chart */}
        <motion.div
          className="gradient-card rounded-2xl border border-border p-6 shadow-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-success" />
            مقارنة الأداء
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} barGap={8}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 22%)" />
                <XAxis dataKey="category" tick={{ fill: "hsl(215, 20%, 65%)", fontSize: 12 }} />
                <YAxis tick={{ fill: "hsl(215, 20%, 65%)", fontSize: 12 }} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Legend wrapperStyle={{ fontSize: "13px", color: "hsl(215, 20%, 65%)" }} />
                <Bar dataKey="أنت" fill="hsl(45, 93%, 58%)" radius={[8, 8, 0, 0]} />
                <Bar dataKey="الشريك" fill="hsl(199, 89%, 48%)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Milestones */}
        <motion.div
          className="gradient-card rounded-2xl border border-border p-6 shadow-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-primary" />
            إنجازات الفريق
          </h3>
          <div className="space-y-3">
            <Milestone label="أول مهمة مشتركة" reached={stats.totalCombined >= 1} />
            <Milestone label="10 مهام معاً" reached={stats.totalCombined >= 10} />
            <Milestone label="50 مهمة معاً" reached={stats.totalCombined >= 50} />
            <Milestone label="100 نقطة مشتركة" reached={stats.combinedPoints >= 100} />
            <Milestone label="500 نقطة مشتركة" reached={stats.combinedPoints >= 500} />
            <Milestone label="1000 نقطة مشتركة" reached={stats.combinedPoints >= 1000} />
          </div>
        </motion.div>
      </main>
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="gradient-card rounded-2xl border border-border p-4 shadow-card text-center">
      <div className="flex justify-center mb-2">{icon}</div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function Milestone({ label, reached }: { label: string; reached: boolean }) {
  return (
    <div className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
      reached ? "bg-success/10 border border-success/30" : "bg-muted/50 border border-border opacity-60"
    )}>
      <div className={cn(
        "w-6 h-6 rounded-full flex items-center justify-center text-xs",
        reached ? "bg-success text-success-foreground" : "bg-muted-foreground/30 text-muted-foreground"
      )}>
        {reached ? "✓" : "○"}
      </div>
      <span className={cn("text-sm font-medium", reached && "text-success")}>{label}</span>
      {reached && <span className="mr-auto text-xs">🎉</span>}
    </div>
  );
}
