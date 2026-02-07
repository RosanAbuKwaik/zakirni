import { motion } from "framer-motion";
import { Lock } from "lucide-react";

interface AchievementBadgeProps {
  title: string;
  description: string;
  icon: string;
  condition: string;
  unlocked: boolean;
  index?: number;
}

export function AchievementBadge({
  title,
  description,
  icon,
  condition,
  unlocked,
  index = 0,
}: AchievementBadgeProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className={`relative rounded-xl border p-4 text-center transition-all ${
        unlocked
          ? "gradient-card border-[hsl(var(--primary))]/30 shadow-gold"
          : "bg-muted/30 border-border opacity-50"
      }`}
    >
      <div className="text-3xl mb-2">
        {unlocked ? icon : <Lock className="w-8 h-8 mx-auto text-muted-foreground" />}
      </div>
      <h4 className={`font-bold text-sm ${unlocked ? "text-primary" : "text-muted-foreground"}`}>
        {title}
      </h4>
      <p className="text-xs text-muted-foreground mt-1">
        {unlocked ? description : condition}
      </p>
      {unlocked && (
        <div className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-[hsl(var(--success))] flex items-center justify-center">
          <span className="text-[10px]">✓</span>
        </div>
      )}
    </motion.div>
  );
}
