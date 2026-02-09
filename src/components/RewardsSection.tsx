import { useState } from "react";
import { Gift, Plus, Trash2, Check, Lock, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reward } from "@/hooks/use-rewards";
import { AddRewardModal } from "@/components/AddRewardModal";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface RewardsSectionProps {
  rewards: Reward[];
  totalPoints: number;
  onAdd: (data: { title: string; description?: string; icon: string; requiredPoints: number }) => Promise<void>;
  onClaim: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function RewardsSection({ rewards, totalPoints, onAdd, onClaim, onDelete }: RewardsSectionProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);

  const claimable = rewards.filter((r) => !r.claimed && totalPoints >= r.requiredPoints);
  const locked = rewards.filter((r) => !r.claimed && totalPoints < r.requiredPoints);
  const claimed = rewards.filter((r) => r.claimed);

  return (
    <div className="gradient-card rounded-2xl border border-border p-4 shadow-card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold flex items-center gap-2">
          <Gift className="w-5 h-5 text-primary" />
          مكافآتي
        </h3>
        <Button variant="ghost" size="sm" onClick={() => setIsAddOpen(true)} className="text-primary hover:text-primary/80">
          <Plus className="w-4 h-4 ml-1" />
          إضافة
        </Button>
      </div>

      {rewards.length === 0 ? (
        <div className="text-center py-6 text-muted-foreground">
          <Gift className="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p className="text-sm">أضف مكافآت شخصية تحفّزك لجمع النقاط!</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => setIsAddOpen(true)}>
            <Plus className="w-4 h-4 ml-1" />
            أضف مكافأة
          </Button>
        </div>
      ) : (
        <div className="space-y-2 max-h-[300px] overflow-y-auto">
          <AnimatePresence>
            {/* Claimable rewards */}
            {claimable.map((reward) => (
              <RewardItem
                key={reward.id}
                reward={reward}
                status="claimable"
                totalPoints={totalPoints}
                onClaim={onClaim}
                onDelete={onDelete}
              />
            ))}

            {/* Locked rewards */}
            {locked.map((reward) => (
              <RewardItem
                key={reward.id}
                reward={reward}
                status="locked"
                totalPoints={totalPoints}
                onClaim={onClaim}
                onDelete={onDelete}
              />
            ))}

            {/* Claimed rewards */}
            {claimed.map((reward) => (
              <RewardItem
                key={reward.id}
                reward={reward}
                status="claimed"
                totalPoints={totalPoints}
                onClaim={onClaim}
                onDelete={onDelete}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      <AddRewardModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} onAdd={onAdd} />
    </div>
  );
}

function RewardItem({
  reward,
  status,
  totalPoints,
  onClaim,
  onDelete,
}: {
  reward: Reward;
  status: "claimable" | "locked" | "claimed";
  totalPoints: number;
  onClaim: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [claiming, setClaiming] = useState(false);

  const handleClaim = async () => {
    setClaiming(true);
    await onClaim(reward.id);
    setClaiming(false);
  };

  const progress = status === "locked" ? Math.min((totalPoints / reward.requiredPoints) * 100, 100) : 100;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={cn(
        "flex items-center gap-3 p-3 rounded-xl border transition-all",
        status === "claimable" && "border-primary/50 bg-primary/5 shadow-sm",
        status === "locked" && "border-border bg-muted/30 opacity-70",
        status === "claimed" && "border-success/30 bg-success/5 opacity-60"
      )}
    >
      <span className="text-2xl">{reward.icon}</span>

      <div className="flex-1 min-w-0">
        <p className={cn("font-semibold text-sm truncate", status === "claimed" && "line-through")}>
          {reward.title}
        </p>
        {reward.description && (
          <p className="text-xs text-muted-foreground truncate">{reward.description}</p>
        )}
        <div className="flex items-center gap-2 mt-1">
          <Star className="w-3 h-3 text-primary" />
          <span className="text-xs text-muted-foreground">{reward.requiredPoints} نقطة</span>
          {status === "locked" && (
            <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary/60 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1">
        {status === "claimable" && (
          <Button size="sm" onClick={handleClaim} disabled={claiming} className="text-xs h-7 px-3">
            {claiming ? "..." : "استلم 🎉"}
          </Button>
        )}
        {status === "locked" && <Lock className="w-4 h-4 text-muted-foreground" />}
        {status === "claimed" && <Check className="w-4 h-4 text-success" />}
        <button
          onClick={() => onDelete(reward.id)}
          className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
}
