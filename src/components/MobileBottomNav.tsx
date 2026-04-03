import { useNavigate, useLocation } from "react-router-dom";
import { Home, BarChart3, Trophy, Plus, Users } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useUnreadMessages } from "@/hooks/use-unread-messages";

interface MobileBottomNavProps {
  onAddTask: () => void;
  onOpenAchievements: () => void;
}

export function MobileBottomNav({ onAddTask, onOpenAchievements }: MobileBottomNavProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { unreadCount } = useUnreadMessages();

  const navItems = [
    { icon: Home, label: "الرئيسية", path: "/", action: () => navigate("/") },
    { icon: Users, label: "الأصدقاء", path: "/friends", action: () => navigate("/friends"), badge: unreadCount },
    { icon: null, label: "إضافة", path: null, action: onAddTask, isCenter: true },
    { icon: BarChart3, label: "الإحصائيات", path: "/stats", action: () => navigate("/stats") },
    { icon: Trophy, label: "الإنجازات", path: null, action: onOpenAchievements },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
      <div className="bg-card/95 backdrop-blur-xl border-t border-border px-2 pb-[env(safe-area-inset-bottom)] pt-1">
        <div className="flex items-center justify-around">
          {navItems.map((item, index) => {
            const isActive = item.path && location.pathname === item.path;

            if (item.isCenter) {
              return (
                <button
                  key={index}
                  onClick={item.action}
                  className="relative -mt-6"
                >
                  <motion.div
                    whileTap={{ scale: 0.9 }}
                    className="w-14 h-14 rounded-2xl gradient-gold shadow-gold flex items-center justify-center"
                  >
                    <Plus className="w-7 h-7 text-primary-foreground" />
                  </motion.div>
                </button>
              );
            }

            return (
              <button
                key={index}
                onClick={item.action}
                className={cn(
                  "flex flex-col items-center py-2 px-4 rounded-xl transition-colors relative min-w-[60px]",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="bottomNavIndicator"
                    className="absolute -top-1 w-6 h-1 rounded-full bg-primary"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <div className="relative">
                  {item.icon && <item.icon className="w-5 h-5" />}
                  {(item as any).badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 bg-urgent text-urgent-foreground text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                      {(item as any).badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] mt-0.5 font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
