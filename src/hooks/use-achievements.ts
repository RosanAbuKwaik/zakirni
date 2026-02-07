import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { ACHIEVEMENTS, AchievementDefinition } from "@/data/achievements";
import { Task } from "@/types/task";
import { UserStats } from "@/types/task";

export interface UnlockedAchievement {
  key: string;
  unlockedAt: Date;
}

export function useAchievements(tasks: Task[], stats: UserStats) {
  const { user } = useAuth();
  const [unlockedKeys, setUnlockedKeys] = useState<Set<string>>(new Set());
  const [newlyUnlocked, setNewlyUnlocked] = useState<AchievementDefinition | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch existing achievements
  const fetchAchievements = useCallback(async () => {
    if (!user) {
      setUnlockedKeys(new Set());
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("achievements")
        .select("achievement_key")
        .eq("user_id", user.id);

      if (error) throw error;

      setUnlockedKeys(new Set((data || []).map((a) => a.achievement_key)));
    } catch (error) {
      console.error("Error fetching achievements:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchAchievements();
  }, [fetchAchievements]);

  // Check achievements
  const checkAndUnlock = useCallback(async () => {
    if (!user || loading) return;

    const completedTasks = tasks.filter((t) => t.completed);
    const completedUrgent = completedTasks.filter((t) => t.priority === "urgent");

    const today = new Date().toISOString().split("T")[0];
    const completedToday = completedTasks.filter(
      (t) => t.createdAt && new Date(t.createdAt).toISOString().split("T")[0] === today
    );

    const conditions: Record<string, boolean> = {
      first_task: completedTasks.length >= 1,
      warrior: completedUrgent.length >= 10,
      streak_7: (stats.streak ?? 0) >= 7,
      productive: completedToday.length >= 5 || (stats.completedToday ?? 0) >= 5,
      gold_star: (stats.totalPoints ?? 0) >= 500,
      persistent: (stats.streak ?? 0) >= 30,
      task_master: completedTasks.length >= 50,
      speed_runner: false, // Complex time-based check, simplified
      level_5: (stats.level ?? 1) >= 5,
      thousand_points: (stats.totalPoints ?? 0) >= 1000,
    };

    for (const achievement of ACHIEVEMENTS) {
      if (unlockedKeys.has(achievement.key)) continue;
      if (!conditions[achievement.key]) continue;

      try {
        const { error } = await supabase.from("achievements").insert({
          user_id: user.id,
          achievement_key: achievement.key,
        });

        if (error) {
          if (error.code === "23505") continue; // Duplicate
          throw error;
        }

        setUnlockedKeys((prev) => new Set([...prev, achievement.key]));
        setNewlyUnlocked(achievement);
        break; // Show one at a time
      } catch (error) {
        console.error("Error unlocking achievement:", error);
      }
    }
  }, [user, tasks, stats, unlockedKeys, loading]);

  useEffect(() => {
    checkAndUnlock();
  }, [checkAndUnlock]);

  const dismissNewAchievement = useCallback(() => {
    setNewlyUnlocked(null);
  }, []);

  const allAchievements = ACHIEVEMENTS.map((a) => ({
    ...a,
    unlocked: unlockedKeys.has(a.key),
  }));

  return {
    achievements: allAchievements,
    unlockedCount: unlockedKeys.size,
    totalCount: ACHIEVEMENTS.length,
    newlyUnlocked,
    dismissNewAchievement,
    loading,
  };
}
