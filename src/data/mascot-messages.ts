// Contextual message bank for "Zakki" mascot — Duolingo-style
export type MascotMood =
  | "happy"
  | "excited"
  | "sad"
  | "sleeping"
  | "cheering"
  | "thinking"
  | "love"
  | "proud"
  | "worried"
  | "winking";

export interface MascotContext {
  streak: number;
  completedToday: number;
  hearts: number;
  maxHearts: number;
  pendingTasks: number;
  urgentTasks: number;
  totalPoints: number;
  level: number;
  moodToday?: string | null; // energized | normal | tired
  mascotName?: string;
}

export interface MascotState {
  mood: MascotMood;
  message: string;
  /** secondary pool to rotate through on tap */
  alternates?: string[];
}

const pick = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

const greetings = {
  morning: [
    "صباح النشاط! يوم جديد وفرص جديدة ☀️",
    "صباح الخير! خلّينا نبدأ بأهم مهمة 🌅",
    "أحلى صباح! جاهز للإنجاز؟ ☕",
  ],
  afternoon: [
    "ظهر مبارك! وقت مثالي للتركيز 🎯",
    "نصف اليوم راح، خلّينا نستثمر الباقي 💪",
  ],
  evening: [
    "مساء الخير! بقي وقت لإنجاز شي حلو 🌇",
    "المساء وقت الإنتاجية الهادية ✨",
  ],
  night: [
    "وقت النوم اقترب! راجع إنجازاتك 🌙",
    "ارتاح، بكرة يوم جديد 💫",
  ],
};

export function getMascotState(ctx: MascotContext): MascotState {
  const hour = new Date().getHours();
  const name = ctx.mascotName || "ذكّي";

  // 🚨 Critical: hearts gone
  if (ctx.hearts <= 0) {
    return {
      mood: "sad",
      message: "قلوبي خلصت 💔 أكمل مهمة تسترجعها",
      alternates: ["لا تستسلم! خطوة وحدة وترجع 💪", "كل بطل يقع، المهم يقوم 🌟"],
    };
  }

  // 😰 Hearts low
  if (ctx.hearts === 1) {
    return {
      mood: "worried",
      message: "باقي قلب واحد بس! خلّي بالك 😰",
      alternates: ["يلا ننجز مهمة قبل ما نخسره ⚡"],
    };
  }

  // 🏆 Streak milestones
  if (ctx.streak >= 30) {
    return {
      mood: "proud",
      message: `${ctx.streak} يوم متتالي! أسطورة! 👑`,
      alternates: [`${name} فخور فيك جداً 🥹`, "هذا اللي اسمه التزام 💯"],
    };
  }
  if (ctx.streak >= 7) {
    return {
      mood: "cheering",
      message: `${ctx.streak} أيام متتالية! استمر 🔥`,
      alternates: ["السلسلة هذي ما تنكسر! 💪", "أنت في القمة الآن 🚀"],
    };
  }
  if (ctx.streak >= 3) {
    return {
      mood: "excited",
      message: `${ctx.streak} أيام متتالية! يلا لا نكسرها 🔥`,
    };
  }

  // 🎉 Performance today
  if (ctx.completedToday >= 10) {
    return {
      mood: "proud",
      message: "ما شاء الله! يوم خرافي 🤯",
      alternates: ["إنتاجية أسطورية! 👏", "خذ راحة، تستاهل ☕"],
    };
  }
  if (ctx.completedToday >= 5) {
    return {
      mood: "excited",
      message: "إنتاجية عالية اليوم! 🔥",
      alternates: ["ماشي على نار! 💥"],
    };
  }
  if (ctx.completedToday >= 3) {
    return {
      mood: "love",
      message: "أداء رائع! كمّل 💪",
    };
  }

  // 😴 Late night
  if (hour >= 23 || hour < 5) {
    return {
      mood: "sleeping",
      message: pick(greetings.night),
      alternates: ["النوم الكافي = إنتاجية بكرة 😴"],
    };
  }

  // 💪 Mood-aware morning
  if (hour < 12) {
    if (ctx.moodToday === "tired") {
      return {
        mood: "happy",
        message: "تعبان؟ ابدأ بمهمة صغيرة بس 🌱",
        alternates: ["خطوة صغيرة أحسن من لا شي 💛"],
      };
    }
    if (ctx.moodToday === "energized") {
      return {
        mood: "excited",
        message: "طاقتك حلوة! استغلها بأهم مهمة 🚀",
      };
    }
    return { mood: "happy", message: pick(greetings.morning) };
  }

  // 🎯 Urgent tasks
  if (ctx.urgentTasks >= 3) {
    return {
      mood: "worried",
      message: `${ctx.urgentTasks} مهام عاجلة! يلا نركّز 🚨`,
    };
  }
  if (ctx.urgentTasks > 0) {
    return {
      mood: "thinking",
      message: `عندك ${ctx.urgentTasks} عاجلة، نبدأ فيها؟ 🎯`,
    };
  }

  // 🧘 No tasks
  if (ctx.pendingTasks === 0) {
    if (ctx.completedToday > 0) {
      return {
        mood: "cheering",
        message: "خلصت كل مهامك! بطل اليوم 🎉",
        alternates: ["استمتع بوقتك، تستاهل 🌴"],
      };
    }
    return {
      mood: "winking",
      message: "ما عندك مهام، أضف وحدة بسيطة؟ ✨",
    };
  }

  // ⏰ Afternoon / evening
  if (hour < 17) {
    return {
      mood: "happy",
      message: pick(greetings.afternoon),
      alternates: [`عندك ${ctx.pendingTasks} مهام، يلا نبدأ 💪`],
    };
  }
  if (hour < 22) {
    return {
      mood: "thinking",
      message: pick(greetings.evening),
      alternates: [`${ctx.pendingTasks} مهام بعد، خلّينا نخلّص أهمها 🎯`],
    };
  }

  return {
    mood: "happy",
    message: `عندك ${ctx.pendingTasks} مهام، يلا نبدأ 💪`,
  };
}

// Idle/contextual nudges for rotation while user is on the page
export function getIdleNudge(ctx: MascotContext): string {
  const pool: string[] = [];
  if (ctx.completedToday === 0 && ctx.pendingTasks > 0) {
    pool.push("أول مهمة هي الأصعب، يلا نبدأ 🚀");
  }
  if (ctx.streak > 0 && ctx.completedToday === 0) {
    pool.push(`لا تكسر سلسلة ${ctx.streak} يوم! مهمة وحدة تكفي 🔥`);
  }
  if (ctx.urgentTasks > 0) {
    pool.push("العاجل أولاً، الأهم بعدها 🎯");
  }
  if (ctx.hearts < ctx.maxHearts) {
    pool.push("أكمل مهام لتسترجع قلوبك 💖");
  }
  pool.push("نَفَس عميق… ثم مهمة وحدة 🌬️");
  pool.push("التركيز 25 دقيقة يصنع الفرق ⏱️");
  pool.push("احتفل بكل إنجاز صغير 🎉");
  return pick(pool);
}
