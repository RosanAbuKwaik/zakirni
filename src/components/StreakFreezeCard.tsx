import { motion } from "framer-motion";
import { Snowflake, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface Props {
  active: boolean;
  totalPoints: number;
  onChange: () => void;
}

const COST = 200;

export function StreakFreezeCard({ active, totalPoints, onChange }: Props) {
  const { user } = useAuth();

  const buy = async () => {
    if (!user) return;
    if (active) return;
    if (totalPoints < COST) {
      toast.error(`تحتاج ${COST} نقطة لشراء التجميد`);
      return;
    }
    const { error } = await supabase
      .from("profiles")
      .update({ streak_freeze: true, total_points: totalPoints - COST })
      .eq("user_id", user.id);
    if (error) {
      toast.error("خطأ في الشراء");
      return;
    }
    toast.success("❄️ تم تفعيل تجميد السلسلة!");
    onChange();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="gradient-card rounded-2xl border border-border p-4 shadow-card"
    >
      <div className="flex items-start gap-3">
        <motion.div
          animate={{ rotate: active ? 360 : 0 }}
          transition={{ duration: 4, repeat: active ? Infinity : 0, ease: "linear" }}
          className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
            active ? "bg-[hsl(199,89%,48%)]/20" : "bg-muted"
          }`}
        >
          <Snowflake className={`w-6 h-6 ${active ? "text-[hsl(199,89%,48%)]" : "text-muted-foreground"}`} />
        </motion.div>
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-sm">تجميد السلسلة</h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            {active ? "مفعّل — يحمي سلسلتك ليوم واحد" : `يحمي سلسلتك إذا فاتك يوم — ${COST} نقطة`}
          </p>
          {active ? (
            <div className="mt-2 flex items-center gap-1 text-xs text-[hsl(var(--success))]">
              <Check className="w-3.5 h-3.5" /> جاهز للاستخدام
            </div>
          ) : (
            <Button onClick={buy} size="sm" variant="outline" className="mt-2 h-8 text-xs">
              شراء بـ {COST} نقطة
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
