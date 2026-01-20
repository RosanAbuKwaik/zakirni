import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Zap, Trophy, Target, ArrowLeft, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

const Landing = () => {
  const features = [
    {
      icon: <Target className="w-8 h-8" />,
      title: "تنظيم المهام بذكاء",
      description: "رتّب مهامك حسب الأولوية واحصل على تذكيرات في الوقت المناسب"
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: "إدخال صوتي سريع",
      description: "أضف مهامك بالصوت بدلاً من الكتابة لتوفير وقتك"
    },
    {
      icon: <Trophy className="w-8 h-8" />,
      title: "نظام النقاط والمستويات",
      description: "احصل على نقاط عند إنجاز المهام وارفع مستواك"
    },
    {
      icon: <CheckCircle2 className="w-8 h-8" />,
      title: "تتبع الإنجازات",
      description: "شاهد تقدمك اليومي وحافظ على سلسلة إنجازاتك"
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.25, 0.46, 0.45, 0.94] as const
      }
    }
  };

  const scaleVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: [0.25, 0.46, 0.45, 0.94] as const
      }
    }
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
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
        </div>

        <div className="container mx-auto px-4 py-20 relative z-10">
          <motion.nav 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center justify-between mb-16"
          >
            <div className="flex items-center gap-2">
              <motion.div 
                whileHover={{ scale: 1.1, rotate: 5 }}
                className="w-10 h-10 gradient-gold rounded-xl flex items-center justify-center shadow-gold"
              >
                <Sparkles className="w-6 h-6 text-primary-foreground" />
              </motion.div>
              <span className="text-2xl font-bold text-foreground">مهامي</span>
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

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="text-center max-w-4xl mx-auto"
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
              className="text-4xl md:text-6xl font-bold text-foreground mb-6"
            >
              أنجز مهامك بـ
              <span className="text-gradient-gold"> ذكاء</span>
              <br />
              واحصل على مكافآت
            </motion.h1>

            <motion.p 
              variants={itemVariants}
              className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto"
            >
              تطبيق إدارة المهام الذي يحفزك على الإنجاز من خلال نظام النقاط والمستويات. 
              نظّم يومك، تتبع تقدمك، وارفع إنتاجيتك.
            </motion.p>

            <motion.div 
              variants={itemVariants}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link to="/auth">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button size="lg" className="gradient-gold text-primary-foreground shadow-gold hover:opacity-90 transition-opacity text-lg px-8 py-6">
                    ابدأ مجاناً
                    <ArrowLeft className="w-5 h-5 mr-2" />
                  </Button>
                </motion.div>
              </Link>
            </motion.div>
          </motion.div>

          {/* Stats */}
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={containerVariants}
            className="grid grid-cols-3 gap-8 max-w-2xl mx-auto mt-20"
          >
            {[
              { value: "+١٠٠٠", label: "مستخدم نشط" },
              { value: "+٥٠٠٠٠", label: "مهمة منجزة" },
              { value: "٩٨٪", label: "رضا المستخدمين" }
            ].map((stat, index) => (
              <motion.div 
                key={index}
                variants={scaleVariants}
                className="text-center"
              >
                <div className="text-3xl md:text-4xl font-bold text-primary mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={containerVariants}
            className="text-center mb-16"
          >
            <motion.h2 
              variants={itemVariants}
              className="text-3xl md:text-4xl font-bold text-foreground mb-4"
            >
              مميزات تساعدك على الإنجاز
            </motion.h2>
            <motion.p 
              variants={itemVariants}
              className="text-muted-foreground max-w-xl mx-auto"
            >
              أدوات ذكية مصممة لمساعدتك في تنظيم وقتك وتحقيق أهدافك
            </motion.p>
          </motion.div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={containerVariants}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                whileHover={{ y: -8, transition: { duration: 0.3 } }}
                className="bg-card border border-border rounded-2xl p-6 hover:border-primary/50 transition-colors group"
              >
                <motion.div 
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className="w-14 h-14 gradient-gold rounded-xl flex items-center justify-center mb-4 text-primary-foreground group-hover:shadow-gold transition-shadow"
                >
                  {feature.icon}
                </motion.div>
                <h3 className="text-lg font-bold text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={scaleVariants}
            className="gradient-card border border-border rounded-3xl p-10 md:p-16 text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <motion.div 
                animate={{ 
                  scale: [1, 1.2, 1],
                  opacity: [0.2, 0.3, 0.2]
                }}
                transition={{ 
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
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
              <motion.h2 
                variants={itemVariants}
                className="text-3xl md:text-4xl font-bold text-foreground mb-4"
              >
                جاهز لبدء رحلة الإنتاجية؟
              </motion.h2>
              <motion.p 
                variants={itemVariants}
                className="text-muted-foreground mb-8 max-w-lg mx-auto"
              >
                انضم الآن مجاناً وابدأ في تنظيم مهامك وتتبع تقدمك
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
            <span className="text-lg font-bold text-foreground">مهامي</span>
          </motion.div>
          <p className="text-sm text-muted-foreground">
            © ٢٠٢٥ مهامي. جميع الحقوق محفوظة.
          </p>
        </div>
      </motion.footer>
    </div>
  );
};

export default Landing;
