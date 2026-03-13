import { motion, AnimatePresence } from "framer-motion";
import { Star, Zap } from "lucide-react";
import { useState, useEffect } from "react";

interface XPGainAnimationProps {
  points: number;
  show: boolean;
  onComplete: () => void;
}

export function XPGainAnimation({ points, show, onComplete }: XPGainAnimationProps) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(onComplete, 1500);
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.5 }}
          animate={{ opacity: 1, y: -30, scale: 1 }}
          exit={{ opacity: 0, y: -60, scale: 0.8 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="fixed top-1/3 left-1/2 -translate-x-1/2 z-[100] pointer-events-none"
        >
          <div className="flex items-center gap-2 bg-primary/90 text-primary-foreground px-6 py-3 rounded-2xl shadow-gold">
            <Zap className="w-6 h-6 fill-current" />
            <span className="text-2xl font-bold">+{points} XP</span>
            <Star className="w-5 h-5 fill-current" />
          </div>
          
          {/* Particles */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 1, x: 0, y: 0 }}
              animate={{
                opacity: 0,
                x: (Math.random() - 0.5) * 100,
                y: (Math.random() - 0.5) * 80 - 30,
              }}
              transition={{ duration: 0.8, delay: i * 0.05 }}
              className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full bg-primary"
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
