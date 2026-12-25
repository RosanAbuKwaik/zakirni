import { useState, useMemo, useEffect, useCallback } from "react";
import { SEOHead } from "@/components/SEOHead";
import { useNavigate } from "react-router-dom";
import { Task, TaskPriority } from "@/types/task";
import { Header } from "@/components/Header";
import { StatsCard } from "@/components/StatsCard";
import { SwipeableTaskCard } from "@/components/SwipeableTaskCard";
import { AddTaskModal } from "@/components/AddTaskModal";
import { EditTaskModal } from "@/components/EditTaskModal";
import { DailySummaryModal } from "@/components/DailySummaryModal";
import { EmptyState } from "@/components/EmptyState";
import { QuickAddBar } from "@/components/QuickAddBar";
import { FloatingVoiceButton } from "@/components/FloatingVoiceButton";
import { BulkAddModal } from "@/components/BulkAddModal";
import { KeyboardShortcutsDialog } from "@/components/KeyboardShortcutsDialog";
import { AchievementsModal } from "@/components/AchievementsModal";
import { AchievementUnlockedToast } from "@/components/AchievementUnlockedToast";
import { WelcomeBanner } from "@/components/WelcomeBanner";
import { DailyProgressBar } from "@/components/DailyProgressBar";
import { DailyChallenge } from "@/components/DailyChallenge";
import { FocusTimerModal } from "@/components/FocusTimerModal";
import { Mascot, getMascotState } from "@/components/Mascot";
import { HeartsDisplay } from "@/components/HeartsDisplay";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { XPGainAnimation } from "@/components/XPGainAnimation";
import { SmartNotificationBanner } from "@/components/SmartNotificationBanner";
import { GuidedTour } from "@/components/GuidedTour";
import { DailyCheckIn } from "@/components/DailyCheckIn";
import { StreakCalendar } from "@/components/StreakCalendar";
import { NextTaskCard } from "@/components/NextTaskCard";
import { RewardChest } from "@/components/RewardChest";
import { StreakFreezeCard } from "@/components/StreakFreezeCard";
import { WeeklyLeague } from "@/components/WeeklyLeague";
import { SmartSplitModal } from "@/components/SmartSplitModal";
import { Flame, Star, Clock, BarChart3, Loader2, ListPlus, Users, CheckCircle2, Trophy, Target, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useTaskReminders } from "@/hooks/use-task-reminders";
import { useKeyboardShortcuts, KeyboardShortcut } from "@/hooks/use-keyboard-shortcuts";
import { useAchievements } from "@/hooks/use-achievements";
import { useDailyChallenge } from "@/hooks/use-daily-challenge";
import { useRewards } from "@/hooks/use-rewards";
import { RewardsSection } from "@/components/RewardsSection";
import { Button } from "@/components/ui/button";
import { useTasks } from "@/hooks/use-tasks";
import { useProfile } from "@/hooks/use-profile";
import { useDuo } from "@/hooks/use-duo";
import { DuoPanel } from "@/components/DuoPanel";
import { useAuth } from "@/contexts/AuthContext";
import { useIsMobile } from "@/hooks/use-mobile";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const priorityOrder: Record<TaskPriority, number> = {
  urgent: 0,
  important: 1,
  later: 2,
};

// Convert "HH:MM" to minutes since midnight
const timeToMinutes = (t?: string): number | null => {
  if (!t) return null;
  const [h, m] = t.split(":").map(Number);
  if (Number.isNaN(h)) return null;
  return h * 60 + (m || 0);
};

// Smart task score: lower = should appear first
// Combines priority + time-to-deadline proximity
const smartScore = (task: Task, nowMinutes: number): number => {
  const pScore = priorityOrder[task.priority] * 1000;
  const t = timeToMinutes(task.dueTime);
  if (t === null) return pScore + 500;
  const diff = t - nowMinutes;
  // Overdue: very high urgency boost
  if (diff < 0) return pScore - 2000 + Math.max(diff, -240);
  // Within 2 hours: strong boost
  if (diff <= 120) return pScore - (120 - diff);
  return pScore + diff;
};

export default function Index() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { tasks, loading: tasksLoading, addTask, updateTask, addMultipleTasks, completeTask, deleteTask } = useTasks();
  const { profile, loading: profileLoading, refetch: refetchProfile } = useProfile();
  const { partnership, partnerProfile, partnerTasks, assignedToMe, hasPartner, createInvite, joinPartnership, leavePartnership, refetchAssigned } = useDuo();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [isBulkAddOpen, setIsBulkAddOpen] = useState(false);
  const [isSmartSplitOpen, setIsSmartSplitOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [focusTask, setFocusTask] = useState<Task | null>(null);
  const [doNotDisturb, setDoNotDisturb] = useState(false);
  const [xpGain, setXpGain] = useState<{ points: number; show: boolean }>({ points: 0, show: false });
  const [showTour, setShowTour] = useState(false);
  const [checkInDone, setCheckInDone] = useState(false);

  // Show guided tour on first visit
  useEffect(() => {
    const tourCompleted = localStorage.getItem("zakki_tour_completed");
    if (!tourCompleted) {
      setShowTour(true);
    }
  }, []);

  // Check if check-in already done today
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    const lastCheckIn = localStorage.getItem("zakki_checkin_date");
    if (lastCheckIn === today) {
      setCheckInDone(true);
    }
  }, []);

  const handleTourComplete = useCallback(() => {
    setShowTour(false);
    localStorage.setItem("zakki_tour_completed", "true");
  }, []);

  // Refetch profile when task is completed
  useEffect(() => {
    if (!tasksLoading) {
      refetchProfile();
    }
  }, [tasks, tasksLoading, refetchProfile]);

  const stats = profile?.stats || {
    totalPoints: 0,
    completedToday: 0,
    streak: 0,
    level: 1,
  };

  const hearts = profile?.hearts ?? 5;
  const maxHearts = profile?.maxHearts ?? 5;
  const chestProgress = profile?.chestProgress ?? 0;
  const streakFreeze = profile?.streakFreeze ?? false;
  const league = profile?.league ?? "bronze";

  // Achievements & Daily Challenge
  const { achievements, unlockedCount, totalCount, newlyUnlocked, dismissNewAchievement } = useAchievements(tasks, stats);
  const { challenge, duoChallenge, justCompleted, duoJustCompleted, dismissCompletion, dismissDuoCompletion, timeLeft } = useDailyChallenge(tasks, stats.completedToday, partnerProfile?.completedToday, hasPartner);
  const { rewards, addReward, claimReward, deleteReward } = useRewards();

  // Enable smart notifications
  const { permission, requestPermission, isSupported } = useTaskReminders({
    tasks,
    doNotDisturb,
  });

  // Check if any dialog is open
  const anyDialogOpen = isModalOpen || isSummaryOpen || isBulkAddOpen || isShortcutsOpen || isAchievementsOpen || !!editingTask || !!focusTask;

  // Keyboard shortcuts
  const shortcuts: KeyboardShortcut[] = [
    { key: "n", description: "إضافة مهمة جديدة", action: () => setIsModalOpen(true) },
    { key: "b", description: "إضافة مهام متعددة", action: () => setIsBulkAddOpen(true) },
    { key: "s", description: "فتح الإحصائيات", action: () => navigate("/stats") },
    { key: "d", description: "فتح ملخص اليوم", action: () => setIsSummaryOpen(true) },
    { key: "m", description: "تبديل وضع عدم الإزعاج", action: () => setDoNotDisturb(prev => !prev) },
    { key: "a", description: "فتح الإنجازات", action: () => setIsAchievementsOpen(true) },
    { key: "/", description: "التركيز على شريط البحث", action: () => {
      const input = document.getElementById("quick-add-input");
      if (input) input.focus();
    }},
    { key: "Escape", description: "إغلاق النافذة", action: () => {
      setIsModalOpen(false);
      setIsSummaryOpen(false);
      setIsBulkAddOpen(false);
      setIsShortcutsOpen(false);
      setIsAchievementsOpen(false);
      setEditingTask(null);
      setFocusTask(null);
    }},
    { key: "?", shift: true, description: "عرض الاختصارات", action: () => setIsShortcutsOpen(true) },
  ];

  useKeyboardShortcuts(shortcuts, !anyDialogOpen || shortcuts.some(s => s.key === "Escape"));

  // Smart sort: priority + due-time proximity
  const sortedTasks = useMemo(() => {
    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    return [...tasks]
      .filter(t => !t.completed)
      .sort((a, b) => smartScore(a, nowMinutes) - smartScore(b, nowMinutes));
  }, [tasks]);

  const completedTasks = useMemo(() => {
    return tasks.filter(t => t.completed);
  }, [tasks]);

  // Next task to do (highest priority)
  const nextTask = sortedTasks[0] || null;

  const handleAddTask = async (taskData: {
    title: string;
    description?: string;
    priority: TaskPriority;
    dueTime?: string;
    recurrence?: any;
    assignToPartner?: boolean;
  }) => {
    return addTask(taskData);
  };

  const handleCompleteTask = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
      setXpGain({ points: task.points, show: true });
    }
    await completeTask(id);
    await refetchProfile();
  };

  const handleDeleteTask = async (id: string) => {
    await deleteTask(id);
  };

  const handleFocusSessionComplete = useCallback(async (taskId: string, bonusPoints: number) => {
    try {
      const { data: profileData } = await supabase
        .from("profiles")
        .select("total_points, level")
        .eq("user_id", user!.id)
        .maybeSingle();

      if (profileData) {
        const newTotal = (profileData.total_points ?? 0) + bonusPoints;
        await supabase
          .from("profiles")
          .update({
            total_points: newTotal,
            level: Math.floor(newTotal / 100) + 1,
          })
          .eq("user_id", user!.id);
        await refetchProfile();
        setXpGain({ points: bonusPoints, show: true });
      }
    } catch (error) {
      console.error("Error awarding focus points:", error);
    }
  }, [user, refetchProfile]);

  const handleCheckInComplete = useCallback((mood: string) => {
    setCheckInDone(true);
    if (mood === "energized") {
      toast.success("🔥 يلا ننجز!", { duration: 2000 });
    } else if (mood === "tired") {
      toast("😊 خذها بهدوء اليوم", { duration: 2000 });
    }
  }, []);

  const tasksByPriority = {
    urgent: sortedTasks.filter(t => t.priority === "urgent"),
    important: sortedTasks.filter(t => t.priority === "important"),
    later: sortedTasks.filter(t => t.priority === "later"),
  };

  // Mascot state — context-aware mood + message
  const overdueTasks = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const nowMin = now.getHours() * 60 + now.getMinutes();
    return sortedTasks.filter(t => {
      if (!t.dueDate) return false;
      const d = new Date(t.dueDate);
      const dStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      if (dStart.getTime() < today.getTime()) return true;
      if (dStart.getTime() === today.getTime() && t.dueTime) {
        const tm = timeToMinutes(t.dueTime);
        return tm !== null && tm < nowMin;
      }
      return false;
    }).length;
  }, [sortedTasks]);

  const totalToday = sortedTasks.length + stats.completedToday;
  const completionRate = totalToday > 0 ? stats.completedToday / totalToday : 0;

  const mascotState = getMascotState({
    streak: stats.streak,
    completedToday: stats.completedToday,
    hearts,
    pendingTasks: sortedTasks.length,
    urgentTasks: tasksByPriority.urgent.length,
    overdueTasks,
    level: stats.level,
    totalPoints: stats.totalPoints,
    completionRate,
  });

  if (tasksLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto text-primary" />
          <p className="mt-4 text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 md:pb-8">
      <SEOHead title="المهام" description="أدر مهامك اليومية واكسب نقاط ومستويات مع ذكّرني" path="/" />
      
      {/* Daily Check-in Overlay */}
      {!checkInDone && (
        <DailyCheckIn
          userName={profile?.displayName}
          onComplete={handleCheckInComplete}
        />
      )}

      <GuidedTour isOpen={showTour} onComplete={handleTourComplete} />
      <Header 
        doNotDisturb={doNotDisturb} 
        onToggleDND={() => setDoNotDisturb(!doNotDisturb)}
        notificationPermission={permission}
        onRequestNotificationPermission={requestPermission}
        isNotificationSupported={isSupported}
        userName={profile?.displayName}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        onOpenAchievements={() => setIsAchievementsOpen(true)}
        onRestartTour={() => { localStorage.removeItem("zakki_tour_completed"); setShowTour(true); }}
        achievementCount={unlockedCount}
        hearts={hearts}
        maxHearts={maxHearts}
        level={stats.level}
      />

      <main className="container mx-auto px-3 md:px-4 py-4 md:py-6">
        {/* Mascot + Welcome */}
        <div className="mb-4 md:mb-6">
          <div className="flex items-start gap-3">
            <Mascot 
              mood={mascotState.mood} 
              message={mascotState.message} 
              size={isMobile ? "sm" : "md"}
            />
          </div>
        </div>

        {/* Smart Notification Banner */}
        <SmartNotificationBanner
          stats={stats}
          tasks={tasks}
          hearts={hearts}
        />

        {/* Streak Calendar (Mobile) */}
        {isMobile && stats.streak > 0 && (
          <div className="mb-4">
            <StreakCalendar streak={stats.streak} />
          </div>
        )}

        {/* Mobile: League + Chest row */}
        {isMobile && (
          <div className="grid grid-cols-1 gap-3 mb-4">
            <WeeklyLeague league={league} weeklyPoints={stats.totalPoints} />
            <RewardChest
              progress={chestProgress}
              totalPoints={stats.totalPoints}
              hearts={hearts}
              maxHearts={maxHearts}
              streakFreeze={streakFreeze}
              onClaimed={refetchProfile}
            />
            <StreakFreezeCard active={streakFreeze} totalPoints={stats.totalPoints} onChange={refetchProfile} />
          </div>
        )}

        {/* Next Task Card */}
        {nextTask && (
          <div className="mb-4">
            <NextTaskCard
              task={nextTask}
              onComplete={handleCompleteTask}
              onFocus={setFocusTask}
            />
          </div>
        )}

        {/* Daily Progress Bar */}
        <DailyProgressBar
          completed={stats.completedToday}
          total={sortedTasks.length + stats.completedToday}
        />

        {/* Quick Add Bar */}
        <div className="mb-4 md:mb-6">
          <QuickAddBar onAdd={handleAddTask} />
          <div className="flex justify-center gap-2 mt-2 flex-wrap">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsSmartSplitOpen(true)}
              className="text-primary hover:text-primary/80 font-semibold"
            >
              <Sparkles className="w-4 h-4 ml-1" />
              تقسيم ذكي
            </Button>
            {!isMobile && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsBulkAddOpen(true)}
                className="text-muted-foreground hover:text-foreground"
              >
                <ListPlus className="w-4 h-4 ml-1" />
                إضافة مهام متعددة
              </Button>
            )}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 md:gap-6">
          {/* Stats Sidebar - Hidden on mobile */}
          <div className="hidden lg:block lg:col-span-1 space-y-4">
            <StatsCard stats={stats} unlockedAchievements={unlockedCount} totalAchievements={totalCount} />
            
            {/* Streak Calendar (Desktop) */}
            <StreakCalendar streak={stats.streak} />

            {/* Reward Chest */}
            <RewardChest
              progress={chestProgress}
              totalPoints={stats.totalPoints}
              hearts={hearts}
              maxHearts={maxHearts}
              streakFreeze={streakFreeze}
              onClaimed={refetchProfile}
            />

            {/* Weekly League */}
            <WeeklyLeague league={league} weeklyPoints={stats.totalPoints} />

            {/* Streak Freeze */}
            <StreakFreezeCard active={streakFreeze} totalPoints={stats.totalPoints} onChange={refetchProfile} />

            {/* Daily Challenge */}
            <DailyChallenge challenge={challenge} timeLeft={timeLeft} />
            {duoChallenge && (
              <DailyChallenge challenge={duoChallenge} timeLeft={timeLeft} isDuo />
            )}

            {/* Duo Panel */}
            <DuoPanel
              partnership={partnership}
              partnerProfile={partnerProfile}
              partnerTasks={partnerTasks}
              myStats={stats}
              hasPartner={hasPartner}
              partnerId={partnership ? (partnership.user_1 === user?.id ? partnership.user_2 : partnership.user_1) : null}
              onCreateInvite={createInvite}
              onJoinPartnership={joinPartnership}
              onLeavePartnership={leavePartnership}
            />

            {/* Custom Rewards */}
            <RewardsSection
              rewards={rewards}
              totalPoints={stats.totalPoints}
              onAdd={addReward}
              onClaim={claimReward}
              onDelete={deleteReward}
            />
            
            {/* Quick Stats */}
            <div className="gradient-card rounded-2xl border border-border p-4 shadow-card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold">ملخص المهام</h3>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setIsSummaryOpen(true)}
                  className="text-primary hover:text-primary/80"
                >
                  <BarChart3 className="w-4 h-4 ml-1" />
                  التفاصيل
                </Button>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-urgent" />
                    عاجل
                  </span>
                  <span className="font-bold text-urgent">{tasksByPriority.urgent.length}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-important" />
                    مهم
                  </span>
                  <span className="font-bold text-important">{tasksByPriority.important.length}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-later" />
                    لاحقاً
                  </span>
                  <span className="font-bold text-later">{tasksByPriority.later.length}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Stats Row */}
          {isMobile && (
            <div className="col-span-full">
              <div className="grid grid-cols-4 gap-2 mb-4">
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                  className="gradient-card rounded-2xl border border-border/50 p-2.5 text-center backdrop-blur-sm"
                >
                  <div className="w-7 h-7 mx-auto mb-1 rounded-lg gradient-gold flex items-center justify-center">
                    <Star className="w-3.5 h-3.5 text-primary-foreground" />
                  </div>
                  <p className="text-lg font-extrabold text-primary">{stats.level}</p>
                  <p className="text-[9px] text-muted-foreground">المستوى</p>
                </motion.div>
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
                  className="gradient-card rounded-2xl border border-border/50 p-2.5 text-center backdrop-blur-sm"
                >
                  <div className="w-7 h-7 mx-auto mb-1 rounded-lg bg-[hsl(var(--success))]/15 flex items-center justify-center">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[hsl(var(--success))]" />
                  </div>
                  <p className="text-lg font-extrabold">{stats.completedToday}</p>
                  <p className="text-[9px] text-muted-foreground">اليوم</p>
                </motion.div>
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                  className="gradient-card rounded-2xl border border-border/50 p-2.5 text-center backdrop-blur-sm"
                >
                  <div className="w-7 h-7 mx-auto mb-1 rounded-lg bg-primary/15 flex items-center justify-center">
                    <Trophy className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <p className="text-lg font-extrabold text-primary">{stats.totalPoints}</p>
                  <p className="text-[9px] text-muted-foreground">نقاط</p>
                </motion.div>
                <motion.div 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
                  className="gradient-card rounded-2xl border border-border/50 p-2.5 text-center backdrop-blur-sm"
                >
                  <div className="w-7 h-7 mx-auto mb-1 rounded-lg bg-[hsl(var(--urgent))]/15 flex items-center justify-center">
                    <Target className="w-3.5 h-3.5 text-[hsl(var(--urgent))]" />
                  </div>
                  <p className="text-lg font-extrabold">{sortedTasks.length}</p>
                  <p className="text-[9px] text-muted-foreground">متبقية</p>
                </motion.div>
              </div>

              {/* Mobile Daily Challenge (compact) */}
              <DailyChallenge challenge={challenge} timeLeft={timeLeft} />
              {duoChallenge && (
                <DailyChallenge challenge={duoChallenge} timeLeft={timeLeft} isDuo />
              )}
              
              {/* Mobile Duo Panel */}
              <div className="mt-3">
                <DuoPanel
                  partnership={partnership}
                  partnerProfile={partnerProfile}
                  partnerTasks={partnerTasks}
                  myStats={stats}
                  hasPartner={hasPartner}
                  partnerId={partnership ? (partnership.user_1 === user?.id ? partnership.user_2 : partnership.user_1) : null}
                  onCreateInvite={createInvite}
                  onJoinPartnership={joinPartnership}
                  onLeavePartnership={leavePartnership}
                />
              </div>
            </div>
          )}

          {/* Tasks Area */}
          <div className="lg:col-span-2 space-y-4 md:space-y-6">
            {/* Tasks Assigned to Me by Partner */}
            {assignedToMe.length > 0 && (
              <section className="gradient-card rounded-2xl border border-accent/30 p-4 shadow-card">
                <h2 className="text-base md:text-lg font-bold mb-2 md:mb-3 flex items-center gap-2 text-accent">
                  <Users className="w-5 h-5" />
                  مهام مُسندة إليك من شريكك ({assignedToMe.length})
                </h2>
                <div className="space-y-2">
                  {assignedToMe.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center gap-3 bg-muted/50 rounded-xl px-4 py-3 text-sm"
                    >
                      <div
                        className={cn(
                          "w-3 h-3 rounded-full shrink-0",
                          task.priority === "urgent"
                            ? "bg-urgent"
                            : task.priority === "important"
                            ? "bg-important"
                            : "bg-later"
                        )}
                      />
                      <span className="flex-1 truncate font-medium">{task.title}</span>
                      <span className="text-xs text-muted-foreground">+{task.points}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-destructive hover:text-destructive/80"
                        onClick={async () => {
                          await supabase.from("tasks").update({ assigned_to: null }).eq("id", task.id);
                          refetchAssigned();
                          toast.info("تم رفض المهمة وإرجاعها للشريك");
                        }}
                      >
                        ✕ رفض
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-success hover:text-success/80"
                        onClick={async () => {
                          await supabase.from("tasks").update({ completed: true }).eq("id", task.id);
                          refetchAssigned();
                          toast.success(`+${task.points} نقطة! أنجزت مهمة من شريكك 🎉`);
                        }}
                      >
                        ✓ إنجاز
                      </Button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {sortedTasks.length === 0 && completedTasks.length === 0 ? (
              <EmptyState onAddTask={() => setIsModalOpen(true)} />
            ) : (
              <>
                {/* Urgent Tasks */}
                {tasksByPriority.urgent.length > 0 && (
                  <section>
                    <h2 className="text-base md:text-lg font-bold mb-2 md:mb-3 flex items-center gap-2 text-urgent">
                      <Flame className="w-5 h-5" />
                      المهام العاجلة
                    </h2>
                    <div className="space-y-2 md:space-y-3">
                      {tasksByPriority.urgent.map((task, i) => (
                        <SwipeableTaskCard
                          key={task.id}
                          task={task}
                          onComplete={handleCompleteTask}
                          onDelete={handleDeleteTask}
                          onEdit={setEditingTask}
                          onFocus={setFocusTask}
                          index={i}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {/* Important Tasks */}
                {tasksByPriority.important.length > 0 && (
                  <section>
                    <h2 className="text-base md:text-lg font-bold mb-2 md:mb-3 flex items-center gap-2 text-important">
                      <Star className="w-5 h-5" />
                      المهام المهمة
                    </h2>
                    <div className="space-y-2 md:space-y-3">
                      {tasksByPriority.important.map((task, i) => (
                        <SwipeableTaskCard
                          key={task.id}
                          task={task}
                          onComplete={handleCompleteTask}
                          onDelete={handleDeleteTask}
                          onEdit={setEditingTask}
                          onFocus={setFocusTask}
                          index={i}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {/* Later Tasks */}
                {tasksByPriority.later.length > 0 && (
                  <section>
                    <h2 className="text-base md:text-lg font-bold mb-2 md:mb-3 flex items-center gap-2 text-later">
                      <Clock className="w-5 h-5" />
                      لاحقاً
                    </h2>
                    <div className="space-y-2 md:space-y-3">
                      {tasksByPriority.later.map((task, i) => (
                        <SwipeableTaskCard
                          key={task.id}
                          task={task}
                          onComplete={handleCompleteTask}
                          onDelete={handleDeleteTask}
                          onEdit={setEditingTask}
                          onFocus={setFocusTask}
                          index={i}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {/* Completed Tasks */}
                {completedTasks.length > 0 && (
                  <section>
                    <h2 className="text-base md:text-lg font-bold mb-2 md:mb-3 flex items-center gap-2 text-success">
                      ✓ المهام المنجزة ({completedTasks.length})
                    </h2>
                    <div className="space-y-2 md:space-y-3 opacity-60">
                      {completedTasks.map((task, i) => (
                        <SwipeableTaskCard
                          key={task.id}
                          task={task}
                          onComplete={handleCompleteTask}
                          onDelete={handleDeleteTask}
                          onEdit={setEditingTask}
                          index={i}
                        />
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* Desktop: floating voice button, Mobile: bottom nav */}
      {!isMobile && <FloatingVoiceButton onAdd={handleAddTask} />}

      {isMobile && (
        <MobileBottomNav
          onAddTask={() => setIsModalOpen(true)}
          onOpenAchievements={() => setIsAchievementsOpen(true)}
        />
      )}

      {/* XP Gain Animation */}
      <XPGainAnimation
        points={xpGain.points}
        show={xpGain.show}
        onComplete={() => setXpGain({ points: 0, show: false })}
      />
      
      <AddTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddTask}
        hasPartner={hasPartner}
        partnerName={partnerProfile?.displayName}
      />
      
      <EditTaskModal
        isOpen={!!editingTask}
        task={editingTask}
        onClose={() => setEditingTask(null)}
        onSave={updateTask}
      />
      
      <BulkAddModal
        isOpen={isBulkAddOpen}
        onClose={() => setIsBulkAddOpen(false)}
        onAddMultiple={addMultipleTasks}
      />

      <SmartSplitModal
        open={isSmartSplitOpen}
        onClose={() => setIsSmartSplitOpen(false)}
        onAdd={addMultipleTasks}
      />
      
      <DailySummaryModal
        isOpen={isSummaryOpen}
        onClose={() => setIsSummaryOpen(false)}
        tasks={tasks}
        stats={stats}
      />

      <KeyboardShortcutsDialog
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      <AchievementsModal
        isOpen={isAchievementsOpen}
        onClose={() => setIsAchievementsOpen(false)}
        achievements={achievements}
        unlockedCount={unlockedCount}
        totalCount={totalCount}
      />

      {/* Focus Timer Modal */}
      <FocusTimerModal
        isOpen={!!focusTask}
        task={focusTask}
        onClose={() => setFocusTask(null)}
        onSessionComplete={handleFocusSessionComplete}
      />

      {/* Achievement Unlocked Toast */}
      <AchievementUnlockedToast
        achievement={newlyUnlocked}
        onDismiss={dismissNewAchievement}
      />
    </div>
  );
}
