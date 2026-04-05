import { useState, useEffect } from "react";
import { SEOHead } from "@/components/SEOHead";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Download, Share, MoreVertical, Plus, ArrowLeft, Smartphone, Monitor, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function Install() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [platform, setPlatform] = useState<"ios" | "android" | "desktop">("desktop");

  useEffect(() => {
    const ua = navigator.userAgent;
    if (/iPad|iPhone|iPod/.test(ua)) setPlatform("ios");
    else if (/Android/.test(ua)) setPlatform("android");
    else setPlatform("desktop");

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);

    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
    }

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") setIsInstalled(true);
    setDeferredPrompt(null);
  };

  const iosSteps = [
    { icon: <Share className="h-5 w-5" />, text: "اضغط على زر المشاركة في أسفل المتصفح" },
    { icon: <Plus className="h-5 w-5" />, text: 'مرر للأسفل واختر "إضافة إلى الشاشة الرئيسية"' },
    { icon: <CheckCircle2 className="h-5 w-5" />, text: 'اضغط "إضافة" في الأعلى للتأكيد' },
  ];

  const androidSteps = [
    { icon: <MoreVertical className="h-5 w-5" />, text: "اضغط على القائمة (⋮) في أعلى المتصفح" },
    { icon: <Download className="h-5 w-5" />, text: 'اختر "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية"' },
    { icon: <CheckCircle2 className="h-5 w-5" />, text: 'اضغط "تثبيت" للتأكيد' },
  ];

  const steps = platform === "ios" ? iosSteps : androidSteps;

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <SEOHead title="تثبيت التطبيق" description="ثبّت تطبيق ذكّرني على جهازك للوصول السريع والعمل بدون إنترنت" path="/install" />
      <div className="max-w-lg mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link to="/landing">
            <Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">تثبيت التطبيق</h1>
        </div>

        {/* Mascot */}
        <motion.div
          className="text-center mb-8"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
        >
          <div className="text-7xl mb-3">🐱</div>
          <p className="text-lg font-semibold text-foreground">
            {isInstalled ? "التطبيق مثبّت بالفعل! 🎉" : "ثبّت ذكّي على جهازك!"}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {isInstalled
              ? "يمكنك فتح التطبيق من الشاشة الرئيسية"
              : "استمتع بتجربة أسرع وإشعارات فورية"}
          </p>
        </motion.div>

        {isInstalled ? (
          <motion.div
            className="bg-primary/10 border border-primary/20 rounded-2xl p-6 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <CheckCircle2 className="h-12 w-12 text-primary mx-auto mb-3" />
            <p className="font-semibold text-foreground">التطبيق مثبّت ✅</p>
            <Link to="/">
              <Button className="mt-4">افتح التطبيق</Button>
            </Link>
          </motion.div>
        ) : (
          <>
            {/* Native install button */}
            {deferredPrompt && (
              <motion.div
                className="mb-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Button onClick={handleInstall} className="w-full h-14 text-lg gap-3 rounded-xl">
                  <Download className="h-6 w-6" />
                  تثبيت الآن
                </Button>
              </motion.div>
            )}

            {/* Platform tabs */}
            <div className="flex gap-2 mb-6">
              {[
                { key: "ios" as const, label: "iPhone / iPad", icon: <Smartphone className="h-4 w-4" /> },
                { key: "android" as const, label: "Android", icon: <Smartphone className="h-4 w-4" /> },
                { key: "desktop" as const, label: "كمبيوتر", icon: <Monitor className="h-4 w-4" /> },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setPlatform(tab.key)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                    platform === tab.key
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-accent"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Steps */}
            <div className="space-y-4">
              {platform === "desktop" ? (
                <motion.div
                  className="bg-card border border-border rounded-2xl p-6 text-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <Monitor className="h-10 w-10 text-primary mx-auto mb-3" />
                  <p className="text-foreground font-medium mb-2">التثبيت على الكمبيوتر</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    {deferredPrompt
                      ? 'اضغط زر "تثبيت الآن" أعلاه'
                      : "ابحث عن أيقونة التثبيت في شريط العنوان أو استخدم قائمة المتصفح"}
                  </p>
                </motion.div>
              ) : (
                steps.map((step, i) => (
                  <motion.div
                    key={i}
                    className="flex items-center gap-4 bg-card border border-border rounded-2xl p-4"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.15 }}
                  >
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{step.text}</p>
                    </div>
                    <div className="text-muted-foreground">{step.icon}</div>
                  </motion.div>
                ))
              )}
            </div>

            {/* Benefits */}
            <motion.div
              className="mt-8 bg-muted/50 rounded-2xl p-5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <p className="font-semibold text-foreground mb-3">لماذا تثبّت التطبيق؟</p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {["⚡ تجربة أسرع بدون متصفح", "🔔 إشعارات فورية للتذكيرات", "📱 أيقونة على الشاشة الرئيسية", "🌐 يعمل بدون إنترنت"].map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}
