import { motion, AnimatePresence, type Transition } from "framer-motion";
import { useMemo, useState, useEffect } from "react";
import { MascotMood, MascotContext, getMascotState as getStateFromBank, getIdleNudge } from "@/data/mascot-messages";

interface MascotProps {
  mood?: MascotMood;
  message?: string;
  alternates?: string[];
  size?: "sm" | "md" | "lg";
  className?: string;
  showMessage?: boolean;
  /** Auto-rotate through alternates every N ms while idle */
  rotateMs?: number;
  /** Optional name displayed (e.g. "ذكّي") */
  name?: string;
}

const moodEmojis: Record<MascotMood, string> = {
  happy: "😊",
  excited: "🤩",
  sad: "😢",
  sleeping: "😴",
  cheering: "🥳",
  thinking: "🤔",
  love: "😍",
  proud: "🥹",
  worried: "😟",
  winking: "😉",
};

const moodColors: Record<MascotMood, string> = {
  happy: "from-primary/20 to-primary/5",
  excited: "from-[hsl(var(--success))]/20 to-[hsl(var(--success))]/5",
  sad: "from-[hsl(var(--urgent))]/20 to-[hsl(var(--urgent))]/5",
  sleeping: "from-muted to-muted/50",
  cheering: "from-primary/30 to-[hsl(var(--success))]/10",
  thinking: "from-accent/20 to-accent/5",
  love: "from-[hsl(var(--urgent))]/15 to-primary/10",
  proud: "from-[hsl(var(--success))]/25 to-primary/10",
  worried: "from-[hsl(var(--urgent))]/15 to-accent/5",
  winking: "from-primary/15 to-accent/10",
};

const sizeMap = {
  sm: { container: "w-12 h-12", emoji: "text-xl", msgText: "text-xs" },
  md: { container: "w-16 h-16", emoji: "text-3xl", msgText: "text-sm" },
  lg: { container: "w-24 h-24", emoji: "text-5xl", msgText: "text-base" },
};

export function Mascot({
  mood = "happy",
  message,
  alternates = [],
  size = "md",
  className = "",
  showMessage = true,
  rotateMs = 12000,
  name,
}: MascotProps) {
  const sizeStyles = sizeMap[size];
  const pool = useMemo(() => [message, ...alternates].filter(Boolean) as string[], [message, alternates]);
  const [idx, setIdx] = useState(0);

  // Reset when message changes
  useEffect(() => {
    setIdx(0);
  }, [message]);

  // Auto-rotate
  useEffect(() => {
    if (pool.length <= 1 || rotateMs <= 0) return;
    const t = setInterval(() => setIdx(i => (i + 1) % pool.length), rotateMs);
    return () => clearInterval(t);
  }, [pool.length, rotateMs]);

  const current = pool[idx] || message;

  const bounceAnimation = useMemo(() => {
    const ease = "easeInOut" as const;
    switch (mood) {
      case "excited":
      case "cheering":
      case "proud":
        return {
          y: [0, -8, 0, -4, 0],
          rotate: [0, -5, 5, -3, 0],
          transition: { duration: 1.2, repeat: Infinity, ease } satisfies Transition,
        };
      case "happy":
      case "love":
      case "winking":
        return {
          y: [0, -4, 0],
          scale: [1, 1.05, 1],
          transition: { duration: 2, repeat: Infinity, ease } satisfies Transition,
        };
      case "sad":
      case "worried":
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

  const handleTap = () => {
    if (pool.length > 1) setIdx(i => (i + 1) % pool.length);
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <motion.button
        type="button"
        onClick={handleTap}
        whileTap={{ scale: 0.9 }}
        animate={bounceAnimation}
        aria-label={name ? `${name} — اضغط للرسالة التالية` : "اضغط للرسالة التالية"}
        className={`${sizeStyles.container} rounded-2xl bg-gradient-to-br ${moodColors[mood]} flex items-center justify-center border border-border/50 shadow-lg relative overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
      >
        {(mood === "excited" || mood === "cheering" || mood === "proud") && (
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

        {mood === "sleeping" && (
          <motion.span
            animate={{ opacity: [0, 1, 0], y: [0, -10], x: [0, 5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute -top-1 -right-1 text-xs text-muted-foreground"
          >
            💤
          </motion.span>
        )}

        {(mood === "sad" || mood === "worried") && (
          <motion.span
            animate={{ opacity: [0, 1, 0], y: [0, 6] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute -bottom-0.5 right-2 text-[10px]"
          >
            💧
          </motion.span>
        )}

        <span className={sizeStyles.emoji}>{moodEmojis[mood]}</span>
      </motion.button>

      <AnimatePresence mode="wait">
        {showMessage && current && (
          <motion.div
            key={current}
            initial={{ opacity: 0, x: -10, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 10, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            className={`relative bg-card border border-border rounded-2xl rounded-tr-sm px-4 py-2 shadow-card max-w-[240px] ${sizeStyles.msgText}`}
          >
            {name && (
              <p className="text-[10px] text-muted-foreground font-bold mb-0.5">{name}</p>
            )}
            <p className="text-foreground font-medium leading-relaxed">{current}</p>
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
  maxHearts?: number;
  totalPoints?: number;
  level?: number;
  moodToday?: string | null;
  mascotName?: string;
}) {
  const ctx: MascotContext = {
    streak: stats.streak,
    completedToday: stats.completedToday,
    hearts: stats.hearts,
    maxHearts: stats.maxHearts ?? 5,
    pendingTasks: stats.pendingTasks,
    urgentTasks: stats.urgentTasks,
    totalPoints: stats.totalPoints ?? 0,
    level: stats.level ?? 1,
    moodToday: stats.moodToday,
    mascotName: stats.mascotName,
  };
  return getStateFromBank(ctx);
}

export { getIdleNudge };
export type { MascotMood };
