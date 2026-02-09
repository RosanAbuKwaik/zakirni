import { useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useFocusTimer, TimerStatus } from "@/hooks/use-focus-timer";
import { Task } from "@/types/task";
import { Play, Pause, RotateCcw, Coffee, Star, Timer, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface FocusTimerModalProps {
  isOpen: boolean;
  task: Task | null;
  onClose: () => void;
  onSessionComplete: (taskId: string, bonusPoints: number) => void;
}

export function FocusTimerModal({ isOpen, task, onClose, onSessionComplete }: FocusTimerModalProps) {
  const {
    formattedTime,
    status,
    progress,
    sessionsCompleted,
    bonusPoints,
    start,
    pause,
    resume,
    startBreak,
    reset,
  } = useFocusTimer();

  // Award points when session completes
  useEffect(() => {
    if (status === "completed" && task) {
      onSessionComplete(task.id, bonusPoints);
    }
  }, [status, task, bonusPoints, onSessionComplete]);

  // Reset on close
  const handleClose = () => {
    if (status === "running" || status === "paused") {
      // Don't reset if timer is active, just close
    } else {
      reset();
    }
    onClose();
  };

  const statusConfig: Record<TimerStatus, { label: string; color: string }> = {
    idle: { label: "جاهز للبدء", color: "text-muted-foreground" },
    running: { label: "🔥 وقت التركيز", color: "text-primary" },
    paused: { label: "⏸️ متوقف مؤقتاً", color: "text-important" },
    break: { label: "☕ وقت الراحة", color: "text-success" },
    completed: { label: "🎉 أحسنت!", color: "text-primary" },
  };

  const currentStatus = statusConfig[status];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Timer className="w-5 h-5 text-primary" />
            وضع التركيز
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Task Info */}
          {task && (
            <div className="bg-muted/50 rounded-xl p-3 text-center">
              <p className="text-sm text-muted-foreground">المهمة الحالية</p>
              <p className="font-bold text-lg mt-1">{task.title}</p>
            </div>
          )}

          {/* Timer Display */}
          <div className="text-center space-y-4">
            <p className={cn("text-sm font-medium", currentStatus.color)}>
              {currentStatus.label}
            </p>

            <div className={cn(
              "text-7xl font-mono font-bold tabular-nums tracking-wider",
              status === "running" && "text-primary",
              status === "break" && "text-success",
              status === "completed" && "text-primary animate-pulse",
            )}>
              {formattedTime}
            </div>

            <Progress
              value={progress}
              className={cn(
                "h-3 rounded-full",
                status === "break" && "[&>div]:bg-success"
              )}
            />
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-3">
            {status === "idle" && (
              <Button onClick={start} size="lg" className="gap-2 px-8">
                <Play className="w-5 h-5" />
                ابدأ التركيز
              </Button>
            )}

            {status === "running" && (
              <>
                <Button onClick={pause} variant="secondary" size="lg" className="gap-2">
                  <Pause className="w-5 h-5" />
                  إيقاف مؤقت
                </Button>
                <Button onClick={reset} variant="ghost" size="icon">
                  <RotateCcw className="w-5 h-5" />
                </Button>
              </>
            )}

            {status === "paused" && (
              <>
                <Button onClick={resume} size="lg" className="gap-2 px-8">
                  <Play className="w-5 h-5" />
                  استمرار
                </Button>
                <Button onClick={reset} variant="ghost" size="icon">
                  <RotateCcw className="w-5 h-5" />
                </Button>
              </>
            )}

            {status === "completed" && (
              <div className="space-y-3 text-center w-full">
                <div className="bg-primary/10 rounded-xl p-4">
                  <div className="flex items-center justify-center gap-2 text-primary font-bold text-lg">
                    <Zap className="w-5 h-5" />
                    +{bonusPoints} نقطة إضافية!
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    أكملت جلسة تركيز كاملة
                  </p>
                </div>
                <div className="flex items-center justify-center gap-3">
                  <Button onClick={startBreak} variant="secondary" className="gap-2">
                    <Coffee className="w-4 h-4" />
                    استراحة 5 دقائق
                  </Button>
                  <Button onClick={start} className="gap-2">
                    <Play className="w-4 h-4" />
                    جلسة جديدة
                  </Button>
                </div>
              </div>
            )}

            {status === "break" && (
              <Button onClick={reset} variant="secondary" size="lg" className="gap-2">
                <RotateCcw className="w-5 h-5" />
                تخطي الراحة
              </Button>
            )}
          </div>

          {/* Sessions Counter */}
          {sessionsCompleted > 0 && (
            <div className="text-center text-sm text-muted-foreground">
              <span className="flex items-center justify-center gap-1">
                <Star className="w-4 h-4 text-primary" />
                الجلسات المنجزة: {sessionsCompleted}
              </span>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
