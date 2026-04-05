import { useState, useMemo } from "react";
import { SEOHead } from "@/components/SEOHead";
import { useNavigate } from "react-router-dom";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, RadialBarChart, RadialBar,
  LineChart, Line, Legend,
} from "recharts";
import { ArrowRight, TrendingUp, Target, Zap, CheckCircle2, Clock, BarChart3, PieChart as PieIcon, Activity, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTasks } from "@/hooks/use-tasks";
import { useProfile } from "@/hooks/use-profile";
import { useTaskStats } from "@/hooks/use-task-stats";
import { useKeyboardShortcuts, KeyboardShortcut } from "@/hooks/use-keyboard-shortcuts";
import { KeyboardShortcutsDialog } from "@/components/KeyboardShortcutsDialog";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { WeeklyLeaderboard } from "@/components/WeeklyLeaderboard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const chartTooltipStyle = {
  backgroundColor: "hsl(222, 47%, 14%)",
  border: "1px solid hsl(217, 33%, 25%)",
  borderRadius: "12px",
  color: "hsl(210, 40%, 98%)",
  fontSize: "13px",
  direction: "rtl" as const,
};

export default function Stats() {
  const navigate = useNavigate();
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const { tasks, loading: tasksLoading } = useTasks();
  const { profile, loading: profileLoading } = useProfile();
  const {
    dailyData,
    priorityData,
    completionRate,
    pointsData,
    hourlyData,
    summaryStats,
    recurrenceData,
    weeklyLeaderboard,
    weeklyGoalsData,
  } = useTaskStats(tasks);

  const radialData = useMemo(() => [
    { name: "الإنجاز", value: completionRate, fill: "hsl(45, 93%, 58%)" },
  ], [completionRate]);

  // Keyboard shortcuts for Stats page - MUST be before any early returns
  const shortcuts: KeyboardShortcut[] = [
    { key: "h", description: "العودة للرئيسية", action: () => navigate("/") },
    { key: "Escape", description: "إغلاق النافذة", action: () => setIsShortcutsOpen(false) },
    { key: "?", shift: true, description: "عرض الاختصارات", action: () => setIsShortcutsOpen(true) },
  ];

  useKeyboardShortcuts(shortcuts, !isShortcutsOpen || shortcuts.some(s => s.key === "Escape"));

  if (tasksLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  const stats = profile?.stats;

  return (
    <>
    <SEOHead title="الإحصائيات" description="تابع إحصائيات إنجازك وتقدمك في ذكّرني" path="/stats" />
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/50 border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-7 h-7 text-primary" />
            <h1 className="text-2xl font-bold text-gradient-gold">الإحصائيات</h1>
          </div>
          <Button variant="ghost" onClick={() => navigate("/")} className="gap-2">
            العودة
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Summary Cards */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <SummaryCard icon={<CheckCircle2 className="w-6 h-6 text-success" />} label="مهام منجزة" value={summaryStats.completed} />
          <SummaryCard icon={<Clock className="w-6 h-6 text-later" />} label="مهام معلّقة" value={summaryStats.pending} />
          <SummaryCard icon={<Zap className="w-6 h-6 text-primary" />} label="إجمالي النقاط" value={summaryStats.totalPoints} />
          <SummaryCard icon={<Target className="w-6 h-6 text-important" />} label="اليوم" value={`${summaryStats.todayCompleted}/${summaryStats.todayCreated}`} />
        </motion.div>

        {/* Tabs: Analytics & Leaderboard */}
        <Tabs defaultValue="leaderboard" dir="rtl">
          <TabsList className="w-full md:w-auto bg-secondary/50">
            <TabsTrigger value="leaderboard" className="gap-2">
              <Trophy className="w-4 h-4" />
              لوحة الصدارة
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-2">
              <BarChart3 className="w-4 h-4" />
              التحليلات
            </TabsTrigger>
          </TabsList>

          <TabsContent value="leaderboard" className="mt-6">
            <WeeklyLeaderboard
              weeklyLeaderboard={weeklyLeaderboard}
              weeklyGoalsData={weeklyGoalsData}
              stats={stats ? { totalPoints: stats.totalPoints, streak: stats.streak, level: stats.level, completedToday: stats.completedToday } : { totalPoints: 0, streak: 0, level: 1, completedToday: 0 }}
            />
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Completion Rate Radial */}
              <motion.div className="gradient-card rounded-2xl border border-border p-6 shadow-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  نسبة الإنجاز
                </h3>
                <div className="h-64 flex items-center justify-center relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%" data={radialData} startAngle={90} endAngle={-270}>
                      <RadialBar dataKey="value" cornerRadius={12} background={{ fill: "hsl(217, 33%, 18%)" }} />
                    </RadialBarChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-bold text-gradient-gold">{completionRate}%</span>
                    <span className="text-sm text-muted-foreground">معدل الإنجاز</span>
                  </div>
                </div>
              </motion.div>

              {/* Priority Distribution Pie */}
              <motion.div className="gradient-card rounded-2xl border border-border p-6 shadow-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <PieIcon className="w-5 h-5 text-important" />
                  توزيع الأولويات
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={priorityData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value" label={({ name, value }) => `${name} (${value})`}>
                        {priorityData.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={chartTooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              {/* Weekly Productivity Bar Chart */}
              <motion.div className="gradient-card rounded-2xl border border-border p-6 shadow-card md:col-span-2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-success" />
                  الإنتاجية خلال الأسبوع
                </h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dailyData} barGap={4}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 22%)" />
                      <XAxis dataKey="day" tick={{ fill: "hsl(215, 20%, 65%)", fontSize: 12 }} />
                      <YAxis tick={{ fill: "hsl(215, 20%, 65%)", fontSize: 12 }} />
                      <Tooltip contentStyle={chartTooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: "13px", color: "hsl(215, 20%, 65%)" }} />
                      <Bar dataKey="created" name="أُنشئت" fill="hsl(199, 89%, 48%)" radius={[8, 8, 0, 0]} />
                      <Bar dataKey="completed" name="أُنجزت" fill="hsl(142, 76%, 36%)" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              {/* Points Trend Line */}
              <motion.div className="gradient-card rounded-2xl border border-border p-6 shadow-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-primary" />
                  النقاط المكتسبة
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={pointsData}>
                      <defs>
                        <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="hsl(45, 93%, 58%)" stopOpacity={0.4} />
                          <stop offset="100%" stopColor="hsl(45, 93%, 58%)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 22%)" />
                      <XAxis dataKey="day" tick={{ fill: "hsl(215, 20%, 65%)", fontSize: 12 }} />
                      <YAxis tick={{ fill: "hsl(215, 20%, 65%)", fontSize: 12 }} />
                      <Tooltip contentStyle={chartTooltipStyle} />
                      <Area type="monotone" dataKey="points" name="النقاط" stroke="hsl(45, 93%, 58%)" strokeWidth={3} fill="url(#goldGradient)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              {/* Hourly Activity */}
              <motion.div className="gradient-card rounded-2xl border border-border p-6 shadow-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-accent" />
                  أوقات الذروة
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={hourlyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 22%)" />
                      <XAxis dataKey="hour" tick={{ fill: "hsl(215, 20%, 65%)", fontSize: 10 }} interval={2} />
                      <YAxis tick={{ fill: "hsl(215, 20%, 65%)", fontSize: 12 }} />
                      <Tooltip contentStyle={chartTooltipStyle} />
                      <Bar dataKey="count" name="المهام" fill="hsl(199, 89%, 48%)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              {/* Recurrence Breakdown */}
              <motion.div className="gradient-card rounded-2xl border border-border p-6 shadow-card md:col-span-2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <PieIcon className="w-5 h-5 text-primary" />
                  أنواع المهام حسب التكرار
                </h3>
                <div className="h-64 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={recurrenceData} cx="50%" cy="50%" outerRadius={90} paddingAngle={3} dataKey="value" label={({ name, value }) => value > 0 ? `${name} (${value})` : ""}>
                        {recurrenceData.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={chartTooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
    <KeyboardShortcutsDialog
      isOpen={isShortcutsOpen}
      onClose={() => setIsShortcutsOpen(false)}
    />
    </>
  );
}

function SummaryCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="gradient-card rounded-2xl border border-border p-4 shadow-card text-center">
      <div className="flex justify-center mb-2">{icon}</div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
