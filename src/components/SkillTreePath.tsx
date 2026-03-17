import { motion } from "framer-motion";
import { LEVELS, getLevelProgress, LevelInfo } from "@/data/levels";
import { Lock, CheckCircle2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface SkillTreePathProps {
  totalPoints: number;
  currentLevel: number;
}

export function SkillTreePath({ totalPoints, currentLevel }: SkillTreePathProps) {
  const { currentLevel: currentLevelInfo, nextLevel, progressPercent, pointsToNext } = getLevelProgress(totalPoints);

  return (
    <div className="space-y-4">
      {/* Current Level Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="gradient-card rounded-2xl border border-border p-5 shadow-card text-center"
      >
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="text-5xl mb-2"
        >
          {currentLevelInfo.emoji}
        </motion.div>
        <h2 className="text-xl font-bold text-gradient-gold">{currentLevelInfo.title}</h2>
        <p className="text-sm text-muted-foreground mt-1">المستوى {currentLevelInfo.level}</p>

        {nextLevel && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
              <span>{currentLevelInfo.title}</span>
              <span>{nextLevel.title}</span>
            </div>
            <div className="h-3 bg-muted rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full rounded-full gradient-gold"
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1.5">
              <span className="text-primary font-bold">{pointsToNext}</span> نقطة للمستوى التالي
            </p>
          </div>
        )}
      </motion.div>

      {/* Skill Tree Vertical Path */}
      <div className="relative px-4">
        {/* Central line */}
        <div className="absolute right-1/2 top-0 bottom-0 w-0.5 bg-border translate-x-1/2" />

        <div className="space-y-0">
          {LEVELS.map((level, idx) => {
            const isUnlocked = totalPoints >= level.requiredPoints;
            const isCurrent = level.level === currentLevelInfo.level;
            const isNext = nextLevel && level.level === nextLevel.level;

            return (
              <SkillTreeNode
                key={level.level}
                level={level}
                isUnlocked={isUnlocked}
                isCurrent={isCurrent}
                isNext={isNext}
                index={idx}
                totalPoints={totalPoints}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SkillTreeNode({
  level,
  isUnlocked,
  isCurrent,
  isNext,
  index,
  totalPoints,
}: {
  level: LevelInfo;
  isUnlocked: boolean;
  isCurrent: boolean;
  isNext: boolean;
  index: number;
  totalPoints: number;
}) {
  const isLeft = index % 2 === 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: isLeft ? 20 : -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
      className={cn(
        "relative flex items-center py-3",
        isLeft ? "flex-row" : "flex-row-reverse"
      )}
    >
      {/* Content card */}
      <div className={cn("flex-1", isLeft ? "text-right pl-4" : "text-left pr-4")}>
        <div
          className={cn(
            "inline-block rounded-xl border p-3 transition-all",
            isCurrent
              ? "gradient-card border-primary shadow-gold"
              : isUnlocked
              ? "bg-card/60 border-border/60"
              : "bg-muted/30 border-border/30 opacity-60"
          )}
        >
          <div className="flex items-center gap-2">
            <span className="text-lg">{level.emoji}</span>
            <div>
              <p className={cn(
                "font-bold text-sm",
                isCurrent ? "text-primary" : isUnlocked ? "text-foreground" : "text-muted-foreground"
              )}>
                {level.title}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {level.requiredPoints} نقطة
              </p>
            </div>
          </div>
          {level.milestone && isUnlocked && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-[10px] text-primary mt-1 flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3" />
              {level.milestone}
            </motion.p>
          )}
        </div>
      </div>

      {/* Center node */}
      <div className="relative z-10 flex-shrink-0">
        <motion.div
          animate={isCurrent ? { scale: [1, 1.15, 1] } : {}}
          transition={{ duration: 1.5, repeat: Infinity }}
          className={cn(
            "w-10 h-10 rounded-full flex items-center justify-center border-2",
            isCurrent
              ? "bg-primary border-primary text-primary-foreground shadow-gold"
              : isUnlocked
              ? "bg-success/20 border-success text-success"
              : "bg-muted border-border text-muted-foreground"
          )}
        >
          {isCurrent ? (
            <Sparkles className="w-4 h-4" />
          ) : isUnlocked ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <Lock className="w-3.5 h-3.5" />
          )}
        </motion.div>
      </div>

      {/* Spacer for opposite side */}
      <div className="flex-1" />
    </motion.div>
  );
}
