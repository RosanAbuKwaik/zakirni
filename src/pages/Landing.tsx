import { Link } from "react-router-dom";
import { SEOHead } from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Zap, Trophy, Target, ArrowLeft, Sparkles, Heart, Map, Bell, Mic, Shield, Star, Award, Download } from "lucide-react";
import { motion } from "framer-motion";

const Landing = () => {
  const features = [
    {
      icon: <Target className="w-7 h-7" />,
      title: "تنظيم المهام بذكاء",
      description: "رتّب مهامك حسب الأولوية واحصل على تذكيرات في الوقت المناسب",
      color: "from-primary to-important"
    },
    {
      icon: <Mic className="w-7 h-7" />,
      title: "إدخال صوتي سريع",
      description: "أضف مهامك بالصوت بدلاً من الكتابة لتوفير وقتك",
      color: "from-accent to-primary"
    },
    {
      icon: <Trophy className="w-7 h-7" />,
      title: "نظام النقاط والمستويات",
      description: "احصل على نقاط عند إنجاز المهام وارفع مستواك عبر 10 رتب",
      color: "from-primary to-important"
    },
    {
      icon: <Heart className="w-7 h-7" />,
      title: "نظام القلوب",
      description: "حافظ على قلوبك بإنجاز المهام في الوقت المحدد",
      color: "from-destructive to-important"
    },
    {
      icon: <Map className="w-7 h-7" />,
      title: "مسار التقدم البصري",
      description: "شاهد رحلتك عبر المستويات مع ألقاب وإنجازات مميزة",
      color: "from-success to-accent"
    },
    {
      icon: <Bell className="w-7 h-7" />,
      title: "إشعارات ذكية تحفيزية",
      description: "رسائل مخصصة بناءً على أدائك ووقتك لتبقيك محفزاً",
      color: "from-accent to-primary"
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] as const }
    }
  };

  const scaleVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] as const }
    }
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <SEOHead title="ذكّرني - أنجز مهامك بذكاء" description="تطبيق إدارة المهام التفاعلي مع نظام نقاط وقلوب ومستويات. ابدأ رحلتك مع مساعدك الشخصي ذكّي!" path="/landing" />
      {/* Hero Section */}
      <section className="relative overflow-hidden min-h-[90vh] flex flex-col">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.5, delay: 0.3, ease: "easeOut" }}
            className="absolute bottom-20 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl"
          />
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            transition={{ duration: 2, delay: 0.6 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl"
          />
        </div>

        <div className="container mx-auto px-4 py-6 md:py-10 relative z-10 flex-1 flex flex-col">
          {/* Nav */}
          <motion.nav
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center justify-between mb-10 md:mb-16"
          >
            <div className="flex items-center gap-2">
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="w-10 h-10 gradient-gold rounded-xl flex items-center justify-center shadow-gold"
              >
                <Sparkles className="w-6 h-6 text-primary-foreground" />
              </motion.div>
              <span className="text-2xl font-bold text-foreground">ذكّرني</span>
            </div>
            <Link to="/auth">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button variant="outline" className="gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  تسجيل الدخول
                </Button>
              </motion.div>
            </Link>
          </motion.nav>

          {/* Hero Content */}
          <div className="flex-1 flex items-center">
            <div className="w-full grid md:grid-cols-2 gap-8 md:gap-12 items-center">
              {/* Text */}
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="text-center md:text-right order-2 md:order-1"
              >
                <motion.div
                  variants={itemVariants}
                  className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6"
                >
                  <Sparkles className="w-4 h-4" />
                  <span className="text-sm font-medium">طريقك نحو الإنتاجية</span>
                </motion.div>

                <motion.h1
                  variants={itemVariants}
                  className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight"
                >
                  أنجز مهامك بـ
                  <span className="text-gradient-gold"> ذكاء</span>
                  <br />
                  واحصل على مكافآت
                </motion.h1>

                <motion.p
                  variants={itemVariants}
                  className="text-base md:text-lg text-muted-foreground mb-8 max-w-lg mx-auto md:mx-0"
                >
                  تطبيق إدارة المهام الذي يحفزك على الإنجاز من خلال نظام النقاط والقلوب والمستويات.
                  تعرّف على مساعدك الشخصي "ذكّي" 🐱
                </motion.p>

                <motion.div
                  variants={itemVariants}
                  className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start"
                >
                  <Link to="/auth">
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Button size="lg" className="gradient-gold text-primary-foreground shadow-gold hover:opacity-90 transition-opacity text-lg px-8 py-6 w-full sm:w-auto">
                        ابدأ مجاناً
                        <ArrowLeft className="w-5 h-5 mr-2" />
                      </Button>
                    </motion.div>
                  </Link>
                </motion.div>
              </motion.div>

              {/* Mascot Illustration */}
              <motion.div
                initial={{ opacity: 0, scale: 0.5, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
                className="flex justify-center order-1 md:order-2"
              >
                <div className="relative">
                  {/* Glow ring */}
                  <motion.div
                    animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-0 rounded-full bg-primary/20 blur-2xl"
                  />
                  {/* Mascot card */}
                  <motion.div
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    className="relative w-48 h-48 sm:w-56 sm:h-56 md:w-72 md:h-72 rounded-3xl gradient-card border border-border flex flex-col items-center justify-center gap-3 shadow-card"
                  >
                    <span className="text-7xl sm:text-8xl md:text-9xl">🐱</span>
                    <div className="text-center">
                      <p className="text-lg md:text-xl font-bold text-foreground">ذكّي</p>
                      <p className="text-xs md:text-sm text-muted-foreground">مساعدك الشخصي</p>
                    </div>
                    {/* Floating elements around mascot */}
                    <motion.div
                      animate={{ y: [-5, 5, -5], x: [3, -3, 3] }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute -top-4 -right-4 text-2xl md:text-3xl"
                    >⭐</motion.div>
                    <motion.div
                      animate={{ y: [5, -5, 5], x: [-3, 3, -3] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                      className="absolute -bottom-3 -left-3 text-xl md:text-2xl"
                    >❤️</motion.div>
                    <motion.div
                      animate={{ y: [-3, 6, -3] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                      className="absolute top-2 -left-6 text-lg md:text-xl"
                    >🏆</motion.div>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Stats */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={containerVariants}
            className="grid grid-cols-3 gap-4 md:gap-8 max-w-2xl mx-auto mt-10 md:mt-16 pb-6"
          >
            {[
              { value: "+١٠٠٠", label: "مستخدم نشط" },
              { value: "+٥٠٠٠٠", label: "مهمة منجزة" },
              { value: "٩٨٪", label: "رضا المستخدمين" }
            ].map((stat, index) => (
              <motion.div key={index} variants={scaleVariants} className="text-center">
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary mb-1">{stat.value}</div>
                <div className="text-xs sm:text-sm text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={containerVariants}
            className="text-center mb-12 md:mb-16"
          >
            <motion.h2
              variants={itemVariants}
              className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4"
            >
              مميزات تجعل الإنتاجية ممتعة
            </motion.h2>
            <motion.p
              variants={itemVariants}
              className="text-muted-foreground max-w-xl mx-auto text-sm md:text-base"
            >
              أدوات ذكية مصممة بأسلوب Duolingo لتحويل مهامك اليومية إلى تجربة تفاعلية محفزة
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={containerVariants}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6"
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                whileHover={{ y: -8, transition: { duration: 0.3 } }}
                className="bg-card border border-border rounded-2xl p-5 md:p-6 hover:border-primary/50 transition-colors group"
              >
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className="w-12 h-12 md:w-14 md:h-14 gradient-gold rounded-xl flex items-center justify-center mb-4 text-primary-foreground group-hover:shadow-gold transition-shadow"
                >
                  {feature.icon}
                </motion.div>
                <h3 className="text-base md:text-lg font-bold text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-xs md:text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How it works Section */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={containerVariants}
            className="text-center mb-12 md:mb-16"
          >
            <motion.h2 variants={itemVariants} className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4">
              كيف يعمل التطبيق؟
            </motion.h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={containerVariants}
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto"
          >
            {[
              { step: "١", icon: "📝", title: "أضف مهامك", desc: "بالكتابة أو بالصوت" },
              { step: "٢", icon: "✅", title: "أنجز وأكسب", desc: "نقاط XP مع كل إنجاز" },
              { step: "٣", icon: "📈", title: "ارتقِ بمستواك", desc: "من مبتدئ إلى قائد" },
              { step: "٤", icon: "🏆", title: "افتح إنجازات", desc: "شارات ومكافآت حصرية" }
            ].map((item, index) => (
              <motion.div key={index} variants={itemVariants} className="text-center">
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  className="w-16 h-16 md:w-20 md:h-20 rounded-2xl gradient-card border border-border flex items-center justify-center mx-auto mb-4 text-3xl md:text-4xl shadow-card"
                >
                  {item.icon}
                </motion.div>
                <div className="text-xs font-bold text-primary mb-1">الخطوة {item.step}</div>
                <h3 className="text-sm md:text-base font-bold text-foreground mb-1">{item.title}</h3>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 md:py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={containerVariants}
            className="text-center mb-12"
          >
            <motion.h2 variants={itemVariants} className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4">
              ماذا يقول مستخدمونا؟
            </motion.h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={containerVariants}
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6 max-w-4xl mx-auto"
          >
            {[
              { name: "أحمد", text: "التطبيق غيّر طريقة تنظيمي ليومي بالكامل! نظام النقاط يحفزني أكثر", avatar: "🧑‍💻" },
              { name: "سارة", text: "أحب شخصية ذكّي 🐱 وإشعاراته المحفزة. أنصح به بشدة", avatar: "👩‍🎨" },
              { name: "خالد", text: "مسار التقدم رائع! وصلت لمستوى 'خبير' والآن أسعى للقمة", avatar: "👨‍🚀" }
            ].map((t, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                className="bg-card border border-border rounded-2xl p-5 md:p-6"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full gradient-card border border-border flex items-center justify-center text-xl">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="font-bold text-foreground text-sm">{t.name}</p>
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-primary text-primary" />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-muted-foreground text-xs md:text-sm">"{t.text}"</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={scaleVariants}
            className="gradient-card border border-border rounded-3xl p-8 md:p-16 text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.3, 0.2] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary/20 rounded-full blur-3xl"
              />
            </div>

            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="relative z-10"
            >
              <motion.div variants={itemVariants} className="text-5xl md:text-6xl mb-4">🐱</motion.div>
              <motion.h2
                variants={itemVariants}
                className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4"
              >
                ذكّي بانتظارك! 🎉
              </motion.h2>
              <motion.p
                variants={itemVariants}
                className="text-muted-foreground mb-8 max-w-lg mx-auto text-sm md:text-base"
              >
                انضم الآن مجاناً وابدأ رحلتك مع مساعدك الشخصي في تنظيم المهام وتحقيق الأهداف
              </motion.p>
              <motion.div variants={itemVariants}>
                <Link to="/auth">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="inline-block"
                  >
                    <Button size="lg" className="gradient-gold text-primary-foreground shadow-gold hover:opacity-90 transition-opacity text-lg px-8 py-6">
                      أنشئ حسابك الآن
                      <ArrowLeft className="w-5 h-5 mr-2" />
                    </Button>
                  </motion.div>
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="py-8 border-t border-border"
      >
        <div className="container mx-auto px-4 text-center">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center justify-center gap-2 mb-4"
          >
            <div className="w-8 h-8 gradient-gold rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground">ذكّرني</span>
          </motion.div>
          <p className="text-sm text-muted-foreground">
            © ٢٠٢٥ ذكّرني. جميع الحقوق محفوظة.
          </p>
        </div>
      </motion.footer>
    </div>
  );
};

export default Landing;
