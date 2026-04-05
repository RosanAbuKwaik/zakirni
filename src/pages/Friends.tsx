import { useState } from "react";
import { SEOHead } from "@/components/SEOHead";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users, ArrowRight, MessageCircle, BarChart3, Copy, LogOut, UserPlus,
  Flame, Zap, Trophy, Target, CheckCircle2, ChevronDown, ChevronUp, Circle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DuoChat } from "@/components/DuoChat";
import { useAuth } from "@/contexts/AuthContext";
import { useDuo } from "@/hooks/use-duo";
import { useProfile } from "@/hooks/use-profile";
import { useTasks } from "@/hooks/use-tasks";
import { useUnreadMessages } from "@/hooks/use-unread-messages";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export default function Friends() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { partnership, partnerProfile, partnerTasks, assignedToMe, hasPartner, createInvite, joinPartnership, leavePartnership, refetchAssigned } = useDuo();
  const { profile } = useProfile();
  const { tasks } = useTasks();
  const { unreadCount } = useUnreadMessages();

  const [inviteCode, setInviteCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "tasks" | "stats">("chat");
  const [showPartnerTasks, setShowPartnerTasks] = useState(false);

  const partnerId = partnership ? (partnership.user_1 === user?.id ? partnership.user_2 : partnership.user_1) : null;

  const stats = profile?.stats || { totalPoints: 0, completedToday: 0, streak: 0, level: 1 };

  const handleCreateInvite = async () => {
    setIsCreating(true);
    const code = await createInvite();
    if (code) setInviteCode(code);
    setIsCreating(false);
  };

  const handleJoin = async () => {
    if (!joinCode.trim()) return;
    setIsJoining(true);
    const success = await joinPartnership(joinCode);
    if (success) setJoinCode("");
    setIsJoining(false);
  };

  const copyCode = () => {
    const code = inviteCode || partnership?.invite_code;
    if (code) {
      navigator.clipboard.writeText(code);
      toast.success("تم نسخ الرمز!");
    }
  };

  // No partner - show setup
  if (!hasPartner) {
    const pendingInvite = partnership?.status === "pending" ? partnership.invite_code : inviteCode;

    return (
      <div className="min-h-screen pb-24">
        <SEOHead title="الأصدقاء" description="تواصل مع شريكك وتحدّوا بعضكم في إنجاز المهام" path="/friends" />
        <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/50 border-b border-border">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Users className="w-7 h-7 text-accent" />
              <h1 className="text-2xl font-bold text-gradient-gold">الأصدقاء</h1>
            </div>
            <Button variant="ghost" onClick={() => navigate("/")} className="gap-2">
              العودة
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8 max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="w-20 h-20 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-4">
              <Users className="w-10 h-10 text-accent" />
            </div>
            <h2 className="text-xl font-bold mb-2">ابدأ مع شريكك!</h2>
            <p className="text-muted-foreground text-sm">
              ادعُ صديقك لإنجاز المهام معاً، تحدّوا بعضكم، وتواصلوا مباشرة 🔥
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="gradient-card rounded-2xl border border-border p-6 shadow-card space-y-5"
          >
            {/* Create invite */}
            {pendingInvite ? (
              <div>
                <p className="text-sm text-muted-foreground mb-3">شارك هذا الرمز مع شريكك:</p>
                <div className="flex gap-2">
                  <div className="flex-1 bg-muted rounded-xl px-4 py-3 text-center font-mono font-bold tracking-[0.3em] text-primary text-lg">
                    {pendingInvite}
                  </div>
                  <Button variant="outline" onClick={copyCode} className="shrink-0">
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                onClick={handleCreateInvite}
                disabled={isCreating}
                className="w-full gradient-gold text-primary-foreground h-12 text-base"
              >
                <UserPlus className="w-5 h-5 ml-2" />
                {isCreating ? "جاري الإنشاء..." : "إنشاء دعوة"}
              </Button>
            )}

            {/* Join */}
            <div className="border-t border-border pt-5">
              <p className="text-sm text-muted-foreground mb-3">أو أدخل رمز دعوة:</p>
              <div className="flex gap-2">
                <Input
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  placeholder="أدخل الرمز..."
                  className="font-mono text-center tracking-widest h-12"
                />
                <Button
                  onClick={handleJoin}
                  disabled={isJoining || !joinCode.trim()}
                  className="shrink-0 h-12"
                >
                  {isJoining ? "..." : "انضم"}
                </Button>
              </div>
            </div>
          </motion.div>
        </main>
      </div>
    );
  }

  // Has partner - full experience
  const myAhead = stats.totalPoints > (partnerProfile?.totalPoints ?? 0);
  const pointsDiff = Math.abs(stats.totalPoints - (partnerProfile?.totalPoints ?? 0));
  const partnerCompletedCount = partnerTasks.filter(t => t.completed).length;
  const myCompletedCount = tasks.filter(t => t.completed).length;

  return (
    <div className="min-h-screen pb-24">
      <SEOHead title="الأصدقاء" description="تواصل مع شريكك وتحدّوا بعضكم في إنجاز المهام" path="/friends" />
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/50 border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="w-7 h-7 text-accent" />
            <h1 className="text-2xl font-bold text-gradient-gold">الأصدقاء</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={leavePartnership}
              className="text-muted-foreground hover:text-destructive"
            >
              <LogOut className="w-4 h-4" />
            </Button>
            <Button variant="ghost" onClick={() => navigate("/")} className="gap-2">
              العودة
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-5 max-w-2xl">
        {/* Partner Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="gradient-card rounded-2xl border border-accent/30 p-5 shadow-card"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="relative">
              <div className="w-14 h-14 rounded-full bg-accent/20 flex items-center justify-center text-2xl">
                {partnerProfile?.displayName?.charAt(0) || "👤"}
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-success border-2 border-card" title="متصل" />
            </div>
            <div className="flex-1">
              <h2 className="font-bold text-lg">{partnerProfile?.displayName || "الشريك"}</h2>
              <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                <span className="flex items-center gap-1"><Trophy className="w-3 h-3 text-primary" /> {partnerProfile?.totalPoints ?? 0} نقطة</span>
                <span className="flex items-center gap-1"><Flame className="w-3 h-3 text-urgent" /> {partnerProfile?.streak ?? 0} يوم</span>
                <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-accent" /> مستوى {partnerProfile?.level ?? 1}</span>
              </div>
            </div>
          </div>

          {/* VS Comparison */}
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className={cn("rounded-xl p-3 text-center border", myAhead ? "bg-primary/10 border-primary/30" : "bg-muted border-border")}>
              <p className="text-[10px] text-muted-foreground mb-1">أنت</p>
              <p className="text-xl font-bold text-primary">{stats.totalPoints}</p>
              <p className="text-[10px] text-muted-foreground mt-1">{myCompletedCount} منجزة</p>
            </div>
            <div className={cn("rounded-xl p-3 text-center border", !myAhead ? "bg-primary/10 border-primary/30" : "bg-muted border-border")}>
              <p className="text-[10px] text-muted-foreground mb-1">{partnerProfile?.displayName || "الشريك"}</p>
              <p className="text-xl font-bold text-primary">{partnerProfile?.totalPoints ?? 0}</p>
              <p className="text-[10px] text-muted-foreground mt-1">{partnerCompletedCount} منجزة</p>
            </div>
          </div>

          {/* Status */}
          <div className="text-center">
            {pointsDiff === 0 ? (
              <span className="text-xs bg-accent/20 text-accent px-3 py-1 rounded-full">تعادل! ⚡</span>
            ) : myAhead ? (
              <span className="text-xs bg-success/20 text-success px-3 py-1 rounded-full">أنت متقدم بـ {pointsDiff} نقطة 🏆</span>
            ) : (
              <span className="text-xs bg-urgent/20 text-urgent px-3 py-1 rounded-full">شريكك متقدم بـ {pointsDiff} نقطة 🔥</span>
            )}
          </div>
        </motion.div>

        {/* Tab Navigation */}
        <div className="flex gap-2">
          {([
            { key: "chat" as const, icon: MessageCircle, label: "محادثة", badge: unreadCount },
            { key: "tasks" as const, icon: Target, label: "المهام", badge: assignedToMe.length },
            { key: "stats" as const, icon: BarChart3, label: "إحصائيات", badge: 0 },
          ]).map(tab => (
            <Button
              key={tab.key}
              variant={activeTab === tab.key ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveTab(tab.key)}
              className={cn("flex-1 gap-2 relative", activeTab === tab.key && "gradient-gold text-primary-foreground")}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
              {tab.badge > 0 && (
                <span className="absolute -top-1.5 -left-1.5 bg-urgent text-urgent-foreground text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {tab.badge}
                </span>
              )}
            </Button>
          ))}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === "chat" && partnerId && (
            <motion.div key="chat" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <DuoChat
                isOpen={true}
                onClose={() => {}}
                partnerId={partnerId}
                partnerName={partnerProfile?.displayName || "الشريك"}
                fullPage
              />
            </motion.div>
          )}

          {activeTab === "tasks" && (
            <motion.div key="tasks" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-4">
              {/* Assigned to me */}
              {assignedToMe.length > 0 && (
                <div className="gradient-card rounded-2xl border border-accent/30 p-4 shadow-card">
                  <h3 className="font-bold text-sm mb-3 flex items-center gap-2 text-accent">
                    <Target className="w-4 h-4" />
                    مهام مُسندة إليك ({assignedToMe.length})
                  </h3>
                  <div className="space-y-2">
                    {assignedToMe.map(task => (
                      <div key={task.id} className="flex items-center gap-3 bg-muted/50 rounded-xl px-4 py-3 text-sm">
                        <div className={cn("w-3 h-3 rounded-full shrink-0",
                          task.priority === "urgent" ? "bg-urgent" : task.priority === "important" ? "bg-important" : "bg-later"
                        )} />
                        <span className="flex-1 truncate font-medium">{task.title}</span>
                        <span className="text-xs text-muted-foreground">+{task.points}</span>
                        <Button size="sm" variant="ghost" className="h-7 px-2 text-destructive hover:text-destructive/80"
                          onClick={async () => {
                            await supabase.from("tasks").update({ assigned_to: null }).eq("id", task.id);
                            refetchAssigned();
                            toast.info("تم رفض المهمة وإرجاعها للشريك");
                          }}
                        >✕ رفض</Button>
                        <Button size="sm" variant="ghost" className="h-7 px-2 text-success hover:text-success/80"
                          onClick={async () => {
                            await supabase.from("tasks").update({ completed: true }).eq("id", task.id);
                            refetchAssigned();
                            toast.success(`+${task.points} نقطة! أنجزت مهمة من شريكك 🎉`);
                          }}
                        >✓ إنجاز</Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Partner's tasks */}
              <div className="gradient-card rounded-2xl border border-border p-4 shadow-card">
                <button
                  onClick={() => setShowPartnerTasks(!showPartnerTasks)}
                  className="w-full flex items-center justify-between text-sm font-medium"
                >
                  <span>مهام {partnerProfile?.displayName || "الشريك"} ({partnerTasks.filter(t => !t.completed).length} متبقية)</span>
                  {showPartnerTasks ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                <AnimatePresence>
                  {showPartnerTasks && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <div className="space-y-1.5 mt-3 max-h-60 overflow-y-auto">
                        {partnerTasks.filter(t => !t.completed).map(task => (
                          <div key={task.id} className="flex items-center gap-2 text-xs bg-muted/50 rounded-lg px-3 py-2">
                            <div className={cn("w-2 h-2 rounded-full shrink-0",
                              task.priority === "urgent" ? "bg-urgent" : task.priority === "important" ? "bg-important" : "bg-later"
                            )} />
                            <span className="truncate">{task.title}</span>
                            <span className="text-muted-foreground mr-auto">+{task.points}</span>
                          </div>
                        ))}
                        {partnerTasks.filter(t => !t.completed).length === 0 && (
                          <p className="text-xs text-muted-foreground text-center py-3">شريكك أنجز كل مهامه! 🎉</p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {assignedToMe.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">لا توجد مهام مُسندة إليك حالياً</p>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "stats" && (
            <motion.div key="stats" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <div className="gradient-card rounded-2xl border border-border p-5 shadow-card space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <StatMini icon={<Trophy className="w-5 h-5 text-primary" />} label="النقاط المشتركة" value={stats.totalPoints + (partnerProfile?.totalPoints ?? 0)} />
                  <StatMini icon={<CheckCircle2 className="w-5 h-5 text-success" />} label="المنجزة معاً" value={myCompletedCount + partnerCompletedCount} />
                  <StatMini icon={<Target className="w-5 h-5 text-important" />} label="مهام مُسندة لك" value={assignedToMe.length} />
                  <StatMini icon={<Zap className="w-5 h-5 text-accent" />} label="مستواك" value={stats.level} />
                </div>

                <Button variant="outline" className="w-full gap-2" onClick={() => navigate("/duo-stats")}>
                  <BarChart3 className="w-4 h-4" />
                  عرض الإحصائيات المفصلة
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function StatMini({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border p-3 text-center bg-muted/30">
      <div className="flex justify-center mb-1">{icon}</div>
      <p className="text-lg font-bold">{value}</p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
    </div>
  );
}
