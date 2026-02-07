import { motion } from "framer-motion";
import { Sun, Sunset, Moon, Flame, Zap } from "lucide-react";

interface WelcomeBannerProps {
  userName?: string | null;
  streak: number;
  pendingTasks: number;
  urgentTasks: number;
}

function getTimeOfDay(): "morning" | "afternoon" | "evening" {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  return "evening";
}

function getGreeting(timeOfDay: "morning" | "afternoon" | "evening", name?: string | null) {
  const nameStr = name ? ` ${name}` : "";
  switch (timeOfDay) {
    case "morning":
      return `صباح الخير${nameStr}! ☀️`;
    case "afternoon":
      return `مساء النشاط${nameStr}! 🌤️`;
    case "evening":
      return `مساء الإنجاز${nameStr}! 🌙`;
  }
}

function getTimeIcon(timeOfDay: "morning" | "afternoon" | "evening") {
  switch (timeOfDay) {
    case "morning":
      return <Sun className="w-5 h-5" />;
    case "afternoon":
      return <Sunset className="w-5 h-5" />;
    case "evening":
      return <Moon className="w-5 h-5" />;
  }
}

function getMessage(streak: number, pendingTasks: number, urgentTasks: number): string {
  if (streak >= 7) {
    return `🔥 سلسلتك وصلت ${streak} أيام! لا توقف!`;
  }
  if (urgentTasks > 0) {
    return `عندك ${urgentTasks} مهام عاجلة، يلا نبدأ! 💪`;
  }
  if (pendingTasks === 0) {
    return "ما عندك مهام حالياً، أضف مهام جديدة! ✨";
  }
  if (streak > 1) {
    return `سلسلتك ${streak} أيام متتالية، استمر! 🚀`;
  }
  return `عندك ${pendingTasks} مهام بانتظارك، خلينا ننجزها! 💪`;
}

export function WelcomeBanner({ userName, streak, pendingTasks, urgentTasks }: WelcomeBannerProps) {
  const timeOfDay = getTimeOfDay();
  const greeting = getGreeting(timeOfDay, userName);
  const message = getMessage(streak, pendingTasks, urgentTasks);

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="gradient-card rounded-2xl border border-border p-4 shadow-card mb-6"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary">
          {getTimeIcon(timeOfDay)}
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="font-bold text-lg">{greeting}</h2>
          <p className="text-sm text-muted-foreground">{message}</p>
        </div>
        {streak > 0 && (
          <div className="flex items-center gap-1 bg-primary/10 px-3 py-1.5 rounded-full">
            <Flame className="w-4 h-4 text-primary" />
            <span className="text-sm font-bold text-primary">{streak}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
