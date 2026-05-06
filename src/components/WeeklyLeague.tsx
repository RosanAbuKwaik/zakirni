import { motion } from "framer-motion";
import { Trophy } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface Props {
  league: string;
  weeklyPoints: number;
}

const LEAGUES = [
  { key: "bronze", label: "البرونزي", icon: "🥉", color: "hsl(25, 70%, 50%)", min: 0, next: 300 },
  { key: "silver", label: "الفضي", icon: "🥈", color: "hsl(0, 0%, 70%)", min: 300, next: 700 },
  { key: "gold", label: "الذهبي", icon: "🥇", color: "hsl(45, 93%, 58%)", min: 700, next: 1500 },
  { key: "diamond", label: "الماسي", icon: "💎", color: "hsl(199, 89%, 60%)", min: 1500, next: 3000 },
  { key: "legend", label: "الأسطوري", icon: "👑", color: "hsl(280, 80%, 60%)", min: 3000, next: 9999 },
];

export function WeeklyLeague({ league, weeklyPoints }: Props) {
  const idx = Math.max(0, LEAGUES.findIndex((l) => l.key === league));
  const current = LEAGUES[idx] || LEAGUES[0];
  const next = LEAGUES[idx + 1];
  const range = current.next - current.min;
  const progress = Math.min(100, ((weeklyPoints - current.min) / range) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="gradient-card rounded-2xl border border-border p-4 shadow-card"
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold flex items-center gap-2 text-sm">
          <Trophy className="w-4 h-4 text-primary" />
          الدوري الأسبوعي
        </h3>
      </div>

      <div className="flex items-center gap-3 mb-3">
        <motion.div
          animate={{ rotate: [0, -8, 8, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="text-4xl"
          style={{ filter: `drop-shadow(0 0 8px ${current.color}40)` }}
        >
          {current.icon}
        </motion.div>
        <div className="flex-1">
          <p className="font-bold" style={{ color: current.color }}>{current.label}</p>
          <p className="text-xs text-muted-foreground">{weeklyPoints} نقطة هذا الأسبوع</p>
        </div>
      </div>

      <Progress value={progress} className="h-2" />

      {next ? (
        <p className="text-[11px] text-muted-foreground mt-2">
          {Math.max(0, current.next - weeklyPoints)} نقطة لترقية إلى {next.label} {next.icon}
        </p>
      ) : (
        <p className="text-[11px] text-primary mt-2 font-bold">أعلى دوري! 🎉</p>
      )}

      <div className="flex justify-between mt-3 pt-3 border-t border-border/40">
        {LEAGUES.map((l, i) => (
          <div
            key={l.key}
            className={`text-lg transition-all ${i === idx ? "scale-125" : i < idx ? "opacity-60" : "opacity-30 grayscale"}`}
            title={l.label}
          >
            {l.icon}
          </div>
        ))}
      </div>
    </motion.div>
  );
}
