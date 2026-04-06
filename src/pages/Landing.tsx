import { Link } from "react-router-dom";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Zap, Trophy, Target, ArrowLeft, Sparkles, Heart, Map, Bell, Mic, Shield, Star, Award, Download, Users, Timer, Flame } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

const Landing = () => {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const features = [
    {
      icon: <Target className="w-6 h-6" />,
      title: "تنظيم ذكي",
      description: "رتّب مهامك حسب الأولوية مع تذكيرات ذكية",
      emoji: "🎯",
    },
    {
      icon: <Mic className="w-6 h-6" />,
      title: "إدخال صوتي",
      description: "أضف مهامك بالصوت بلمسة واحدة",
      emoji: "🎙️",
    },
    {
      icon: <Trophy className="w-6 h-6" />,
      title: "نقاط ومستويات",
      description: "اكسب XP وارتقِ عبر 10 رتب مختلفة",
      emoji: "🏆",
    },
    {
      icon: <Heart className="w-6 h-6" />,
      title: "نظام القلوب",
      description: "حافظ على قلوبك بإنجاز المهام في وقتها",
      emoji: "❤️",
    },
    {
      icon: <Map className="w-6 h-6" />,
      title: "مسار تقدم بصري",
      description: "شاهد رحلتك بخريطة تفاعلية جميلة",
      emoji: "🗺️",
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "تحدي الأصدقاء",
      description: "تنافس مع أصدقائك وتابع تقدمهم",
      emoji: "👥",
    },
  ];

  const stagger = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const fadeUp = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } },
  };

  const scaleUp = {
    hidden: { opacity: 0, scale: 0.85 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <SEOHead
        title="ذكّرني - أنجز مهامك بذكاء"
        description="تطبيق إدارة المهام التفاعلي مع نظام نقاط وقلوب ومستويات. ابدأ رحلتك مع مساعدك الشخصي ذكّي!"
        path="/landing"
      />

      {/* ===== HERO ===== */}
      <section ref={heroRef} className="relative min-h-[100svh] flex flex-col overflow-hidden">
        {/* Animated bg blobs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.div
            animate={{ scale: [1, 1.3, 1], x: [0, 30, 0], y: [0, -20, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-20 -left-20 w-[300px] h-[300px] sm:w-[500px] sm:h-[500px] bg-primary/15 rounded-full blur-3xl"
          />
          <motion.div
            animate={{ scale: [1, 1.2, 1], x: [0, -40, 0], y: [0, 30, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute -bottom-20 -right-20 w-[350px] h-[350px] sm:w-[600px] sm:h-[600px] bg-accent/10 rounded-full blur-3xl"
          />
          <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-primary/5 rounded-full blur-3xl"
          />
        </div>

        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="container mx-auto px-4 pt-6 pb-8 relative z-10 flex-1 flex flex-col">
          {/* Nav */}
          <motion.nav
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center justify-between mb-8 sm:mb-12 md:mb-16"
          >
            <div className="flex items-center gap-2.5">
              <motion.div
                whileHover={{ scale: 1.1, rotate: 10 }}
                whileTap={{ scale: 0.9 }}
                className="w-10 h-10 sm:w-11 sm:h-11 gradient-gold rounded-xl flex items-center justify-center shadow-gold"
              >
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-primary-foreground" />
              </motion.div>
              <span className="text-xl sm:text-2xl font-bold text-foreground">ذكّرني</span>
            </div>
            <Link to="/auth">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button variant="outline" size="sm" className="gap-2 text-sm border-primary/30 hover:border-primary/60">
                  <ArrowLeft className="w-4 h-4" />
                  تسجيل الدخول
                </Button>
              </motion.div>
            </Link>
          </motion.nav>

          {/* Hero Content */}
          <div className="flex-1 flex items-center justify-center">
            <div className="w-full grid md:grid-cols-2 gap-8 md:gap-16 items-center max-w-6xl mx-auto">
              {/* Text */}
              <motion.div
                variants={stagger}
                initial="hidden"
                animate="visible"
                className="text-center md:text-right order-2 md:order-1"
              >
                <motion.div
                  variants={fadeUp}
                  className="inline-flex items-center gap-2 bg-primary/10 backdrop-blur-sm text-primary px-4 py-2 rounded-full mb-5 sm:mb-6 border border-primary/20"
                >
                  <motion.div animate={{ rotate: [0, 15, -15, 0] }} transition={{ duration: 2, repeat: Infinity }}>
                    <Sparkles className="w-4 h-4" />
                  </motion.div>
                  <span className="text-xs sm:text-sm font-medium">طريقك نحو الإنتاجية</span>
                </motion.div>

                <motion.h1
                  variants={fadeUp}
                  className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.5rem] font-extrabold text-foreground mb-5 sm:mb-6 leading-[1.2]"
                >
                  أنجز مهامك
                  <br />
                  بـ<span className="text-gradient-gold">ذكاء</span> واستمتع
                  <br />
                  <span className="text-accent">بكل لحظة</span>
                </motion.h1>

                <motion.p
                  variants={fadeUp}
                  className="text-sm sm:text-base md:text-lg text-muted-foreground mb-7 sm:mb-8 max-w-md mx-auto md:mx-0 leading-relaxed"
                >
                  حوّل مهامك اليومية إلى لعبة ممتعة مع نظام النقاط والقلوب والمستويات. تعرّف على مساعدك "ذكّي" 🐱
                </motion.p>

                <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
                  <Link to="/auth">
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Button size="lg" className="gradient-gold text-primary-foreground shadow-gold hover:opacity-90 transition-all text-base sm:text-lg px-7 py-5 sm:px-8 sm:py-6 w-full sm:w-auto rounded-2xl font-bold">
                        ابدأ مجاناً
                        <ArrowLeft className="w-5 h-5 mr-2" />
                      </Button>
                    </motion.div>
                  </Link>
                  <Link to="/install">
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Button variant="outline" size="lg" className="gap-2 text-base px-7 py-5 sm:px-8 sm:py-6 w-full sm:w-auto rounded-2xl border-border/60">
                        <Download className="w-4 h-4" />
                        حمّل التطبيق
                      </Button>
                    </motion.div>
                  </Link>
                </motion.div>
              </motion.div>

              {/* Mascot */}
              <motion.div
                initial={{ opacity: 0, scale: 0.6, rotate: -5 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="flex justify-center order-1 md:order-2"
              >
                <div className="relative w-56 h-56 sm:w-64 sm:h-64 md:w-80 md:h-80">
                  {/* Pulsing rings */}
                  <motion.div
                    animate={{ scale: [1, 1.3, 1], opacity: [0.15, 0.05, 0.15] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-0 rounded-full bg-primary/20 blur-2xl"
                  />
                  <motion.div
                    animate={{ scale: [1, 1.5, 1], opacity: [0.1, 0.02, 0.1] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                    className="absolute inset-0 rounded-full bg-accent/15 blur-3xl"
                  />

                  {/* Main mascot card */}
                  <motion.div
                    animate={{ y: [0, -12, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="relative w-full h-full rounded-[2rem] gradient-card border border-border/80 flex flex-col items-center justify-center gap-2 shadow-card backdrop-blur-sm"
                  >
                    <motion.span
                      animate={{ scale: [1, 1.08, 1] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      className="text-7xl sm:text-8xl md:text-9xl select-none"
                    >
                      🐱
                    </motion.span>
                    <div className="text-center mt-1">
                      <p className="text-lg sm:text-xl font-bold text-foreground">ذكّي</p>
                      <p className="text-xs sm:text-sm text-muted-foreground">مساعدك الشخصي</p>
                    </div>

                    {/* Floating badges */}
                    <motion.div
                      animate={{ y: [-8, 8, -8], x: [4, -4, 4], rotate: [0, 10, 0] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute -top-3 -right-3 sm:-top-4 sm:-right-4 w-10 h-10 sm:w-12 sm:h-12 gradient-gold rounded-xl flex items-center justify-center shadow-gold text-lg sm:text-xl"
                    >
                      ⭐
                    </motion.div>
                    <motion.div
                      animate={{ y: [6, -6, 6], x: [-3, 3, -3] }}
                      transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                      className="absolute -bottom-2 -left-2 sm:-bottom-3 sm:-left-3 w-9 h-9 sm:w-11 sm:h-11 bg-[hsl(var(--urgent))] rounded-xl flex items-center justify-center shadow-urgent text-base sm:text-lg"
                    >
                      ❤️
                    </motion.div>
                    <motion.div
                      animate={{ y: [-4, 8, -4] }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                      className="absolute top-4 -left-4 sm:top-6 sm:-left-6 w-9 h-9 sm:w-10 sm:h-10 bg-[hsl(var(--accent))] rounded-xl flex items-center justify-center text-base sm:text-lg"
                    >
                      🏆
                    </motion.div>
                    <motion.div
                      animate={{ y: [5, -7, 5], rotate: [0, -15, 0] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
                      className="absolute -top-1 left-1/2 -translate-x-1/2 sm:-top-2 w-8 h-8 sm:w-10 sm:h-10 bg-[hsl(var(--success))] rounded-xl flex items-center justify-center text-base sm:text-lg"
                    >
                      🔥
                    </motion.div>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Stats ticker */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
            className="grid grid-cols-3 gap-3 sm:gap-6 max-w-xl mx-auto mt-8 sm:mt-12 pb-4"
          >
            {[
              { value: "+١٠٠٠", label: "مستخدم نشط", icon: <Users className="w-4 h-4 text-primary" /> },
              { value: "+٥٠k", label: "مهمة منجزة", icon: <CheckCircle2 className="w-4 h-4 text-[hsl(var(--success))]" /> },
              { value: "٩٨٪", label: "رضا المستخدمين", icon: <Star className="w-4 h-4 text-primary" /> },
            ].map((stat, i) => (
              <motion.div
                key={i}
                variants={scaleUp}
                className="text-center bg-card/50 backdrop-blur-sm border border-border/50 rounded-2xl py-3 px-2 sm:py-4 sm:px-4"
              >
                <div className="flex items-center justify-center gap-1 mb-1">
                  {stat.icon}
                  <span className="text-xl sm:text-2xl md:text-3xl font-extrabold text-foreground">{stat.value}</span>
                </div>
                <span className="text-[10px] sm:text-xs text-muted-foreground">{stat.label}</span>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-6 h-10 border-2 border-muted-foreground/30 rounded-full flex items-start justify-center pt-2"
          >
            <motion.div className="w-1.5 h-1.5 bg-primary rounded-full" />
          </motion.div>
        </motion.div>
      </section>

      {/* ===== FEATURES ===== */}
      <section className="py-14 sm:py-20 md:py-24 relative">
        <div className="absolute inset-0 bg-card/30 pointer-events-none" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
            className="text-center mb-10 sm:mb-14"
          >
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-accent/10 text-accent px-4 py-1.5 rounded-full mb-4 text-xs sm:text-sm font-medium border border-accent/20">
              <Zap className="w-3.5 h-3.5" />
              مميزات قوية
            </motion.div>
            <motion.h2 variants={fadeUp} className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground mb-3">
              كل ما تحتاجه في مكان واحد
            </motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground max-w-md mx-auto text-sm sm:text-base">
              أدوات ذكية تحوّل مهامك اليومية إلى تجربة تفاعلية ممتعة
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={stagger}
            className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5"
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                variants={fadeUp}
                whileHover={{ y: -6, scale: 1.02, transition: { duration: 0.3 } }}
                className="group bg-card/80 backdrop-blur-sm border border-border/60 rounded-2xl sm:rounded-3xl p-4 sm:p-5 md:p-6 hover:border-primary/40 transition-all duration-300 cursor-default"
              >
                <div className="flex items-start gap-3 sm:gap-4">
                  <motion.div
                    whileHover={{ scale: 1.15, rotate: 8 }}
                    className="w-10 h-10 sm:w-12 sm:h-12 gradient-gold rounded-xl sm:rounded-2xl flex items-center justify-center text-primary-foreground shadow-gold shrink-0 text-lg sm:text-2xl"
                  >
                    {feature.emoji}
                  </motion.div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-foreground mb-0.5 sm:mb-1">{feature.title}</h3>
                    <p className="text-muted-foreground text-[11px] sm:text-xs md:text-sm leading-relaxed">{feature.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="py-14 sm:py-20 md:py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
            className="text-center mb-10 sm:mb-14"
          >
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-[hsl(var(--success))]/10 text-[hsl(var(--success))] px-4 py-1.5 rounded-full mb-4 text-xs sm:text-sm font-medium border border-[hsl(var(--success))]/20">
              <Flame className="w-3.5 h-3.5" />
              خطوات بسيطة
            </motion.div>
            <motion.h2 variants={fadeUp} className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground mb-3">
              كيف يعمل التطبيق؟
            </motion.h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={stagger}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 max-w-4xl mx-auto"
          >
            {[
              { step: "١", emoji: "📝", title: "أضف مهامك", desc: "بالكتابة أو بالصوت" },
              { step: "٢", emoji: "✅", title: "أنجز واكسب", desc: "نقاط XP لكل مهمة" },
              { step: "٣", emoji: "📈", title: "ارتقِ بمستواك", desc: "من مبتدئ إلى قائد" },
              { step: "٤", emoji: "🏆", title: "افتح إنجازات", desc: "شارات ومكافآت" },
            ].map((item, index) => (
              <motion.div key={index} variants={fadeUp} className="text-center group">
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl gradient-card border border-border/60 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-3xl sm:text-4xl shadow-card group-hover:shadow-gold transition-shadow duration-300"
                >
                  {item.emoji}
                  <div className="absolute -top-2 -right-2 w-6 h-6 sm:w-7 sm:h-7 gradient-gold rounded-lg flex items-center justify-center text-[10px] sm:text-xs font-bold text-primary-foreground shadow-sm">
                    {item.step}
                  </div>
                </motion.div>
                <h3 className="text-sm sm:text-base font-bold text-foreground mb-0.5">{item.title}</h3>
                <p className="text-[11px] sm:text-xs text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section className="py-14 sm:py-20 md:py-24 relative">
        <div className="absolute inset-0 bg-card/30 pointer-events-none" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
            className="text-center mb-10 sm:mb-12"
          >
            <motion.h2 variants={fadeUp} className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground mb-3">
              ماذا يقول مستخدمونا؟
            </motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground text-sm sm:text-base">
              آراء حقيقية من مجتمعنا المتنامي
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={stagger}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 max-w-4xl mx-auto"
          >
            {[
              { name: "أحمد", text: "التطبيق غيّر طريقة تنظيمي ليومي! نظام النقاط يحفزني أكثر من أي تطبيق آخر", avatar: "🧑‍💻", role: "مطور برمجيات" },
              { name: "سارة", text: "أحب شخصية ذكّي وإشعاراته المحفزة. أنصح به بشدة لكل طالب جامعي", avatar: "👩‍🎨", role: "مصممة" },
              { name: "خالد", text: "مسار التقدم رائع! وصلت لمستوى 'خبير' والآن أسعى للقمة", avatar: "👨‍🚀", role: "رائد أعمال" },
            ].map((t, index) => (
              <motion.div
                key={index}
                variants={fadeUp}
                whileHover={{ y: -4 }}
                className="bg-card/80 backdrop-blur-sm border border-border/60 rounded-2xl p-5 sm:p-6 hover:border-primary/30 transition-all duration-300"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-11 h-11 rounded-2xl gradient-card border border-border/60 flex items-center justify-center text-xl shadow-sm">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-bold text-foreground text-sm">{t.name}</p>
                    <p className="text-[10px] text-muted-foreground">{t.role}</p>
                  </div>
                  <div className="flex gap-0.5 mr-auto">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-primary text-primary" />
                    ))}
                  </div>
                </div>
                <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">"{t.text}"</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="py-14 sm:py-20 md:py-24">
        <div className="container mx-auto px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={scaleUp}
            className="relative gradient-card border border-border/60 rounded-[2rem] p-8 sm:p-12 md:p-16 text-center overflow-hidden"
          >
            {/* Glow */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <motion.div
                animate={{ scale: [1, 1.3, 1], opacity: [0.15, 0.25, 0.15] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-primary/20 rounded-full blur-3xl"
              />
            </div>

            <div className="relative z-10">
              <motion.div
                animate={{ y: [0, -8, 0], scale: [1, 1.05, 1] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="text-5xl sm:text-6xl md:text-7xl mb-4 sm:mb-6 inline-block"
              >
                🐱
              </motion.div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground mb-3 sm:mb-4">
                ذكّي بانتظارك! 🎉
              </h2>
              <p className="text-muted-foreground mb-6 sm:mb-8 max-w-md mx-auto text-sm sm:text-base leading-relaxed">
                انضم الآن مجاناً وابدأ رحلتك في تنظيم المهام وتحقيق أهدافك
              </p>
              <Link to="/auth">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-block">
                  <Button size="lg" className="gradient-gold text-primary-foreground shadow-gold hover:opacity-90 transition-all text-base sm:text-lg px-8 py-5 sm:py-6 rounded-2xl font-bold">
                    أنشئ حسابك الآن
                    <ArrowLeft className="w-5 h-5 mr-2" />
                  </Button>
                </motion.div>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <motion.footer
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="py-8 sm:py-10 border-t border-border/40"
      >
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <div className="w-8 h-8 gradient-gold rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground">ذكّرني</span>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground">
            © ٢٠٢٥ ذكّرني. جميع الحقوق محفوظة.
          </p>
        </div>
      </motion.footer>
    </div>
  );
};

export default Landing;
