import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface Reward {
  id: string;
  title: string;
  description: string | null;
  icon: string;
  requiredPoints: number;
  claimed: boolean;
  claimedAt: string | null;
  createdAt: string;
}

export function useRewards() {
  const { user } = useAuth();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRewards = useCallback(async () => {
    if (!user) {
      setRewards([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("custom_rewards")
        .select("*")
        .eq("user_id", user.id)
        .order("required_points", { ascending: true });

      if (error) throw error;

      setRewards(
        (data || []).map((r) => ({
          id: r.id,
          title: r.title,
          description: r.description,
          icon: r.icon ?? "🎁",
          requiredPoints: r.required_points,
          claimed: r.claimed,
          claimedAt: r.claimed_at,
          createdAt: r.created_at,
        }))
      );
    } catch (error) {
      console.error("Error fetching rewards:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchRewards();
  }, [fetchRewards]);

  const addReward = useCallback(
    async (data: { title: string; description?: string; icon: string; requiredPoints: number }) => {
      if (!user) return;
      try {
        const { error } = await supabase.from("custom_rewards").insert({
          user_id: user.id,
          title: data.title,
          description: data.description || null,
          icon: data.icon,
          required_points: data.requiredPoints,
        });
        if (error) throw error;
        await fetchRewards();
      } catch (error) {
        console.error("Error adding reward:", error);
      }
    },
    [user, fetchRewards]
  );

  const claimReward = useCallback(
    async (rewardId: string) => {
      if (!user) return;
      try {
        const { error } = await supabase
          .from("custom_rewards")
          .update({ claimed: true, claimed_at: new Date().toISOString() })
          .eq("id", rewardId)
          .eq("user_id", user.id);
        if (error) throw error;
        await fetchRewards();
      } catch (error) {
        console.error("Error claiming reward:", error);
      }
    },
    [user, fetchRewards]
  );

  const deleteReward = useCallback(
    async (rewardId: string) => {
      if (!user) return;
      try {
        const { error } = await supabase
          .from("custom_rewards")
          .delete()
          .eq("id", rewardId)
          .eq("user_id", user.id);
        if (error) throw error;
        await fetchRewards();
      } catch (error) {
        console.error("Error deleting reward:", error);
      }
    },
    [user, fetchRewards]
  );

  return { rewards, loading, addReward, claimReward, deleteReward, refetch: fetchRewards };
}
