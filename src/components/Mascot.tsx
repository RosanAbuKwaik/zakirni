import { motion, AnimatePresence, type Transition } from "framer-motion";
import { useMemo } from "react";

type MascotMood = "happy" | "excited" | "sad" | "sleeping" | "cheering" | "thinking" | "love" | "proud" | "focused" | "tired";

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
  proud: "😎",
  focused: "🧐",
  tired: "🥱",
};

const moodColors: Record<MascotMood, string> = {
  happy: "from-primary/20 to-primary/5",
  excited: "from-[hsl(var(--success))]/20 to-[hsl(var(--success))]/5",
  sad: "from-[hsl(var(--urgent))]/20 to-[hsl(var(--urgent))]/5",
  sleeping: "from-muted to-muted/50",
  cheering: "from-primary/30 to-[hsl(var(--success))]/10",
  thinking: "from-accent/20 to-accent/5",
  love: "from-[hsl(var(--urgent))]/15 to-primary/10",
  proud: "from-primary/25 to-accent/10",
  focused: "from-accent/25 to-primary/10",
  tired: "from-muted to-accent/5",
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
      case "proud":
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
      case "tired":
        return {
          scale: [1, 1.03, 1],
          transition: { duration: 3, repeat: Infinity, ease } satisfies Transition,
        };
      case "thinking":
      case "focused":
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
        {/* Sparkle effect for excited/cheering/proud */}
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
        
        {/* Zzz for sleeping */}
        {(mood === "sleeping" || mood === "tired") && (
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

// Pick a deterministic-ish but rotating message based on the day + state
const pick = (arr: string[], seed: number): string => {
  if (arr.length === 0) return "";
  const idx = Math.abs(seed) % arr.length;
  return arr[idx];
};

interface MascotStats {
  streak: number;
  completedToday: number;
  hearts: number;
  pendingTasks: number;
  urgentTasks: number;
  overdueTasks?: number;
  level?: number;
  totalPoints?: number;
  completionRate?: number; // 0..1 of today's tasks completed
}

// Helper to determine mascot mood based on user state
export function getMascotState(stats: MascotStats): { mood: MascotMood; message: string } {
  const now = new Date();
  const hour = now.getHours();
  const dayOfYear = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000);
  const seed = dayOfYear + hour;
  const name = "ذكي";

  // Critical: no hearts
  if (stats.hearts <= 0) {
    return {
      mood: "sad",
      message: pick([
        "قلوبك خلصت! أكمل مهام لتسترجعها 💔",
        "لا تيأس! كل مهمة تنجزها تعيد قلباً 💪",
        "نحتاج نعيد القلوب! ابدأ بمهمة سهلة 🎯",
      ], seed),
    };
  }

  // Overdue tasks - highest urgency
  if ((stats.overdueTasks ?? 0) > 0) {
    return {
      mood: "thinking",
      message: pick([
        `عندك ${stats.overdueTasks} مهام فات وقتها! ركّز معي ⏰`,
        "في مهام متأخرة... لازم نلحقها الحين! 🏃",
        "خلّينا ننقذ المهام المتأخرة سوا 🚨",
      ], seed),
    };
  }

  // Low hearts warning
  if (stats.hearts <= 1) {
    return {
      mood: "thinking",
      message: pick([
        "باقي قلب واحد! خلّي بالك 😰",
        "آخر قلب! ركّز ولا تفوّت يوم 🛡️",
      ], seed),
    };
  }

  // Streak milestones
  if (stats.streak >= 30) {
    return {
      mood: "proud",
      message: pick([
        `${stats.streak} يوم متواصل! أسطورة حقيقية 👑`,
        "شهر كامل بدون انقطاع! فخور فيك جداً 🌟",
      ], seed),
    };
  }
  if (stats.streak >= 14) {
    return {
      mood: "cheering",
      message: pick([
        `أسبوعين متتاليين! استمر يا بطل 🔥`,
        `${stats.streak} يوم! العادة صارت جزء منك 💎`,
      ], seed),
    };
  }
  if (stats.streak >= 7) {
    return {
      mood: "cheering",
      message: pick([
        `${stats.streak} أيام متتالية! أنت بطل! 🏆`,
        "أسبوع كامل! العادة بدأت تتكوّن 🌱",
      ], seed),
    };
  }
  if (stats.streak >= 3) {
    return {
      mood: "love",
      message: pick([
        `${stats.streak} أيام متتالية، استمر! 🔥`,
        "السلسلة تكبر! لا تكسرها اليوم 💪",
      ], seed),
    };
  }

  // Completion rate moods
  const rate = stats.completionRate ?? 0;
  if (rate >= 1 && stats.completedToday > 0) {
    return {
      mood: "cheering",
      message: pick([
        "خلّصت كل مهام اليوم! يوم مثالي 🎊",
        "صفر مهام معلّقة! استمتع بإنجازك 🏅",
      ], seed),
    };
  }

  // Productive day
  if (stats.completedToday >= 8) {
    return {
      mood: "proud",
      message: pick([
        "يوم خرافي! أنت في قمة التركيز 💎",
        `${stats.completedToday} مهام؟! يا سلام عليك 🚀`,
      ], seed),
    };
  }
  if (stats.completedToday >= 5) {
    return {
      mood: "excited",
      message: pick([
        "ما شاء الله! إنتاجية عالية اليوم! 🔥",
        `${stats.completedToday} مهام منجزة، كمّل! ⚡`,
      ], seed),
    };
  }
  if (stats.completedToday >= 3) {
    return {
      mood: "love",
      message: pick([
        "أداء رائع! كمّل على هالمستوى! 💪",
        "ثلاث مهام تحت السيطرة، يلا للرابعة 🎯",
      ], seed),
    };
  }

  // Late night
  if (hour >= 23 || hour < 5) {
    return {
      mood: "sleeping",
      message: pick([
        "وقت النوم! ارتاح وكمّل بكرة 🌙",
        "النوم الجيد = إنتاجية بكرة 😴",
      ], seed),
    };
  }

  // Has urgent tasks
  if (stats.urgentTasks > 0) {
    return {
      mood: "focused",
      message: pick([
        `عندك ${stats.urgentTasks} مهام عاجلة! يلا ننجزها 🎯`,
        "ركّز على العاجل أولاً، الباقي ينتظر ⚡",
      ], seed),
    };
  }

  // Evening tired
  if (hour >= 20 && stats.completedToday < 2) {
    return {
      mood: "tired",
      message: pick([
        "اليوم عَ وشك ينتهي... مهمة وحدة بس؟ 🌆",
        "وقت ضيّق، لكن تقدر تخلّص شي بسيط 💡",
      ], seed),
    };
  }

  // Morning motivation
  if (hour >= 5 && hour < 11) {
    if (stats.pendingTasks === 0) {
      return {
        mood: "happy",
        message: pick([
          "صباح فاضي! جرّب تضيف مهمة جديدة ☀️",
          "بداية يوم نظيفة، خطّط بذكاء 🌅",
        ], seed),
      };
    }
    return {
      mood: "happy",
      message: pick([
        "صباح النشاط! يوم جديد وفرص جديدة ☀️",
        `${stats.pendingTasks} مهام تنتظرك. ابدأ بأسهل واحدة 🌟`,
        `يا ${name}يا فخري، يلا نبدأ اليوم بقوة 💪`,
      ], seed),
    };
  }

  // Afternoon slump
  if (hour >= 13 && hour < 17 && stats.completedToday < 2) {
    return {
      mood: "thinking",
      message: pick([
        "وقت ما بعد الظهر... مهمة سريعة تكسر الجمود؟ ⚡",
        "خفّف وتيرة وابدأ بمهمة صغيرة 🎯",
      ], seed),
    };
  }

  // No pending tasks
  if (stats.pendingTasks === 0) {
    return {
      mood: "cheering",
      message: pick([
        "ما عندك مهام! استمتع بوقتك 🎉",
        "وقت فراغ مستحق، أو أضف هدف جديد 🌟",
      ], seed),
    };
  }

  // Level-based encouragement
  if ((stats.level ?? 1) >= 5) {
    return {
      mood: "proud",
      message: pick([
        `مستوى ${stats.level}! خبرتك واضحة، كمّل 💎`,
        `عندك ${stats.pendingTasks} مهام، وأنت قدّها 💪`,
      ], seed),
    };
  }

  // Default
  return {
    mood: "happy",
    message: pick([
      `عندك ${stats.pendingTasks} مهام. يلا نبدأ! 💪`,
      "كل مهمة خطوة قدّام، يلا 🚀",
      "أنا معك! اختر مهمة وابدأ 🎯",
    ], seed),
  };
}
