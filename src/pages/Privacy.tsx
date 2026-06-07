import { Link } from "react-router-dom";
import { SEOHead } from "@/components/SEOHead";
import { ArrowRight, Shield } from "lucide-react";
import { motion } from "framer-motion";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
};

const Privacy = () => {
  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="سياسة الخصوصية - ذكّرني"
        description="سياسة الخصوصية لتطبيق ذكّرني. تعرّف على كيفية جمع واستخدام وحماية بياناتك الشخصية."
        path="/privacy"
      />

      {/* Header */}
      <header className="border-b border-border/40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/landing" className="flex items-center gap-2 text-foreground hover:text-primary transition-colors">
            <ArrowRight className="w-5 h-5" />
            <span className="font-bold">العودة</span>
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 gradient-gold rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground">ذكّرني</span>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="container mx-auto px-4 py-10 sm:py-16 max-w-3xl">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="bg-card/80 backdrop-blur-sm border border-border/60 rounded-2xl sm:rounded-3xl p-6 sm:p-10 shadow-card"
        >
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground mb-2">
            Privacy Policy
          </h1>
          <p className="text-sm text-muted-foreground mb-8">
            Last updated: June 07, 2026
          </p>

          <div className="space-y-8 text-foreground/90 text-sm sm:text-base leading-relaxed">
            <section>
              <p>
                This Privacy Policy describes Our policies and procedures on the collection, use and disclosure of Your information when You use the Service and tells You about Your privacy rights and how the law protects You.
              </p>
              <p className="mt-3">
                We use Your Personal Data to provide and improve the Service. By using the Service, You agree to the collection and use of information in accordance with this Privacy Policy.
              </p>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-foreground mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary inline-block" />
                Interpretation and Definitions
              </h2>
              <h3 className="font-bold text-foreground mb-2">Definitions</h3>
              <ul className="space-y-2 list-disc list-inside text-muted-foreground">
                <li><span className="text-foreground font-medium">Account</span> means a unique account created for You to access our Service.</li>
                <li><span className="text-foreground font-medium">Company</span> refers to zakirni.</li>
                <li><span className="text-foreground font-medium">Country</span> refers to: Palestinian Territories</li>
                <li><span className="text-foreground font-medium">Personal Data</span> is any information that relates to an identified or identifiable individual.</li>
                <li><span className="text-foreground font-medium">Website</span> refers to zakirni, accessible from https://zakirni.lovable.app</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-foreground mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary inline-block" />
                Collecting and Using Your Personal Data
              </h2>
              <h3 className="font-bold text-foreground mb-2">Types of Data Collected</h3>
              <p className="text-muted-foreground">
                We may collect: Email address, and Usage Data (IP address, browser type, pages visited).
              </p>

              <h3 className="font-bold text-foreground mb-2 mt-4">Use of Your Personal Data</h3>
              <p className="text-muted-foreground">
                We use your data to provide and maintain the Service, manage your Account, and contact you about updates.
              </p>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-foreground mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary inline-block" />
                Retention
              </h2>
              <p className="text-muted-foreground">
                We retain Personal Data only as long as necessary. Account data is retained for the duration of your account plus up to 24 months after closure.
              </p>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-foreground mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary inline-block" />
                Delete Your Personal Data
              </h2>
              <p className="text-muted-foreground">
                You may delete your account and data at any time from account settings, or by contacting us.
              </p>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-foreground mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary inline-block" />
                Security
              </h2>
              <p className="text-muted-foreground">
                We strive to use commercially reasonable means to protect your data, but cannot guarantee absolute security.
              </p>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-foreground mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary inline-block" />
                Children&apos;s Privacy
              </h2>
              <p className="text-muted-foreground">
                Our Service does not address anyone under the age of 16. We do not knowingly collect data from children under 16.
              </p>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-foreground mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary inline-block" />
                Changes to this Privacy Policy
              </h2>
              <p className="text-muted-foreground">
                We may update this Privacy Policy and will notify you by posting the new policy on this page.
              </p>
            </section>

            <section>
              <h2 className="text-lg sm:text-xl font-bold text-foreground mb-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary inline-block" />
                Contact Us
              </h2>
              <p className="text-muted-foreground">
                By email:{" "}
                <a
                  href="mailto:mohammedabukwaik2006@gmail.com"
                  className="text-primary hover:underline underline-offset-4"
                >
                  mohammedabukwaik2006@gmail.com
                </a>
              </p>
            </section>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-border/40">
        <div className="container mx-auto px-4 text-center">
          <p className="text-xs text-muted-foreground">
            © ٢٠٢٥ ذكّرني. جميع الحقوق محفوظة.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Privacy;
