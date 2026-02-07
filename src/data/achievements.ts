export interface AchievementDefinition {
  key: string;
  title: string;
  description: string;
  icon: string;
  condition: string;
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    key: "first_task",
    title: "البداية القوية",
    description: "أكمل أول مهمة لك",
    icon: "🚀",
    condition: "أكمل مهمة واحدة",
  },
  {
    key: "warrior",
    title: "المحارب",
    description: "أكمل 10 مهام عاجلة",
    icon: "⚔️",
    condition: "أكمل 10 مهام عاجلة",
  },
  {
    key: "streak_7",
    title: "ثابت",
    description: "حافظ على سلسلة 7 أيام متتالية",
    icon: "🔥",
    condition: "سلسلة 7 أيام",
  },
  {
    key: "productive",
    title: "المنتج",
    description: "أكمل 5 مهام في يوم واحد",
    icon: "⚡",
    condition: "5 مهام في يوم واحد",
  },
  {
    key: "gold_star",
    title: "النجم الذهبي",
    description: "اجمع 500 نقطة",
    icon: "⭐",
    condition: "500 نقطة",
  },
  {
    key: "persistent",
    title: "المثابر",
    description: "حافظ على سلسلة 30 يوم متتالية",
    icon: "💎",
    condition: "سلسلة 30 يوم",
  },
  {
    key: "task_master",
    title: "سيد المهام",
    description: "أكمل 50 مهمة إجمالاً",
    icon: "👑",
    condition: "50 مهمة مكتملة",
  },
  {
    key: "speed_runner",
    title: "السريع",
    description: "أكمل 3 مهام في ساعة واحدة",
    icon: "🏃",
    condition: "3 مهام في ساعة",
  },
  {
    key: "level_5",
    title: "المتقدم",
    description: "وصل للمستوى 5",
    icon: "🎯",
    condition: "المستوى 5",
  },
  {
    key: "thousand_points",
    title: "الألفي",
    description: "اجمع 1000 نقطة",
    icon: "🏆",
    condition: "1000 نقطة",
  },
];
