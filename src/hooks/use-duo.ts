import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface DuoPartnership {
  id: string;
  user_1: string;
  user_2: string | null;
  invite_code: string;
  status: string;
  created_at: string;
}

export interface PartnerProfile {
  displayName: string | null;
  totalPoints: number;
  completedToday: number;
  streak: number;
  level: number;
  hearts: number;
}

export interface PartnerTask {
  id: string;
  title: string;
  priority: string;
  completed: boolean;
  assigned_to: string | null;
  user_id: string;
  points: number;
}

export function useDuo() {
  const { user } = useAuth();
  const [partnership, setPartnership] = useState<DuoPartnership | null>(null);
  const [partnerProfile, setPartnerProfile] = useState<PartnerProfile | null>(null);
  const [partnerTasks, setPartnerTasks] = useState<PartnerTask[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPartnership = useCallback(async () => {
    if (!user) {
      setPartnership(null);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from("duo_partnerships")
        .select("*")
        .or(`user_1.eq.${user.id},user_2.eq.${user.id}`)
        .eq("status", "active")
        .maybeSingle();

      if (error) throw error;
      setPartnership(data as DuoPartnership | null);

      if (data && data.status === "active") {
        const partnerId = data.user_1 === user.id ? data.user_2 : data.user_1;
        if (partnerId) {
          await fetchPartnerData(partnerId);
        }
      }
    } catch (error) {
      console.error("Error fetching partnership:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const fetchPartnerData = async (partnerId: string) => {
    try {
      const [profileRes, tasksRes] = await Promise.all([
        supabase
          .from("profiles")
          .select("*")
          .eq("user_id", partnerId)
          .maybeSingle(),
        supabase
          .from("tasks")
          .select("id, title, priority, completed, assigned_to, user_id, points")
          .eq("user_id", partnerId)
          .order("created_at", { ascending: false }),
      ]);

      if (profileRes.data) {
        setPartnerProfile({
          displayName: profileRes.data.display_name,
          totalPoints: profileRes.data.total_points ?? 0,
          completedToday: profileRes.data.completed_today ?? 0,
          streak: profileRes.data.streak ?? 0,
          level: profileRes.data.level ?? 1,
          hearts: profileRes.data.hearts ?? 5,
        });
      }

      if (tasksRes.data) {
        setPartnerTasks(tasksRes.data as PartnerTask[]);
      }
    } catch (error) {
      console.error("Error fetching partner data:", error);
    }
  };

  const createInvite = async (): Promise<string | null> => {
    if (!user) return null;

    try {
      // Check if already in a partnership
      const { data: existing } = await supabase
        .from("duo_partnerships")
        .select("*")
        .or(`user_1.eq.${user.id},user_2.eq.${user.id}`)
        .in("status", ["active", "pending"])
        .maybeSingle();

      if (existing && existing.status === "active") {
        toast.error("أنت بالفعل في شراكة نشطة");
        return null;
      }

      if (existing && existing.status === "pending" && existing.user_1 === user.id) {
        return (existing as DuoPartnership).invite_code;
      }

      const { data, error } = await supabase
        .from("duo_partnerships")
        .insert({ user_1: user.id })
        .select()
        .single();

      if (error) throw error;
      setPartnership(data as DuoPartnership);
      toast.success("تم إنشاء رمز الدعوة!");
      return (data as DuoPartnership).invite_code;
    } catch (error) {
      console.error("Error creating invite:", error);
      toast.error("خطأ في إنشاء الدعوة");
      return null;
    }
  };

  const joinPartnership = async (inviteCode: string): Promise<boolean> => {
    if (!user) return false;

    try {
      const { data: invite, error: findError } = await supabase
        .from("duo_partnerships")
        .select("*")
        .eq("invite_code", inviteCode.trim())
        .eq("status", "pending")
        .maybeSingle();

      if (findError) throw findError;
      if (!invite) {
        toast.error("رمز الدعوة غير صالح أو مستخدم بالفعل");
        return false;
      }

      if ((invite as DuoPartnership).user_1 === user.id) {
        toast.error("لا يمكنك الانضمام لدعوتك الخاصة!");
        return false;
      }

      const { error: updateError } = await supabase
        .from("duo_partnerships")
        .update({ user_2: user.id, status: "active" })
        .eq("id", invite.id);

      if (updateError) throw updateError;

      toast.success("تم الانضمام بنجاح! 🎉");
      await fetchPartnership();
      return true;
    } catch (error) {
      console.error("Error joining partnership:", error);
      toast.error("خطأ في الانضمام للشراكة");
      return false;
    }
  };

  const leavePartnership = async () => {
    if (!user || !partnership) return;

    try {
      const { error } = await supabase
        .from("duo_partnerships")
        .update({ status: "ended" })
        .eq("id", partnership.id);

      if (error) throw error;

      setPartnership(null);
      setPartnerProfile(null);
      setPartnerTasks([]);
      toast.success("تم إنهاء الشراكة");
    } catch (error) {
      console.error("Error leaving partnership:", error);
      toast.error("خطأ في إنهاء الشراكة");
    }
  };

  // Listen for realtime changes
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("duo-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "duo_partnerships" },
        () => {
          fetchPartnership();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchPartnership]);

  useEffect(() => {
    fetchPartnership();
  }, [fetchPartnership]);

  return {
    partnership,
    partnerProfile,
    partnerTasks,
    loading,
    createInvite,
    joinPartnership,
    leavePartnership,
    refetch: fetchPartnership,
    hasPartner: partnership?.status === "active",
  };
}
