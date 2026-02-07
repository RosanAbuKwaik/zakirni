import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AchievementBadge } from "@/components/AchievementBadge";
import { Trophy } from "lucide-react";

interface Achievement {
  key: string;
  title: string;
  description: string;
  icon: string;
  condition: string;
  unlocked: boolean;
}

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  achievements: Achievement[];
  unlockedCount: number;
  totalCount: number;
}

export function AchievementsModal({
  isOpen,
  onClose,
  achievements,
  unlockedCount,
  totalCount,
}: AchievementsModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Trophy className="w-6 h-6 text-primary" />
            الإنجازات
            <span className="text-sm text-muted-foreground font-normal">
              ({unlockedCount}/{totalCount})
            </span>
          </DialogTitle>
        </DialogHeader>

        {/* Progress */}
        <div className="mb-4">
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full gradient-gold rounded-full transition-all duration-500"
              style={{ width: `${(unlockedCount / totalCount) * 100}%` }}
            />
          </div>
        </div>

        {/* Badges grid */}
        <div className="grid grid-cols-2 gap-3">
          {achievements.map((achievement, i) => (
            <AchievementBadge
              key={achievement.key}
              title={achievement.title}
              description={achievement.description}
              icon={achievement.icon}
              condition={achievement.condition}
              unlocked={achievement.unlocked}
              index={i}
            />
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
