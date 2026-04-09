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
      <div className="bg-card/90 backdrop-blur-xl border-t border-border/50 px-1 pb-[env(safe-area-inset-bottom)] pt-1">
        <div className="flex items-center justify-around">
          {navItems.map((item, index) => {
            const isActive = item.path && location.pathname === item.path;

            if (item.isCenter) {
              return (
                <motion.button
                  key={index}
                  whileTap={{ scale: 0.85 }}
                  onClick={item.action}
                  className="relative -mt-5"
                >
                  <div className="w-13 h-13 rounded-2xl gradient-gold shadow-gold flex items-center justify-center" style={{ width: 52, height: 52 }}>
                    <Plus className="w-6 h-6 text-primary-foreground" />
                  </div>
                </motion.button>
              );
            }

            return (
              <motion.button
                key={index}
                whileTap={{ scale: 0.9 }}
                onClick={item.action}
                className={cn(
                  "flex flex-col items-center py-2 px-3 rounded-xl transition-colors relative",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="bottomNavIndicator"
                    className="absolute -top-1 w-5 h-0.5 rounded-full bg-primary"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <div className="relative">
                  {item.icon && <item.icon className="w-5 h-5" />}
                  {(item as any).badge > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 bg-[hsl(var(--urgent))] text-[hsl(var(--urgent-foreground))] text-[8px] font-bold rounded-full w-3.5 h-3.5 flex items-center justify-center">
                      {(item as any).badge}
                    </span>
                  )}
                </div>
                <span className="text-[9px] mt-0.5 font-medium">{item.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
