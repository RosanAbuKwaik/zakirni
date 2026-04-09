import { Sparkles, Bell, Moon, BellOff, BellRing, LogOut, BarChart3, Keyboard, Trophy, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { HeartsDisplay } from "@/components/HeartsDisplay";
import { getLevelInfo } from "@/data/levels";
import { motion } from "framer-motion";

interface HeaderProps {
  doNotDisturb: boolean;
  onToggleDND: () => void;
  notificationPermission: NotificationPermission | "unsupported";
  onRequestNotificationPermission: () => Promise<boolean>;
  isNotificationSupported: boolean;
  userName?: string | null;
  onOpenShortcuts?: () => void;
  onOpenAchievements?: () => void;
  onRestartTour?: () => void;
  achievementCount?: number;
  hearts?: number;
  maxHearts?: number;
  level?: number;
}

export function Header({ 
  doNotDisturb, 
  onToggleDND,
  notificationPermission,
  onRequestNotificationPermission,
  isNotificationSupported,
  userName,
  onOpenShortcuts,
  onOpenAchievements,
  onRestartTour,
  achievementCount = 0,
  hearts = 5,
  maxHearts = 5,
  level = 1,
}: HeaderProps) {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const levelInfo = getLevelInfo(level);

  const getNotificationIcon = () => {
    if (!isNotificationSupported) return <BellOff className="w-4 h-4" />;
    if (notificationPermission === "granted") return <BellRing className="w-4 h-4" />;
    return <Bell className="w-4 h-4" />;
  };

  const getNotificationStatus = () => {
    if (!isNotificationSupported) return "الإشعارات غير مدعومة";
    if (notificationPermission === "granted") return "الإشعارات مفعّلة";
    if (notificationPermission === "denied") return "الإشعارات مرفوضة";
    return "تفعيل الإشعارات";
  };

  const ActionButton = ({ onClick, className, title, children, disabled }: { onClick?: () => void; className?: string; title?: string; children: React.ReactNode; disabled?: boolean }) => (
    <motion.button
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "p-2.5 rounded-xl transition-all duration-200",
        className
      )}
      title={title}
    >
      {children}
    </motion.button>
  );

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="sticky top-0 z-40 backdrop-blur-xl bg-background/60 border-b border-border/50"
    >
      <div className="container mx-auto px-3 md:px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <motion.div
              whileHover={{ scale: 1.05, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
              className="w-10 h-10 md:w-11 md:h-11 rounded-xl gradient-gold flex items-center justify-center shadow-gold"
            >
              <Sparkles className="w-5 h-5 md:w-6 md:h-6 text-primary-foreground" />
            </motion.div>
            <div>
              <h1 className="text-xl md:text-2xl font-extrabold text-gradient-gold leading-tight">ذكّرني</h1>
              <p className="text-[10px] md:text-xs text-muted-foreground leading-tight">
                {userName ? `مرحباً، ${userName}` : "مساعدك الشخصي"}
              </p>
            </div>
          </div>

          {/* Level Badge + Hearts - Desktop */}
          <div className="hidden md:flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate("/progress")}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-muted/60 hover:bg-muted transition-all border border-border/40"
            >
              <span className="text-base">{levelInfo.emoji}</span>
              <span className="text-sm font-bold text-primary">{levelInfo.title}</span>
            </motion.button>
            <HeartsDisplay hearts={hearts} maxHearts={maxHearts} />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-0.5 md:gap-1">
            {onOpenAchievements && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="relative">
                    <ActionButton
                      onClick={onOpenAchievements}
                      className="bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground"
                    >
                      <Trophy className="w-4 h-4" />
                      {achievementCount > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 bg-primary text-primary-foreground text-[9px] font-bold rounded-full flex items-center justify-center px-1">
                          {achievementCount}
                        </span>
                      )}
                    </ActionButton>
                  </div>
                </TooltipTrigger>
                <TooltipContent><p>الإنجازات</p></TooltipContent>
              </Tooltip>
            )}

            {onOpenShortcuts && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <ActionButton onClick={onOpenShortcuts} className="hidden md:flex bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground">
                    <Keyboard className="w-4 h-4" />
                  </ActionButton>
                </TooltipTrigger>
                <TooltipContent><p>اختصارات لوحة المفاتيح</p></TooltipContent>
              </Tooltip>
            )}

            {onRestartTour && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <ActionButton onClick={onRestartTour} className="hidden md:flex bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground">
                    <HelpCircle className="w-4 h-4" />
                  </ActionButton>
                </TooltipTrigger>
                <TooltipContent><p>دليل الاستخدام</p></TooltipContent>
              </Tooltip>
            )}

            <ActionButton
              onClick={() => navigate("/stats")}
              className="bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground"
              title="الإحصائيات"
            >
              <BarChart3 className="w-4 h-4" />
            </ActionButton>

            <ActionButton
              onClick={onToggleDND}
              className={cn(
                doNotDisturb
                  ? "bg-primary/20 text-primary"
                  : "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
              title={doNotDisturb ? "إيقاف وضع عدم الإزعاج" : "تفعيل وضع عدم الإزعاج"}
            >
              <Moon className="w-4 h-4" />
            </ActionButton>

            <ActionButton
              onClick={() => {
                if (notificationPermission !== "granted" && isNotificationSupported) {
                  onRequestNotificationPermission();
                }
              }}
              className={cn(
                notificationPermission === "granted"
                  ? "bg-[hsl(var(--success))]/15 text-[hsl(var(--success))]"
                  : notificationPermission === "denied"
                  ? "bg-[hsl(var(--urgent))]/15 text-[hsl(var(--urgent))] cursor-not-allowed"
                  : "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
              title={getNotificationStatus()}
              disabled={notificationPermission === "denied" || !isNotificationSupported}
            >
              <div className="relative">
                {getNotificationIcon()}
                {notificationPermission === "granted" && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-[hsl(var(--success))] rounded-full animate-pulse" />
                )}
              </div>
            </ActionButton>

            <Button
              variant="ghost"
              size="icon"
              onClick={signOut}
              className="p-2.5 rounded-xl h-auto w-auto text-muted-foreground hover:text-destructive"
              title="تسجيل الخروج"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
