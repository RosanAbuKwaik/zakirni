import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mascot } from "./Mascot";
import { Button } from "./ui/button";
import { Zap, Coffee, Battery } from "lucide-react";

type MoodOption = "energized" | "normal" | "tired";

interface DailyCheckInProps {
  userName?: string | null;
  onComplete: (mood: MoodOption) => void;
}

const moodOptions: { value: MoodOption; label: string; icon: React.ReactNode; emoji: string; color: string }[] = [
  { value: "energized", label: "مليان طاقة!", icon: <Zap className="w-5 h-5" />, emoji: "⚡", color: "from-[hsl(var(--success))] to-[hsl(var(--success))]/70" },
  { value: "normal", label: "عادي", icon: <Coffee className="w-5 h-5" />, emoji: "☕", color: "from-primary to-primary/70" },
  { value: "tired", label: "تعبان شوي", icon: <Battery className="w-5 h-5" />, emoji: "😴", color: "from-[hsl(var(--important))] to-[hsl(var(--important))]/70" },
];

export function DailyCheckIn({ userName, onComplete }: DailyCheckInProps) {
  const [visible, setVisible] = useState(false);
  const [selectedMood, setSelectedMood] = useState<MoodOption | null>(null);

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    const lastCheckIn = localStorage.getItem("zakki_checkin_date");
    if (lastCheckIn !== today) {
      setVisible(true);
    }
  }, []);

  const handleSelect = (mood: MoodOption) => {
    setSelectedMood(mood);
    const today = new Date().toISOString().split("T")[0];
    localStorage.setItem("zakki_checkin_date", today);
    localStorage.setItem("zakki_mood_today", mood);
    
    setTimeout(() => {
      setVisible(false);
      onComplete(mood);
    }, 800);
  };

  if (!visible) return null;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "صباح الخير" : hour < 18 ? "مساء الخير" : "مساء النور";

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-md p-4"
      >
        <motion.div
          initial={{ scale: 0.8, y: 30 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.8, y: 30 }}
          transition={{ type: "spring", damping: 20 }}
          className="w-full max-w-sm text-center space-y-6"
        >
          {/* Mascot */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="flex justify-center"
          >
            <Mascot mood="happy" size="lg" showMessage={false} />
          </motion.div>

          {/* Greeting */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-2xl font-extrabold text-foreground">
              {greeting}{userName ? ` يا ${userName}` : ""} 👋
            </h2>
            <p className="text-muted-foreground mt-2">كيف حالك اليوم؟</p>
          </motion.div>

          {/* Mood Options */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="space-y-3"
          >
            {moodOptions.map((option, i) => (
              <motion.div
                key={option.value}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + i * 0.1 }}
              >
                <Button
                  variant="outline"
                  className={`w-full h-14 text-base font-bold rounded-2xl border-2 transition-all duration-300 ${
                    selectedMood === option.value
                      ? `bg-gradient-to-r ${option.color} text-primary-foreground border-transparent scale-105`
                      : "border-border hover:border-primary/50 hover:bg-muted/50"
                  }`}
                  onClick={() => handleSelect(option.value)}
                  disabled={selectedMood !== null}
                >
                  <span className="text-xl ml-2">{option.emoji}</span>
                  {option.label}
                </Button>
              </motion.div>
            ))}
          </motion.div>

          {/* Skip */}
          {!selectedMood && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
            >
              <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground"
                onClick={() => handleSelect("normal")}
              >
                تخطي
              </Button>
            </motion.div>
          )}

          {/* Confirmation */}
          <AnimatePresence>
            {selectedMood && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-lg font-bold text-primary"
              >
                {selectedMood === "energized" && "🔥 يلا ننجز اليوم!"}
                {selectedMood === "normal" && "💪 يوم جديد وفرص جديدة!"}
                {selectedMood === "tired" && "😊 خذها بهدوء، كل مهمة تحسب!"}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
