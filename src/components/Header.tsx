import { Brain, Bell, Moon } from "lucide-react";
import { cn } from "@/lib/utils";

interface HeaderProps {
  doNotDisturb: boolean;
  onToggleDND: () => void;
}

export function Header({ doNotDisturb, onToggleDND }: HeaderProps) {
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
              <p className="text-xs text-muted-foreground">مساعدك الشخصي الذكي</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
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
            <button className="relative p-3 rounded-xl bg-muted hover:bg-muted/80 transition-all">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-urgent rounded-full" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
