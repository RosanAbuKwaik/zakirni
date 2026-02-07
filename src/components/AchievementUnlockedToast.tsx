import { motion, AnimatePresence } from "framer-motion";
import { AchievementDefinition } from "@/data/achievements";
import { X } from "lucide-react";

interface AchievementUnlockedToastProps {
  achievement: AchievementDefinition | null;
  onDismiss: () => void;
}

export function AchievementUnlockedToast({ achievement, onDismiss }: AchievementUnlockedToastProps) {
  if (!achievement) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 60, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 60, scale: 0.9 }}
        transition={{ type: "spring", damping: 15, stiffness: 200 }}
        className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 max-w-sm w-full mx-4"
      >
        <div className="gradient-card rounded-2xl border border-[hsl(var(--primary))]/40 p-5 shadow-gold relative overflow-hidden">
          {/* Shimmer overlay */}
          <div className="absolute inset-0 animate-shimmer pointer-events-none" />

          <button
            onClick={onDismiss}
            className="absolute top-3 left-3 p-1 rounded-lg hover:bg-muted/50 text-muted-foreground"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="text-center relative">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2, damping: 10 }}
              className="text-5xl mb-3"
            >
              {achievement.icon}
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <p className="text-xs text-primary font-bold mb-1">🏆 إنجاز جديد!</p>
              <h3 className="text-lg font-bold text-gradient-gold">{achievement.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{achievement.description}</p>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
