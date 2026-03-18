import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  X, ChevronLeft, ChevronRight, Sparkles, 
  PlusCircle, Mic, Trophy, Heart, Target, 
  BarChart3, Timer, CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface TourStep {
  title: string;
  description: string;
  icon: React.ReactNode;
  tip?: string;
}

const tourSteps: TourStep[] = [
  {
    title: "مرحباً بك في ذكّي! 🎉",
    description: "سأرشدك خطوة بخطوة لتتعلم كيف تستخدم التطبيق بأفضل طريقة وتحقق أقصى استفادة منه.",
    icon: <Sparkles className="w-8 h-8" />,
    tip: "يمكنك إعادة تشغيل هذا الدليل في أي وقت من الإعدادات.",
  },
  {
    title: "أضف أول مهمة ✏️",
    description: "استخدم شريط الإضافة السريعة في أعلى الصفحة لكتابة مهمتك. اختر الأولوية: عاجل 🔴، مهم 🟡، أو لاحقاً 🔵 — هذا يساعدك تركّز على الأهم أولاً.",
    icon: <PlusCircle className="w-8 h-8" />,
    tip: "اختصار لوحة المفاتيح: اضغط N لإضافة مهمة بسرعة!",
  },
  {
    title: "الإدخال الصوتي 🎙️",
    description: "مو لازم تكتب! اضغط على زر المايك وقل مهمتك بصوتك — الذكاء الاصطناعي يحولها لمهمة مرتبة تلقائياً.",
    icon: <Mic className="w-8 h-8" />,
    tip: "جرب تقول: 'ذاكر رياضيات الساعة 5 عاجل' — وشوف السحر!",
  },
  {
    title: "أكمل المهام واكسب XP ⭐",
    description: "كل مهمة تنجزها تعطيك نقاط خبرة (XP). كل ما زادت النقاط، ارتفع مستواك! المهام العاجلة تعطي نقاط أكثر.",
    icon: <Trophy className="w-8 h-8" />,
    tip: "اسحب المهمة لليمين ✅ لإكمالها، أو لليسار ❌ لحذفها.",
  },
  {
    title: "نظام القلوب ❤️",
    description: "عندك 5 قلوب. إذا ما أكملت مهامك اليومية، تخسر قلب! حافظ على قلوبك بإنجاز مهامك بانتظام.",
    icon: <Heart className="w-8 h-8" />,
    tip: "القلوب تتجدد لما ترجع تنجز مهامك — لا تقلق!",
  },
  {
    title: "التحدي اليومي 🎯",
    description: "كل يوم في تحدي جديد ينتظرك! أكمله واحصل على نقاط إضافية. التحديات تخلي الإنتاجية ممتعة.",
    icon: <Target className="w-8 h-8" />,
    tip: "شوف التحدي اليومي في الشريط الجانبي أو أسفل الصفحة.",
  },
  {
    title: "مؤقت التركيز ⏱️",
    description: "اضغط على أيقونة المؤقت بجانب أي مهمة لتشغيل وضع التركيز. اشتغل بدون تشتت واكسب نقاط إضافية!",
    icon: <Timer className="w-8 h-8" />,
    tip: "جلسة تركيز 25 دقيقة = نقاط بونص!",
  },
  {
    title: "تابع تقدمك 📊",
    description: "صفحة الإحصائيات تعرض لك أداءك اليومي والأسبوعي، سلسلة الإنجاز، والإنجازات اللي فتحتها.",
    icon: <BarChart3 className="w-8 h-8" />,
    tip: "زُر صفحة التقدم لرؤية خريطة المهارات الكاملة!",
  },
  {
    title: "أنت جاهز! 🚀",
    description: "الحين تقدر تبدأ تستخدم ذكّي بكل ثقة. أضف مهامك، أكملها، واستمتع بالرحلة!",
    icon: <CheckCircle2 className="w-8 h-8" />,
    tip: "نصيحة: ابدأ بمهمة وحدة صغيرة واكملها — هذا يعطيك دفعة للاستمرار!",
  },
];

interface GuidedTourProps {
  onComplete: () => void;
  isOpen: boolean;
}

export function GuidedTour({ onComplete, isOpen }: GuidedTourProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = useCallback(() => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onComplete();
    }
  }, [currentStep, onComplete]);

  const handlePrev = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  }, [currentStep]);

  const handleSkip = useCallback(() => {
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === "ArrowLeft") handleNext();
      if (e.key === "ArrowRight") handlePrev();
      if (e.key === "Escape") handleSkip();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleNext, handlePrev, handleSkip]);

  const step = tourSteps[currentStep];
  const progress = ((currentStep + 1) / tourSteps.length) * 100;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleSkip} />

          {/* Card */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-md bg-card border border-border rounded-3xl shadow-2xl overflow-hidden"
          >
            {/* Progress bar */}
            <div className="h-1.5 bg-muted">
              <motion.div
                className="h-full bg-primary rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>

            {/* Close button */}
            <button
              onClick={handleSkip}
              className="absolute top-4 left-4 p-1.5 rounded-full hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Step counter */}
            <div className="absolute top-4 right-4 text-sm text-muted-foreground font-medium">
              {currentStep + 1} / {tourSteps.length}
            </div>

            {/* Content */}
            <div className="px-6 pt-12 pb-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.25 }}
                  className="text-center"
                >
                  {/* Icon */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", delay: 0.1, damping: 15 }}
                    className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-primary/10 flex items-center justify-center text-primary"
                  >
                    {step.icon}
                  </motion.div>

                  {/* Title */}
                  <h3 className="text-xl font-bold text-foreground mb-3">{step.title}</h3>

                  {/* Description */}
                  <p className="text-muted-foreground leading-relaxed text-sm mb-4">
                    {step.description}
                  </p>

                  {/* Tip */}
                  {step.tip && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="bg-primary/5 border border-primary/20 rounded-xl p-3 text-xs text-primary"
                    >
                      💡 {step.tip}
                    </motion.div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Navigation */}
            <div className="px-6 pb-6 flex items-center gap-3">
              {currentStep > 0 ? (
                <Button
                  variant="outline"
                  onClick={handlePrev}
                  className="flex-1 rounded-xl"
                >
                  <ChevronRight className="w-4 h-4 ml-1" />
                  السابق
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  onClick={handleSkip}
                  className="flex-1 rounded-xl text-muted-foreground"
                >
                  تخطي
                </Button>
              )}

              <Button
                onClick={handleNext}
                className="flex-1 rounded-xl"
              >
                {currentStep === tourSteps.length - 1 ? (
                  <>
                    ابدأ الآن!
                    <Sparkles className="w-4 h-4 mr-1" />
                  </>
                ) : (
                  <>
                    التالي
                    <ChevronLeft className="w-4 h-4 mr-1" />
                  </>
                )}
              </Button>
            </div>

            {/* Dots indicator */}
            <div className="flex justify-center gap-1.5 pb-4">
              {tourSteps.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentStep(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === currentStep
                      ? "w-6 bg-primary"
                      : i < currentStep
                      ? "w-1.5 bg-primary/40"
                      : "w-1.5 bg-muted-foreground/30"
                  }`}
                />
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
