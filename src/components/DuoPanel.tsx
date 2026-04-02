import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Copy, LogOut, Trophy, Flame, Zap, ChevronDown, ChevronUp, UserPlus, BarChart3, MessageCircle } from "lucide-react";
import { DuoChat } from "./DuoChat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DuoPartnership, PartnerProfile, PartnerTask } from "@/hooks/use-duo";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface DuoPanelProps {
  partnership: DuoPartnership | null;
  partnerProfile: PartnerProfile | null;
  partnerTasks: PartnerTask[];
  myStats: { totalPoints: number; completedToday: number; streak: number; level: number };
  hasPartner: boolean;
  partnerId?: string | null;
  onCreateInvite: () => Promise<string | null>;
  onJoinPartnership: (code: string) => Promise<boolean>;
  onLeavePartnership: () => Promise<void>;
}

export function DuoPanel({
  partnership,
  partnerProfile,
  partnerTasks,
  myStats,
  hasPartner,
  partnerId,
  onCreateInvite,
  onJoinPartnership,
  onLeavePartnership,
}: DuoPanelProps) {
  const navigate = useNavigate();
  const [inviteCode, setInviteCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [showPartnerTasks, setShowPartnerTasks] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [showChat, setShowChat] = useState(false);

  const handleCreateInvite = async () => {
    setIsCreating(true);
    const code = await onCreateInvite();
    if (code) setInviteCode(code);
    setIsCreating(false);
  };

  const handleJoin = async () => {
    if (!joinCode.trim()) return;
    setIsJoining(true);
    const success = await onJoinPartnership(joinCode);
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

  // Not connected - show setup
  if (!hasPartner) {
    const pendingInvite = partnership?.status === "pending" ? partnership.invite_code : inviteCode;

    return (
      <div className="gradient-card rounded-2xl border border-border p-4 shadow-card">
        <button
          onClick={() => setShowSetup(!showSetup)}
          className="flex items-center justify-between w-full"
        >
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
              <Users className="w-4 h-4 text-accent" />
            </div>
            <h3 className="font-bold text-sm">وضع Duo</h3>
          </div>
          {showSetup ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </button>

        <AnimatePresence>
          {showSetup && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <p className="text-xs text-muted-foreground mt-3 mb-4">
                ادعُ شريكك لإنجاز المهام معاً وتحدّوا بعضكم! 🔥
              </p>

              {/* Create invite */}
              {pendingInvite ? (
                <div className="mb-4">
                  <p className="text-xs text-muted-foreground mb-2">شارك هذا الرمز مع شريكك:</p>
                  <div className="flex gap-2">
                    <div className="flex-1 bg-muted rounded-xl px-3 py-2 text-center font-mono font-bold tracking-widest text-primary">
                      {pendingInvite}
                    </div>
                    <Button size="sm" variant="outline" onClick={copyCode} className="shrink-0">
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  onClick={handleCreateInvite}
                  disabled={isCreating}
                  className="w-full mb-3 gradient-gold text-primary-foreground"
                  size="sm"
                >
                  <UserPlus className="w-4 h-4 ml-2" />
                  {isCreating ? "جاري الإنشاء..." : "إنشاء دعوة"}
                </Button>
              )}

              {/* Join with code */}
              <div className="border-t border-border pt-3">
                <p className="text-xs text-muted-foreground mb-2">أو أدخل رمز دعوة:</p>
                <div className="flex gap-2">
                  <Input
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value)}
                    placeholder="أدخل الرمز..."
                    className="font-mono text-center tracking-widest"
                  />
                  <Button
                    onClick={handleJoin}
                    disabled={isJoining || !joinCode.trim()}
                    size="sm"
                    className="shrink-0"
                  >
                    {isJoining ? "..." : "انضم"}
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Connected - show partner stats + challenge
  const partnerCompletedTasks = partnerTasks.filter((t) => t.completed).length;
  const partnerPendingTasks = partnerTasks.filter((t) => !t.completed).length;

  const myAhead = myStats.totalPoints > (partnerProfile?.totalPoints ?? 0);
  const pointsDiff = Math.abs(myStats.totalPoints - (partnerProfile?.totalPoints ?? 0));

  return (
    <div className="gradient-card rounded-2xl border border-accent/30 p-4 shadow-card">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
            <Users className="w-4 h-4 text-accent" />
          </div>
          <h3 className="font-bold text-sm">وضع Duo</h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onLeavePartnership}
          className="text-muted-foreground hover:text-destructive h-7 px-2"
        >
          <LogOut className="w-3 h-3" />
        </Button>
      </div>

      {/* VS Comparison */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        {/* Me */}
        <div className={cn("rounded-xl p-3 text-center border", myAhead ? "bg-primary/10 border-primary/30" : "bg-muted border-border")}>
          <p className="text-[10px] text-muted-foreground mb-1">أنت</p>
          <p className="text-lg font-bold text-primary">{myStats.totalPoints}</p>
          <div className="flex items-center justify-center gap-1 mt-1">
            <Flame className="w-3 h-3 text-urgent" />
            <span className="text-[10px]">{myStats.streak}</span>
            <Zap className="w-3 h-3 text-primary ml-1" />
            <span className="text-[10px]">{myStats.completedToday}</span>
          </div>
        </div>

        {/* Partner */}
        <div className={cn("rounded-xl p-3 text-center border", !myAhead ? "bg-primary/10 border-primary/30" : "bg-muted border-border")}>
          <p className="text-[10px] text-muted-foreground mb-1">
            {partnerProfile?.displayName || "الشريك"}
          </p>
          <p className="text-lg font-bold text-primary">{partnerProfile?.totalPoints ?? 0}</p>
          <div className="flex items-center justify-center gap-1 mt-1">
            <Flame className="w-3 h-3 text-urgent" />
            <span className="text-[10px]">{partnerProfile?.streak ?? 0}</span>
            <Zap className="w-3 h-3 text-primary ml-1" />
            <span className="text-[10px]">{partnerProfile?.completedToday ?? 0}</span>
          </div>
        </div>
      </div>

      {/* Status badge */}
      <div className="text-center mb-3">
        {pointsDiff === 0 ? (
          <span className="text-xs bg-accent/20 text-accent px-3 py-1 rounded-full">تعادل! ⚡</span>
        ) : myAhead ? (
          <span className="text-xs bg-success/20 text-success px-3 py-1 rounded-full">
            أنت متقدم بـ {pointsDiff} نقطة 🏆
          </span>
        ) : (
          <span className="text-xs bg-urgent/20 text-urgent px-3 py-1 rounded-full">
            شريكك متقدم بـ {pointsDiff} نقطة 🔥
          </span>
        )}
      </div>

      {/* Duo Stats Link */}
      <div className="flex gap-2 mb-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate("/duo-stats")}
          className="flex-1 gap-2"
        >
          <BarChart3 className="w-4 h-4" />
          إحصائيات
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowChat(!showChat)}
          className={cn("flex-1 gap-2", showChat && "border-primary text-primary")}
        >
          <MessageCircle className="w-4 h-4" />
          محادثة
        </Button>
      </div>

      {/* Chat */}
      {(() => {
        const pId = partnership?.user_1 === (undefined as any) ? partnership?.user_2 : 
          (partnership ? (partnership as any).user_1 : null);
        // Derive partner ID from partnership
        const derivedPartnerId = partnership 
          ? (() => {
              // We need user id - get it from the auth context indirectly
              // Since we have myStats but not user, we'll use a simpler approach
              return null;
            })()
          : null;
        return null;
      })()}

      {/* Partner tasks toggle */}
      <button
        onClick={() => setShowPartnerTasks(!showPartnerTasks)}
        className="w-full flex items-center justify-between text-xs text-muted-foreground hover:text-foreground transition-colors py-1"
      >
        <span>مهام {partnerProfile?.displayName || "الشريك"} ({partnerPendingTasks} متبقية)</span>
        {showPartnerTasks ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
      </button>

      <AnimatePresence>
        {showPartnerTasks && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="space-y-1.5 mt-2 max-h-40 overflow-y-auto">
              {partnerTasks
                .filter((t) => !t.completed)
                .slice(0, 10)
                .map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-2 text-xs bg-muted/50 rounded-lg px-3 py-2"
                  >
                    <div
                      className={cn(
                        "w-2 h-2 rounded-full shrink-0",
                        task.priority === "urgent"
                          ? "bg-urgent"
                          : task.priority === "important"
                          ? "bg-important"
                          : "bg-later"
                      )}
                    />
                    <span className="truncate">{task.title}</span>
                    <span className="text-muted-foreground mr-auto">+{task.points}</span>
                  </div>
                ))}
              {partnerPendingTasks === 0 && (
                <p className="text-xs text-muted-foreground text-center py-2">
                  شريكك أنجز كل مهامه! 🎉
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
