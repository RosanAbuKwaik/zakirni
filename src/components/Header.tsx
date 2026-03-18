import { Brain, Bell, Moon, BellOff, BellRing, LogOut, BarChart3, Keyboard, Trophy, Map, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { HeartsDisplay } from "@/components/HeartsDisplay";
import { getLevelInfo } from "@/data/levels";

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
    if (!isNotificationSupported) return <BellOff className="w-5 h-5" />;
    if (notificationPermission === "granted") return <BellRing className="w-5 h-5" />;
    return <Bell className="w-5 h-5" />;
  };

  const getNotificationStatus = () => {
    if (!isNotificationSupported) return "الإشعارات غير مدعومة";
    if (notificationPermission === "granted") return "الإشعارات مفعّلة";
    if (notificationPermission === "denied") return "الإشعارات مرفوضة";
    return "تفعيل الإشعارات";
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/50 border-b border-border">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl gradient-gold flex items-center justify-center shadow-gold animate-float">
              <Brain className="w-7 h-7 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gradient-gold">ذكّرني</h1>
              <p className="text-xs text-muted-foreground">
                {userName ? `مرحباً، ${userName}` : "مساعدك الشخصي الذكي"}
              </p>
            </div>
          </div>

          {/* Level Badge + Hearts */}
          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={() => navigate("/progress")}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-muted hover:bg-muted/80 transition-all"
              title="مسار التقدم"
            >
              <span className="text-base">{levelInfo.emoji}</span>
              <span className="text-sm font-bold text-primary">{levelInfo.title}</span>
            </button>
            <HeartsDisplay hearts={hearts} maxHearts={maxHearts} />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 md:gap-2">
            {/* Achievements */}
            {onOpenAchievements && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={onOpenAchievements}
                    className="relative p-3 rounded-xl bg-muted hover:bg-muted/80 text-muted-foreground transition-all"
                  >
                    <Trophy className="w-5 h-5" />
                    {achievementCount > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-primary text-primary-foreground text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                        {achievementCount}
                      </span>
                    )}
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>الإنجازات <kbd className="ml-1 text-xs opacity-70">A</kbd></p>
                </TooltipContent>
              </Tooltip>
            )}

            {/* Keyboard Shortcuts */}
            {onOpenShortcuts && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={onOpenShortcuts}
                    className="p-3 rounded-xl bg-muted hover:bg-muted/80 text-muted-foreground transition-all"
                  >
                    <Keyboard className="w-5 h-5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>اختصارات لوحة المفاتيح <kbd className="ml-1 text-xs opacity-70">Shift+?</kbd></p>
                </TooltipContent>
              </Tooltip>
            )}

            {/* Restart Tour */}
            {onRestartTour && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={onRestartTour}
                    className="p-3 rounded-xl bg-muted hover:bg-muted/80 text-muted-foreground transition-all"
                  >
                    <HelpCircle className="w-5 h-5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>دليل الاستخدام</p>
                </TooltipContent>
              </Tooltip>
            )}

            {/* Stats */}
            <button
              onClick={() => navigate("/stats")}
              className="p-3 rounded-xl bg-muted hover:bg-muted/80 text-muted-foreground transition-all"
              title="الإحصائيات"
            >
              <BarChart3 className="w-5 h-5" />
            </button>

            {/* DND Toggle */}
            <button
              onClick={onToggleDND}
              className={cn(
                "p-3 rounded-xl transition-all",
                doNotDisturb
                  ? "bg-primary text-primary-foreground shadow-gold"
                  : "bg-muted hover:bg-muted/80 text-muted-foreground"
              )}
              title={doNotDisturb ? "إيقاف وضع عدم الإزعاج" : "تفعيل وضع عدم الإزعاج"}
            >
              <Moon className="w-5 h-5" />
            </button>

            {/* Notifications */}
            <button 
              onClick={() => {
                if (notificationPermission !== "granted" && isNotificationSupported) {
                  onRequestNotificationPermission();
                }
              }}
              className={cn(
                "relative p-3 rounded-xl transition-all",
                notificationPermission === "granted"
                  ? "bg-success/20 text-success"
                  : notificationPermission === "denied"
                  ? "bg-urgent/20 text-urgent cursor-not-allowed"
                  : "bg-muted hover:bg-muted/80 text-muted-foreground"
              )}
              title={getNotificationStatus()}
              disabled={notificationPermission === "denied" || !isNotificationSupported}
            >
              {getNotificationIcon()}
              {notificationPermission === "granted" && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-success rounded-full animate-pulse" />
              )}
            </button>

            {/* Logout */}
            <Button
              variant="ghost"
              size="icon"
              onClick={signOut}
              className="p-3 rounded-xl"
              title="تسجيل الخروج"
            >
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
