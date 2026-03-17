import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Bell, Flame, Trophy, Heart, Target, Zap, Moon } from "lucide-react";
import { Task, UserStats } from "@/types/task";
import { Button } from "@/components/ui/button";

interface SmartNotificationBannerProps {
  stats: UserStats;
  tasks: Task[];
  hearts: number;
  onDismiss?: () => void;
}

interface SmartMessage {
  icon: React.ReactNode;
  text: string;
  type: "motivation" | "warning" | "celebration" | "tip";
  bgClass: string;
}

function getSmartMessages(stats: UserStats, tasks: Task[], hearts: number): SmartMessage[] {
  const messages: SmartMessage[] = [];
  const hour = new Date().getHours();
  const pendingTasks = tasks.filter(t => !t.completed);
  const urgentPending = pendingTasks.filter(t => t.priority === "urgent");

  // Streak celebrations
  if (stats.streak >= 7) {
    messages.push({
      icon: <Flame className="w-4 h-4" />,
      text: `🔥 سلسلة ${stats.streak} أيام! أنت بطل حقيقي!`,
      type: "celebration",
      bgClass: "bg-urgent/10 border-urgent/30 text-urgent",
    });
  } else if (stats.streak >= 3) {
    messages.push({
      icon: <Flame className="w-4 h-4" />,
      text: `${stats.streak} أيام متتالية! لا تكسر السلسلة 💪`,
      type: "motivation",
      bgClass: "bg-important/10 border-important/30 text-important",
    });
  }

  // Level milestone
  if (stats.totalPoints > 0 && stats.totalPoints % 100 < 20) {
    messages.push({
      icon: <Trophy className="w-4 h-4" />,
      text: `مبارك! وصلت للمستوى ${stats.level}! 🎉`,
      type: "celebration",
      bgClass: "bg-primary/10 border-primary/30 text-primary",
    });
  }

  // Low hearts warning
  if (hearts <= 2 && hearts > 0) {
    messages.push({
      icon: <Heart className="w-4 h-4" />,
      text: `تبقى لك ${hearts} قلوب فقط! أنجز مهامك للحصول على المزيد ❤️`,
      type: "warning",
      bgClass: "bg-urgent/10 border-urgent/30 text-urgent",
    });
  }

  // Urgent tasks reminder
  if (urgentPending.length >= 3) {
    messages.push({
      icon: <Zap className="w-4 h-4" />,
      text: `لديك ${urgentPending.length} مهام عاجلة! ابدأ بالأهم أولاً ⚡`,
      type: "warning",
      bgClass: "bg-urgent/10 border-urgent/30 text-urgent",
    });
  }

  // Productivity tips based on time
  if (hour >= 6 && hour < 10 && stats.completedToday === 0) {
    messages.push({
      icon: <Target className="w-4 h-4" />,
      text: "صباح الإنتاجية! ابدأ بمهمة واحدة صغيرة 🌅",
      type: "tip",
      bgClass: "bg-accent/10 border-accent/30 text-accent",
    });
  } else if (hour >= 22 || hour < 5) {
    messages.push({
      icon: <Moon className="w-4 h-4" />,
      text: "وقت الراحة! خطط لمهام الغد واحصل على نوم جيد 🌙",
      type: "tip",
      bgClass: "bg-accent/10 border-accent/30 text-accent",
    });
  }

  // Almost done for the day
  if (pendingTasks.length === 1) {
    messages.push({
      icon: <Target className="w-4 h-4" />,
      text: "باقي مهمة واحدة فقط! أنت على وشك الانتهاء 🎯",
      type: "motivation",
      bgClass: "bg-success/10 border-success/30 text-success",
    });
  }

  // All done celebration
  if (pendingTasks.length === 0 && stats.completedToday > 0) {
    messages.push({
      icon: <Trophy className="w-4 h-4" />,
      text: "أنجزت كل مهامك! أنت نجم اليوم ⭐",
      type: "celebration",
      bgClass: "bg-primary/10 border-primary/30 text-primary",
    });
  }

  return messages;
}

export function SmartNotificationBanner({ stats, tasks, hearts, onDismiss }: SmartNotificationBannerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  const messages = useMemo(() => getSmartMessages(stats, tasks, hearts), [stats, tasks, hearts]);

  // Rotate messages every 8 seconds
  useEffect(() => {
    if (messages.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % messages.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [messages.length]);

  if (messages.length === 0 || dismissed) return null;

  const msg = messages[currentIndex % messages.length];

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentIndex}
        initial={{ opacity: 0, y: -10, height: 0 }}
        animate={{ opacity: 1, y: 0, height: "auto" }}
        exit={{ opacity: 0, y: -10, height: 0 }}
        className={`mb-4 rounded-xl border p-3 flex items-center gap-3 ${msg.bgClass}`}
      >
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {msg.icon}
        </motion.div>
        <span className="flex-1 text-sm font-medium">{msg.text}</span>
        <div className="flex items-center gap-1">
          {messages.length > 1 && (
            <span className="text-[10px] opacity-50">{currentIndex + 1}/{messages.length}</span>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 opacity-50 hover:opacity-100"
            onClick={() => {
              setDismissed(true);
              onDismiss?.();
            }}
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
