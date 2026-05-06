import { motion, AnimatePresence, type Transition } from "framer-motion";
import { useMemo } from "react";

type MascotMood = "happy" | "excited" | "sad" | "sleeping" | "cheering" | "thinking" | "love";

interface MascotProps {
  mood?: MascotMood;
  message?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  showMessage?: boolean;
}

const moodEmojis: Record<MascotMood, string> = {
  happy: "😊",
  excited: "🤩",
  sad: "😢",
  sleeping: "😴",
  cheering: "🥳",
  thinking: "🤔",
  love: "😍",
};

const moodColors: Record<MascotMood, string> = {
  happy: "from-primary/20 to-primary/5",
  excited: "from-[hsl(var(--success))]/20 to-[hsl(var(--success))]/5",
  sad: "from-[hsl(var(--urgent))]/20 to-[hsl(var(--urgent))]/5",
  sleeping: "from-muted to-muted/50",
  cheering: "from-primary/30 to-[hsl(var(--success))]/10",
  thinking: "from-accent/20 to-accent/5",
  love: "from-[hsl(var(--urgent))]/15 to-primary/10",
};

const sizeMap = {
  sm: { container: "w-12 h-12", emoji: "text-xl", msgText: "text-xs" },
  md: { container: "w-16 h-16", emoji: "text-3xl", msgText: "text-sm" },
  lg: { container: "w-24 h-24", emoji: "text-5xl", msgText: "text-base" },
};

export function Mascot({ mood = "happy", message, size = "md", className = "", showMessage = true }: MascotProps) {
  const sizeStyles = sizeMap[size];

  const bounceAnimation = useMemo(() => {
    const ease = "easeInOut" as const;
    switch (mood) {
      case "excited":
      case "cheering":
        return {
          y: [0, -8, 0, -4, 0],
          rotate: [0, -5, 5, -3, 0],
          transition: { duration: 1.2, repeat: Infinity, ease } satisfies Transition,
        };
      case "happy":
      case "love":
        return {
          y: [0, -4, 0],
          scale: [1, 1.05, 1],
          transition: { duration: 2, repeat: Infinity, ease } satisfies Transition,
        };
      case "sad":
        return {
          y: [0, 2, 0],
          rotate: [0, -2, 2, 0],
          transition: { duration: 3, repeat: Infinity, ease } satisfies Transition,
        };
      case "sleeping":
        return {
          scale: [1, 1.03, 1],
          transition: { duration: 3, repeat: Infinity, ease } satisfies Transition,
        };
      case "thinking":
        return {
          rotate: [0, 3, -3, 0],
          transition: { duration: 2.5, repeat: Infinity, ease } satisfies Transition,
        };
      default:
        return {
          y: [0, -3, 0],
          transition: { duration: 2, repeat: Infinity, ease } satisfies Transition,
        };
    }
  }, [mood]);

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <motion.div
        animate={bounceAnimation}
        className={`${sizeStyles.container} rounded-2xl bg-gradient-to-br ${moodColors[mood]} flex items-center justify-center border border-border/50 shadow-lg relative overflow-hidden`}
      >
        {/* Sparkle effect for excited/cheering */}
        {(mood === "excited" || mood === "cheering") && (
          <>
            <motion.div
              animate={{ opacity: [0, 1, 0], scale: [0.5, 1, 0.5] }}
              transition={{ duration: 1, repeat: Infinity, delay: 0 }}
              className="absolute top-1 right-1 w-1.5 h-1.5 bg-primary rounded-full"
            />
            <motion.div
              animate={{ opacity: [0, 1, 0], scale: [0.5, 1, 0.5] }}
              transition={{ duration: 1, repeat: Infinity, delay: 0.3 }}
              className="absolute bottom-2 left-1 w-1 h-1 bg-primary rounded-full"
            />
          </>
        )}
        
        {/* Zzz for sleeping */}
        {mood === "sleeping" && (
          <motion.span
            animate={{ opacity: [0, 1, 0], y: [0, -10], x: [0, 5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute -top-1 -right-1 text-xs text-muted-foreground"
          >
            💤
          </motion.span>
        )}

        <span className={sizeStyles.emoji}>{moodEmojis[mood]}</span>
      </motion.div>

      <AnimatePresence mode="wait">
        {showMessage && message && (
          <motion.div
            key={message}
            initial={{ opacity: 0, x: -10, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 10, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            className={`relative bg-card border border-border rounded-2xl rounded-tr-sm px-4 py-2 shadow-card max-w-[220px] ${sizeStyles.msgText}`}
          >
            <p className="text-foreground font-medium leading-relaxed">{message}</p>
            {/* Speech bubble arrow */}
            <div className="absolute top-3 -right-1.5 w-3 h-3 bg-card border-t border-r border-border rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Helper to determine mascot mood based on user state
export function getMascotState(stats: {
  streak: number;
  completedToday: number;
  hearts: number;
  pendingTasks: number;
  urgentTasks: number;
}): { mood: MascotMood; message: string } {
  const hour = new Date().getHours();

  // No hearts left
  if (stats.hearts <= 0) {
    return { mood: "sad", message: "قلوبك خلصت! أكمل مهام لتسترجعها 💔" };
  }

  // Low hearts warning
  if (stats.hearts <= 1) {
    return { mood: "thinking", message: "باقي قلب واحد! خلّي بالك 😰" };
  }

  // High streak celebration
  if (stats.streak >= 7) {
    return { mood: "cheering", message: `${stats.streak} أيام متتالية! أنت بطل! 🏆` };
  }

  // Completed many tasks today
  if (stats.completedToday >= 5) {
    return { mood: "excited", message: "ما شاء الله! إنتاجية عالية اليوم! 🔥" };
  }

  if (stats.completedToday >= 3) {
    return { mood: "love", message: "أداء رائع! كمّل على هالمستوى! 💪" };
  }

  // Has urgent tasks
  if (stats.urgentTasks > 0) {
    return { mood: "thinking", message: `عندك ${stats.urgentTasks} مهام عاجلة! يلا ننجزها 🎯` };
  }

  // Late night
  if (hour >= 23 || hour < 5) {
    return { mood: "sleeping", message: "وقت النوم! ارتاح وكمّل بكرة 🌙" };
  }

  // Morning motivation
  if (hour < 12) {
    return { mood: "happy", message: "صباح النشاط! يوم جديد وفرص جديدة ☀️" };
  }

  // No tasks
  if (stats.pendingTasks === 0) {
    return { mood: "cheering", message: "ما عندك مهام! استمتع بوقتك 🎉" };
  }

  // Default
  return { mood: "happy", message: `عندك ${stats.pendingTasks} مهام. يلا نبدأ! 💪` };
}
