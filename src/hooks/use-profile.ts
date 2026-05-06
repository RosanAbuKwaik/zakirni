import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { UserStats } from "@/types/task";

interface Profile {
  displayName: string | null;
  avatarUrl: string | null;
  hearts: number;
  maxHearts: number;
  streakFreeze: boolean;
  league: string;
  chestProgress: number;
  stats: UserStats;
}

export function useProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setProfile({
          displayName: data.display_name,
          avatarUrl: data.avatar_url,
          hearts: data.hearts ?? 5,
          maxHearts: data.max_hearts ?? 5,
          streakFreeze: (data as any).streak_freeze ?? false,
          league: (data as any).league ?? "bronze",
          chestProgress: (data as any).chest_progress ?? 0,
          stats: {
            totalPoints: data.total_points,
            completedToday: data.completed_today,
            streak: data.streak,
            level: data.level,
          },
        });
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return { profile, loading, refetch: fetchProfile };
}
