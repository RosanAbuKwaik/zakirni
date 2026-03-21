import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Task } from "@/types/task";

interface ChallengeDefinition {
  type: string;
  title: string;
  description: string;
  icon: string;
  isDuo?: boolean;
  check: (tasks: Task[], completedToday: number, partnerCompletedToday?: number) => { current: number; target: number };
}

const CHALLENGES: ChallengeDefinition[] = [
  {
    type: "complete_3",
    title: "أنجز 3 مهام",
    description: "أكمل 3 مهام اليوم",
    icon: "🎯",
    check: (_tasks, completedToday) => ({ current: completedToday, target: 3 }),
  },
  {
    type: "complete_5",
    title: "المنتج",
    description: "أكمل 5 مهام اليوم",
    icon: "⚡",
    check: (_tasks, completedToday) => ({ current: completedToday, target: 5 }),
  },
  {
    type: "complete_urgent",
    title: "قاهر العاجل",
    description: "أكمل جميع المهام العاجلة اليوم",
    icon: "🔥",
    check: (tasks) => {
      const urgentTasks = tasks.filter((t) => t.priority === "urgent");
      const completedUrgent = urgentTasks.filter((t) => t.completed);
      return {
        current: completedUrgent.length,
        target: Math.max(urgentTasks.length, 1),
      };
    },
  },
  {
    type: "add_3",
    title: "التخطيط المسبق",
    description: "أضف 3 مهام جديدة اليوم",
    icon: "📝",
    check: (tasks) => {
      const today = new Date().toISOString().split("T")[0];
      const addedToday = tasks.filter(
        (t) => new Date(t.createdAt).toISOString().split("T")[0] === today
      );
      return { current: addedToday.length, target: 3 };
    },
  },
  {
    type: "complete_important",
    title: "المهام المهمة أولاً",
    description: "أكمل مهمتين مهمتين اليوم",
    icon: "⭐",
    check: (tasks) => {
      const today = new Date().toISOString().split("T")[0];
      const completedImportantToday = tasks.filter(
        (t) =>
          t.priority === "important" &&
          t.completed &&
          new Date(t.createdAt).toISOString().split("T")[0] === today
      );
      return { current: completedImportantToday.length, target: 2 };
    },
  },
];

const DUO_CHALLENGES: ChallengeDefinition[] = [
  {
    type: "duo_complete_6",
    title: "قوة الفريق",
    description: "أكملا معاً 6 مهام اليوم",
    icon: "🤝",
    isDuo: true,
    check: (_tasks, completedToday, partnerCompletedToday = 0) => ({
      current: completedToday + partnerCompletedToday,
      target: 6,
    }),
  },
  {
    type: "duo_both_complete_3",
    title: "توازن مثالي",
    description: "كل شريك يكمل 3 مهام على الأقل",
    icon: "⚖️",
    isDuo: true,
    check: (_tasks, completedToday, partnerCompletedToday = 0) => ({
      current: Math.min(completedToday, partnerCompletedToday),
      target: 3,
    }),
  },
  {
    type: "duo_complete_10",
    title: "ماراثون الإنجاز",
    description: "أكملا معاً 10 مهام اليوم",
    icon: "🏆",
    isDuo: true,
    check: (_tasks, completedToday, partnerCompletedToday = 0) => ({
      current: completedToday + partnerCompletedToday,
      target: 10,
    }),
  },
];

function getTodayChallenge(hasDuo: boolean): ChallengeDefinition {
  const today = new Date();
  const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
  const index = seed % CHALLENGES.length;
  return CHALLENGES[index];
}

function getTodayDuoChallenge(): ChallengeDefinition {
  const today = new Date();
  const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
  const index = seed % DUO_CHALLENGES.length;
  return DUO_CHALLENGES[index];
}

export function useDailyChallenge(tasks: Task[], completedToday: number, partnerCompletedToday?: number, hasPartner?: boolean) {
  const { user } = useAuth();
  const [completed, setCompleted] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);
  const [duoCompleted, setDuoCompleted] = useState(false);
  const [duoJustCompleted, setDuoJustCompleted] = useState(false);

  const challenge = getTodayChallenge(!!hasPartner);
  const progress = challenge.check(tasks, completedToday);
  const isComplete = progress.current >= progress.target;

  const duoChallenge = hasPartner ? getTodayDuoChallenge() : null;
  const duoProgress = duoChallenge ? duoChallenge.check(tasks, completedToday, partnerCompletedToday) : null;
  const isDuoComplete = duoProgress ? duoProgress.current >= duoProgress.target : false;

  // Fetch today's challenge status
  const fetchChallengeStatus = useCallback(async () => {
    if (!user) return;

    const today = new Date().toISOString().split("T")[0];

    try {
      const { data } = await supabase
        .from("daily_challenges")
        .select("completed, challenge_type")
        .eq("user_id", user.id)
        .eq("challenge_date", today);

      if (data) {
        const soloRecord = data.find(d => d.challenge_type === challenge.type);
        if (soloRecord) setCompleted(soloRecord.completed);

        if (duoChallenge) {
          const duoRecord = data.find(d => d.challenge_type === duoChallenge.type);
          if (duoRecord) setDuoCompleted(duoRecord.completed);
        }
      }
    } catch (error) {
      console.error("Error fetching challenge:", error);
    }
  }, [user, challenge.type, duoChallenge?.type]);

  useEffect(() => {
    fetchChallengeStatus();
  }, [fetchChallengeStatus]);

  // Complete solo challenge
  useEffect(() => {
    if (!user || !isComplete || completed) return;

    const completeChallenge = async () => {
      const today = new Date().toISOString().split("T")[0];

      try {
        const { error } = await supabase.from("daily_challenges").upsert(
          {
            user_id: user.id,
            challenge_type: challenge.type,
            challenge_date: today,
            completed: true,
            bonus_points: 50,
          },
          { onConflict: "user_id,challenge_date" }
        );

        if (error) throw error;

        const { data: profile } = await supabase
          .from("profiles")
          .select("total_points, level")
          .eq("user_id", user.id)
          .maybeSingle();

        if (profile) {
          const newPoints = (profile.total_points ?? 0) + 50;
          const newLevel = Math.floor(newPoints / 100) + 1;

          await supabase
            .from("profiles")
            .update({ total_points: newPoints, level: newLevel })
            .eq("user_id", user.id);
        }

        setCompleted(true);
        setJustCompleted(true);
      } catch (error) {
        console.error("Error completing challenge:", error);
      }
    };

    completeChallenge();
  }, [user, isComplete, completed, challenge.type]);

  // Complete duo challenge (bonus 75 points)
  useEffect(() => {
    if (!user || !isDuoComplete || duoCompleted || !duoChallenge) return;

    const completeDuoChallenge = async () => {
      const today = new Date().toISOString().split("T")[0];

      try {
        const { error } = await supabase.from("daily_challenges").insert({
          user_id: user.id,
          challenge_type: duoChallenge.type,
          challenge_date: today,
          completed: true,
          bonus_points: 75,
        });

        if (error) throw error;

        const { data: profile } = await supabase
          .from("profiles")
          .select("total_points, level")
          .eq("user_id", user.id)
          .maybeSingle();

        if (profile) {
          const newPoints = (profile.total_points ?? 0) + 75;
          const newLevel = Math.floor(newPoints / 100) + 1;

          await supabase
            .from("profiles")
            .update({ total_points: newPoints, level: newLevel })
            .eq("user_id", user.id);
        }

        setDuoCompleted(true);
        setDuoJustCompleted(true);
      } catch (error) {
        console.error("Error completing duo challenge:", error);
      }
    };

    completeDuoChallenge();
  }, [user, isDuoComplete, duoCompleted, duoChallenge]);

  const dismissCompletion = useCallback(() => {
    setJustCompleted(false);
  }, []);

  const dismissDuoCompletion = useCallback(() => {
    setDuoJustCompleted(false);
  }, []);

  // Time remaining
  const now = new Date();
  const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
  const hoursLeft = Math.max(0, Math.floor((endOfDay.getTime() - now.getTime()) / 3600000));
  const minutesLeft = Math.max(
    0,
    Math.floor(((endOfDay.getTime() - now.getTime()) % 3600000) / 60000)
  );

  return {
    challenge: {
      ...challenge,
      progress: progress.current,
      target: progress.target,
      completed: completed || isComplete,
    },
    duoChallenge: duoChallenge && duoProgress
      ? {
          ...duoChallenge,
          progress: duoProgress.current,
          target: duoProgress.target,
          completed: duoCompleted || isDuoComplete,
        }
      : null,
    justCompleted,
    duoJustCompleted,
    dismissCompletion,
    dismissDuoCompletion,
    timeLeft: { hours: hoursLeft, minutes: minutesLeft },
  };
}
