import { useMemo } from "react";
import { Task, TaskPriority } from "@/types/task";
import { startOfWeek, endOfWeek, eachDayOfInterval, format, subDays, subWeeks, isToday, isSameDay, isWithinInterval } from "date-fns";
import { ar } from "date-fns/locale";

export interface DailyData {
  day: string;
  completed: number;
  created: number;
}

export interface PriorityData {
  name: string;
  value: number;
  color: string;
}

export interface WeeklyTrend {
  week: string;
  points: number;
  tasks: number;
}

export interface HourlyData {
  hour: string;
  count: number;
}

export function useTaskStats(tasks: Task[]) {
  // Last 7 days productivity
  const dailyData = useMemo((): DailyData[] => {
    const days: DailyData[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dayLabel = isToday(date) ? "اليوم" : format(date, "EEEE", { locale: ar });
      
      const completed = tasks.filter(
        (t) => t.completed && isSameDay(t.createdAt, date)
      ).length;
      const created = tasks.filter(
        (t) => isSameDay(t.createdAt, date)
      ).length;

      days.push({ day: dayLabel, completed, created });
    }
    return days;
  }, [tasks]);

  // Priority distribution
  const priorityData = useMemo((): PriorityData[] => {
    const activeTasks = tasks.filter((t) => !t.completed);
    const urgent = activeTasks.filter((t) => t.priority === "urgent").length;
    const important = activeTasks.filter((t) => t.priority === "important").length;
    const later = activeTasks.filter((t) => t.priority === "later").length;

    return [
      { name: "عاجل", value: urgent, color: "hsl(0, 84%, 60%)" },
      { name: "مهم", value: important, color: "hsl(25, 95%, 53%)" },
      { name: "لاحقاً", value: later, color: "hsl(199, 89%, 48%)" },
    ];
  }, [tasks]);

  // Completion rate
  const completionRate = useMemo(() => {
    if (tasks.length === 0) return 0;
    const completed = tasks.filter((t) => t.completed).length;
    return Math.round((completed / tasks.length) * 100);
  }, [tasks]);

  // Points earned per day (last 7 days)
  const pointsData = useMemo(() => {
    const data: { day: string; points: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dayLabel = isToday(date) ? "اليوم" : format(date, "EEE", { locale: ar });
      
      const dayPoints = tasks
        .filter((t) => t.completed && isSameDay(t.createdAt, date))
        .reduce((sum, t) => sum + t.points, 0);

      data.push({ day: dayLabel, points: dayPoints });
    }
    return data;
  }, [tasks]);

  // Most productive hours
  const hourlyData = useMemo((): HourlyData[] => {
    const hourCounts: Record<number, number> = {};
    tasks
      .filter((t) => t.completed)
      .forEach((t) => {
        const hour = t.createdAt.getHours();
        hourCounts[hour] = (hourCounts[hour] || 0) + 1;
      });

    const data: HourlyData[] = [];
    for (let h = 6; h <= 23; h++) {
      data.push({
        hour: `${h}:00`,
        count: hourCounts[h] || 0,
      });
    }
    return data;
  }, [tasks]);

  // Streak & summary stats
  const summaryStats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const totalPoints = tasks.filter((t) => t.completed).reduce((s, t) => s + t.points, 0);
    const todayCompleted = tasks.filter(
      (t) => t.completed && isToday(t.createdAt)
    ).length;
    const todayCreated = tasks.filter((t) => isToday(t.createdAt)).length;

    return { total, completed, pending, totalPoints, todayCompleted, todayCreated };
  }, [tasks]);

  // Recurrence breakdown
  const recurrenceData = useMemo(() => {
    const recurring = tasks.filter((t) => t.recurrence);
    const daily = recurring.filter((t) => t.recurrence === "daily").length;
    const weekly = recurring.filter((t) => t.recurrence === "weekly").length;
    const monthly = recurring.filter((t) => t.recurrence === "monthly").length;
    const oneTime = tasks.length - recurring.length;

    return [
      { name: "مرة واحدة", value: oneTime, color: "hsl(45, 93%, 58%)" },
      { name: "يومي", value: daily, color: "hsl(142, 76%, 36%)" },
      { name: "أسبوعي", value: weekly, color: "hsl(199, 89%, 48%)" },
      { name: "شهري", value: monthly, color: "hsl(25, 95%, 53%)" },
    ];
  }, [tasks]);

  // Weekly leaderboard data - last 4 weeks comparison
  const weeklyLeaderboard = useMemo(() => {
    const weeks: { week: string; completed: number; points: number; created: number; rate: number }[] = [];
    for (let i = 3; i >= 0; i--) {
      const weekStart = startOfWeek(subWeeks(new Date(), i), { weekStartsOn: 6 });
      const weekEnd = endOfWeek(subWeeks(new Date(), i), { weekStartsOn: 6 });
      const label = i === 0 ? "هذا الأسبوع" : i === 1 ? "الأسبوع الماضي" : `قبل ${i} أسابيع`;

      const weekTasks = tasks.filter((t) => isWithinInterval(t.createdAt, { start: weekStart, end: weekEnd }));
      const completed = weekTasks.filter((t) => t.completed).length;
      const created = weekTasks.length;
      const points = weekTasks.filter((t) => t.completed).reduce((s, t) => s + t.points, 0);
      const rate = created > 0 ? Math.round((completed / created) * 100) : 0;

      weeks.push({ week: label, completed, points, created, rate });
    }
    return weeks;
  }, [tasks]);

  // Daily goals tracking for current week
  const weeklyGoalsData = useMemo(() => {
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 6 });
    const weekEnd = endOfWeek(new Date(), { weekStartsOn: 6 });
    const days = eachDayOfInterval({ start: weekStart, end: weekEnd });
    const dailyGoal = 3; // default goal: 3 tasks per day

    return days.map((day) => {
      const dayLabel = isToday(day) ? "اليوم" : format(day, "EEE", { locale: ar });
      const completed = tasks.filter((t) => t.completed && isSameDay(t.createdAt, day)).length;
      return {
        day: dayLabel,
        completed,
        goal: dailyGoal,
        achieved: completed >= dailyGoal,
      };
    });
  }, [tasks]);

  return {
    dailyData,
    priorityData,
    completionRate,
    pointsData,
    hourlyData,
    summaryStats,
    recurrenceData,
    weeklyLeaderboard,
    weeklyGoalsData,
  };
}
