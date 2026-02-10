import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend, ReferenceLine, ComposedChart, Area,
} from "recharts";
import { Trophy, Target, TrendingUp, Crown, Flame, Medal } from "lucide-react";

const chartTooltipStyle = {
  backgroundColor: "hsl(222, 47%, 14%)",
  border: "1px solid hsl(217, 33%, 25%)",
  borderRadius: "12px",
  color: "hsl(210, 40%, 98%)",
  fontSize: "13px",
  direction: "rtl" as const,
};

interface WeeklyLeaderboardProps {
  weeklyLeaderboard: {
    week: string;
    completed: number;
    points: number;
    created: number;
    rate: number;
  }[];
  weeklyGoalsData: {
    day: string;
    completed: number;
    goal: number;
    achieved: boolean;
  }[];
  stats: {
    totalPoints: number;
    streak: number;
    level: number;
    completedToday: number;
  };
}

export function WeeklyLeaderboard({ weeklyLeaderboard, weeklyGoalsData, stats }: WeeklyLeaderboardProps) {
  const currentWeek = weeklyLeaderboard[weeklyLeaderboard.length - 1];
  const prevWeek = weeklyLeaderboard[weeklyLeaderboard.length - 2];
  const improvement = prevWeek && prevWeek.completed > 0
    ? Math.round(((currentWeek.completed - prevWeek.completed) / prevWeek.completed) * 100)
    : 0;

  const daysAchieved = weeklyGoalsData.filter((d) => d.achieved).length;
  const totalDays = weeklyGoalsData.length;

  return (
    <div className="space-y-6">
      {/* Weekly Hero Stats */}
      <motion.div
        className="gradient-card rounded-2xl border border-border p-6 shadow-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h2 className="text-xl font-bold mb-5 flex items-center gap-2">
          <Trophy className="w-6 h-6 text-primary" />
          <span className="text-gradient-gold">لوحة الصدارة الأسبوعية</span>
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <RankCard
            icon={<Crown className="w-6 h-6 text-primary" />}
            label="المستوى"
            value={stats.level}
            sub={`${stats.totalPoints} نقطة`}
          />
          <RankCard
            icon={<Flame className="w-6 h-6 text-urgent" />}
            label="السلسلة"
            value={`${stats.streak} يوم`}
          />
          <RankCard
            icon={<Target className="w-6 h-6 text-success" />}
            label="أهداف محققة"
            value={`${daysAchieved}/${totalDays}`}
            sub="أيام"
          />
          <RankCard
            icon={<TrendingUp className={`w-6 h-6 ${improvement >= 0 ? "text-success" : "text-urgent"}`} />}
            label="مقارنة بالأسبوع الماضي"
            value={`${improvement >= 0 ? "+" : ""}${improvement}%`}
            sub={improvement >= 0 ? "تحسّن" : "تراجع"}
          />
        </div>
      </motion.div>

      {/* Daily Goals vs Achievement Chart */}
      <motion.div
        className="gradient-card rounded-2xl border border-border p-6 shadow-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-success" />
          الأهداف اليومية مقابل الإنجاز
        </h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={weeklyGoalsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 22%)" />
              <XAxis dataKey="day" tick={{ fill: "hsl(215, 20%, 65%)", fontSize: 12 }} />
              <YAxis tick={{ fill: "hsl(215, 20%, 65%)", fontSize: 12 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Legend wrapperStyle={{ fontSize: "13px", color: "hsl(215, 20%, 65%)" }} />
              <ReferenceLine y={3} stroke="hsl(45, 93%, 58%)" strokeDasharray="5 5" label={{ value: "الهدف", fill: "hsl(45, 93%, 58%)", fontSize: 11 }} />
              <Bar dataKey="completed" name="المنجز" fill="hsl(142, 76%, 36%)" radius={[8, 8, 0, 0]} />
              <Line dataKey="goal" name="الهدف" stroke="hsl(45, 93%, 58%)" strokeWidth={2} dot={false} strokeDasharray="5 5" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Weekly Comparison Chart */}
      <motion.div
        className="gradient-card rounded-2xl border border-border p-6 shadow-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Medal className="w-5 h-5 text-primary" />
          مقارنة الأسابيع
        </h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={weeklyLeaderboard}>
              <defs>
                <linearGradient id="pointsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(45, 93%, 58%)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(45, 93%, 58%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 22%)" />
              <XAxis dataKey="week" tick={{ fill: "hsl(215, 20%, 65%)", fontSize: 11 }} />
              <YAxis yAxisId="left" tick={{ fill: "hsl(215, 20%, 65%)", fontSize: 12 }} />
              <YAxis yAxisId="right" orientation="left" tick={{ fill: "hsl(215, 20%, 65%)", fontSize: 12 }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Legend wrapperStyle={{ fontSize: "13px", color: "hsl(215, 20%, 65%)" }} />
              <Bar yAxisId="left" dataKey="completed" name="مهام منجزة" fill="hsl(142, 76%, 36%)" radius={[8, 8, 0, 0]} />
              <Bar yAxisId="left" dataKey="created" name="مهام مُنشأة" fill="hsl(199, 89%, 48%)" radius={[8, 8, 0, 0]} />
              <Area yAxisId="right" type="monotone" dataKey="points" name="النقاط" stroke="hsl(45, 93%, 58%)" strokeWidth={2} fill="url(#pointsGrad)" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Weekly Completion Rate */}
      <motion.div
        className="gradient-card rounded-2xl border border-border p-6 shadow-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-accent" />
          معدل الإنجاز الأسبوعي
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weeklyLeaderboard}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 22%)" />
              <XAxis dataKey="week" tick={{ fill: "hsl(215, 20%, 65%)", fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fill: "hsl(215, 20%, 65%)", fontSize: 12 }} unit="%" />
              <Tooltip contentStyle={chartTooltipStyle} formatter={(value: number) => `${value}%`} />
              <Line
                type="monotone"
                dataKey="rate"
                name="معدل الإنجاز"
                stroke="hsl(45, 93%, 58%)"
                strokeWidth={3}
                dot={{ fill: "hsl(45, 93%, 58%)", r: 6, strokeWidth: 2, stroke: "hsl(222, 47%, 11%)" }}
                activeDot={{ r: 8 }}
              />
              <ReferenceLine y={80} stroke="hsl(142, 76%, 36%)" strokeDasharray="5 5" label={{ value: "ممتاز", fill: "hsl(142, 76%, 36%)", fontSize: 11 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
}

function RankCard({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string | number; sub?: string }) {
  return (
    <div className="rounded-xl border border-border bg-secondary/30 p-4 text-center">
      <div className="flex justify-center mb-2">{icon}</div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
      {sub && <p className="text-[10px] text-muted-foreground/70 mt-0.5">{sub}</p>}
    </div>
  );
}
