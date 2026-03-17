export interface LevelInfo {
  level: number;
  title: string;
  emoji: string;
  requiredPoints: number;
  color: string; // CSS variable name
  milestone?: string;
}

export const LEVELS: LevelInfo[] = [
  { level: 1, title: "مبتدئ", emoji: "🌱", requiredPoints: 0, color: "success" },
  { level: 2, title: "متعلم", emoji: "📚", requiredPoints: 100, color: "success" },
  { level: 3, title: "نشيط", emoji: "⚡", requiredPoints: 200, color: "accent", milestone: "فتحت التحديات اليومية!" },
  { level: 4, title: "مجتهد", emoji: "💪", requiredPoints: 400, color: "accent" },
  { level: 5, title: "متميّز", emoji: "⭐", requiredPoints: 600, color: "primary", milestone: "أصبحت متميزاً!" },
  { level: 6, title: "محترف", emoji: "🔥", requiredPoints: 900, color: "primary" },
  { level: 7, title: "خبير", emoji: "🏆", requiredPoints: 1200, color: "important", milestone: "وصلت لمرتبة الخبراء!" },
  { level: 8, title: "بطل", emoji: "👑", requiredPoints: 1600, color: "important" },
  { level: 9, title: "أسطورة", emoji: "🌟", requiredPoints: 2100, color: "urgent", milestone: "أنت أسطورة حقيقية!" },
  { level: 10, title: "قائد", emoji: "🦅", requiredPoints: 2700, color: "urgent" },
];

export function getLevelInfo(level: number): LevelInfo {
  const clamped = Math.min(Math.max(level, 1), LEVELS.length);
  return LEVELS[clamped - 1];
}

export function getLevelProgress(totalPoints: number): {
  currentLevel: LevelInfo;
  nextLevel: LevelInfo | null;
  progressPercent: number;
  pointsToNext: number;
} {
  let currentIdx = 0;
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (totalPoints >= LEVELS[i].requiredPoints) {
      currentIdx = i;
      break;
    }
  }

  const currentLevel = LEVELS[currentIdx];
  const nextLevel = currentIdx < LEVELS.length - 1 ? LEVELS[currentIdx + 1] : null;

  let progressPercent = 100;
  let pointsToNext = 0;

  if (nextLevel) {
    const range = nextLevel.requiredPoints - currentLevel.requiredPoints;
    const earned = totalPoints - currentLevel.requiredPoints;
    progressPercent = Math.min(Math.round((earned / range) * 100), 100);
    pointsToNext = nextLevel.requiredPoints - totalPoints;
  }

  return { currentLevel, nextLevel, progressPercent, pointsToNext };
}
