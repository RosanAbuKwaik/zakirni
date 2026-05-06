import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, Sparkles, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface RewardChestProps {
  progress: number; // 0..5
  totalPoints: number;
  hearts: number;
  maxHearts: number;
  streakFreeze: boolean;
  onClaimed: () => void;
}

const REQUIRED = 5;

type RewardType = "points" | "heart" | "freeze";
interface RewardResult {
  type: RewardType;
  amount: number;
  label: string;
  icon: string;
}

function rollReward(canHeart: boolean, canFreeze: boolean): RewardResult {
  const pool: RewardResult[] = [
    { type: "points", amount: 30, label: "+30 نقطة إضافية", icon: "⭐" },
    { type: "points", amount: 50, label: "+50 نقطة جوهرة", icon: "💎" },
    { type: "points", amount: 100, label: "+100 نقطة كنز!", icon: "🏆" },
  ];
  if (canHeart) pool.push({ type: "heart", amount: 1, label: "❤️ قلب إضافي", icon: "❤️" });
  if (canFreeze) pool.push({ type: "freeze", amount: 1, label: "❄️ تجميد سلسلة", icon: "❄️" });
  return pool[Math.floor(Math.random() * pool.length)];
}

export function RewardChest({ progress, totalPoints, hearts, maxHearts, streakFreeze, onClaimed }: RewardChestProps) {
  const { user } = useAuth();
  const [opening, setOpening] = useState(false);
  const [result, setResult] = useState<RewardResult | null>(null);
  const ready = progress >= REQUIRED;
  const pct = Math.min(100, (progress / REQUIRED) * 100);

  const handleOpen = async () => {
    if (!ready || !user || opening) return;
    setOpening(true);
    const reward = rollReward(hearts < maxHearts, !streakFreeze);

    const updates: Record<string, any> = { chest_progress: Math.max(0, progress - REQUIRED) };
    if (reward.type === "points") updates.total_points = totalPoints + reward.amount;
    if (reward.type === "heart") updates.hearts = Math.min(maxHearts, hearts + 1);
    if (reward.type === "freeze") updates.streak_freeze = true;

    const { error } = await supabase.from("profiles").update(updates).eq("user_id", user.id);
    if (error) {
      toast.error("خطأ في فتح الصندوق");
      setOpening(false);
      return;
    }
    setTimeout(() => {
      setResult(reward);
      onClaimed();
    }, 900);
  };

  return (
    <div className="gradient-card rounded-2xl border border-border p-4 shadow-card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold flex items-center gap-2">
          <Gift className="w-5 h-5 text-primary" />
          صندوق المكافآت
        </h3>
        <span className="text-xs text-muted-foreground">{progress}/{REQUIRED}</span>
      </div>

      <div className="flex flex-col items-center py-3">
        <motion.div
          animate={ready ? { y: [0, -6, 0], rotate: [-2, 2, -2] } : {}}
          transition={{ duration: 1.6, repeat: Infinity }}
          className="relative text-6xl select-none"
        >
          {ready ? "🎁" : "📦"}
          {ready && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <Sparkles className="w-16 h-16 text-primary/40" />
            </motion.div>
          )}
        </motion.div>
        <Progress value={pct} className="w-full mt-3 h-2" />
        <p className="text-xs text-muted-foreground mt-2 text-center">
          {ready ? "صندوقك جاهز للفتح! 🎉" : `أنجز ${REQUIRED - progress} مهام لفتحه`}
        </p>
        <Button
          onClick={handleOpen}
          disabled={!ready || opening}
          variant="default"
          size="sm"
          className="mt-3 w-full"
        >
          {ready ? (opening ? "يفتح..." : "افتح الصندوق") : (<><Lock className="w-3.5 h-3.5 ml-1" /> مقفل</>)}
        </Button>
      </div>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={() => { setResult(null); setOpening(false); }}
          >
            <motion.div
              initial={{ scale: 0.4, rotate: -20, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="gradient-card rounded-3xl border border-primary/40 p-8 text-center max-w-sm shadow-2xl"
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                className="text-7xl mb-4"
              >
                {result.icon}
              </motion.div>
              <h2 className="text-2xl font-extrabold text-gradient-gold mb-2">مبروك!</h2>
              <p className="text-lg font-bold mb-4">{result.label}</p>
              <Button onClick={() => { setResult(null); setOpening(false); }} variant="default" className="w-full">
                رائع!
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
