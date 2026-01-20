import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Zap, Trophy, Target, ArrowLeft, Sparkles } from "lucide-react";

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

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 py-20 relative z-10">
          <nav className="flex items-center justify-between mb-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 gradient-gold rounded-xl flex items-center justify-center shadow-gold">
                <Sparkles className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-2xl font-bold text-foreground">مهامي</span>
            </div>
            <Link to="/auth">
              <Button variant="outline" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                تسجيل الدخول
              </Button>
            </Link>
          </nav>

          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6 animate-slide-up">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">طريقك نحو الإنتاجية</span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              أنجز مهامك بـ
              <span className="text-gradient-gold"> ذكاء</span>
              <br />
              واحصل على مكافآت
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '0.2s' }}>
              تطبيق إدارة المهام الذي يحفزك على الإنجاز من خلال نظام النقاط والمستويات. 
              نظّم يومك، تتبع تقدمك، وارفع إنتاجيتك.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{ animationDelay: '0.3s' }}>
              <Link to="/auth">
                <Button size="lg" className="gradient-gold text-primary-foreground shadow-gold hover:opacity-90 transition-opacity text-lg px-8 py-6">
                  ابدأ مجاناً
                  <ArrowLeft className="w-5 h-5 mr-2" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto mt-20 animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-primary mb-1">+١٠٠٠</div>
              <div className="text-sm text-muted-foreground">مستخدم نشط</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-primary mb-1">+٥٠٠٠٠</div>
              <div className="text-sm text-muted-foreground">مهمة منجزة</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-primary mb-1">٩٨٪</div>
              <div className="text-sm text-muted-foreground">رضا المستخدمين</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              مميزات تساعدك على الإنجاز
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              أدوات ذكية مصممة لمساعدتك في تنظيم وقتك وتحقيق أهدافك
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-card border border-border rounded-2xl p-6 hover:border-primary/50 transition-colors group"
              >
                <div className="w-14 h-14 gradient-gold rounded-xl flex items-center justify-center mb-4 text-primary-foreground group-hover:shadow-gold transition-shadow">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="gradient-card border border-border rounded-3xl p-10 md:p-16 text-center relative overflow-hidden">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
            </div>
            
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                جاهز لبدء رحلة الإنتاجية؟
              </h2>
              <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
                انضم الآن مجاناً وابدأ في تنظيم مهامك وتتبع تقدمك
              </p>
              <Link to="/auth">
                <Button size="lg" className="gradient-gold text-primary-foreground shadow-gold hover:opacity-90 transition-opacity text-lg px-8 py-6">
                  أنشئ حسابك الآن
                  <ArrowLeft className="w-5 h-5 mr-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-8 gradient-gold rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground">مهامي</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © ٢٠٢٥ مهامي. جميع الحقوق محفوظة.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
