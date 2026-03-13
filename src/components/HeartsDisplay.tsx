import { Heart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface HeartsDisplayProps {
  hearts: number;
  maxHearts: number;
}

export function HeartsDisplay({ hearts, maxHearts }: HeartsDisplayProps) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: maxHearts }).map((_, i) => (
        <AnimatePresence key={i} mode="wait">
          {i < hearts ? (
            <motion.div
              key={`full-${i}`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0, rotate: -30 }}
              transition={{ type: "spring", stiffness: 400, damping: 15, delay: i * 0.05 }}
            >
              <Heart className="w-5 h-5 fill-[hsl(var(--urgent))] text-[hsl(var(--urgent))] drop-shadow-sm" />
            </motion.div>
          ) : (
            <motion.div
              key={`empty-${i}`}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.3 }}
              transition={{ delay: i * 0.05 }}
            >
              <Heart className="w-5 h-5 text-muted-foreground" />
            </motion.div>
          )}
        </AnimatePresence>
      ))}
    </div>
  );
}
