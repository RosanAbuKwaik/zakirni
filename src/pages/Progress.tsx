import { useNavigate } from "react-router-dom";
import { SEOHead } from "@/components/SEOHead";
import { ArrowRight, Map, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SkillTreePath } from "@/components/SkillTreePath";
import { useProfile } from "@/hooks/use-profile";
import { useTasks } from "@/hooks/use-tasks";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { useIsMobile } from "@/hooks/use-mobile";
import { motion } from "framer-motion";

export default function Progress() {
  const navigate = useNavigate();
  const { profile, loading: profileLoading } = useProfile();
  const { loading: tasksLoading } = useTasks();
  const isMobile = useIsMobile();

  if (profileLoading || tasksLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  const stats = profile?.stats || { totalPoints: 0, completedToday: 0, streak: 0, level: 1 };

  return (
    <div className={`min-h-screen ${isMobile ? "pb-24" : "pb-12"}`}>
      <SEOHead title="مسار التقدم" description="شاهد رحلتك عبر المستويات والإنجازات في ذكّرني" path="/progress" />
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/50 border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Map className="w-7 h-7 text-primary" />
            <h1 className="text-2xl font-bold text-gradient-gold">مسار التقدم</h1>
          </div>
          <Button variant="ghost" onClick={() => navigate("/")} className="gap-2">
            العودة
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-lg">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <SkillTreePath
            totalPoints={stats.totalPoints}
            currentLevel={stats.level}
          />
        </motion.div>
      </main>

      {isMobile && (
        <MobileBottomNav
          onAddTask={() => navigate("/")}
          onOpenAchievements={() => navigate("/stats")}
        />
      )}
    </div>
  );
}
