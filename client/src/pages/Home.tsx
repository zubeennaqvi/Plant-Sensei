import { Link } from "wouter";
import { ArrowRight, Leaf, ShieldCheck, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function Home() {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 -left-4 w-72 h-72 bg-primary/10 rounded-full blur-3xl -z-10 animate-float" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl -z-10" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-sm font-medium text-primary backdrop-blur-sm"
            >
              <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-pulse" />
              AI-Powered Agriculture
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-5xl md:text-7xl font-display font-bold tracking-tight text-foreground"
            >
              Protecting nature through <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/60">
                intelligent technology
              </span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed"
            >
              Detect plant stress early, analyze growth patterns, and get actionable insights to ensure your crops thrive.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center pt-4"
            >
              <Link href="/analyze">
                <Button size="lg" className="rounded-full px-8 h-14 text-lg font-semibold shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all hover:-translate-y-0.5">
                  Start Analysis
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline" size="lg" className="rounded-full px-8 h-14 text-lg font-semibold bg-white/50 backdrop-blur border-primary/20 hover:bg-white hover:border-primary/50">
                  View Dashboard
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Hero Image */}
        <motion.div 
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="container mx-auto px-4 mt-20"
        >
          <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/20 aspect-[16/9] max-w-5xl mx-auto group">
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent z-10" />
            {/* Unsplash image of healthy green field/plant */}
            <img 
              src="https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?q=80&w=2070&auto=format&fit=crop" 
              alt="Healthy plants in a field" 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute bottom-8 left-8 z-20 text-white">
              <div className="flex items-center gap-2 mb-2">
                <div className="bg-green-500 rounded-full p-1">
                  <Leaf className="w-4 h-4 text-white" />
                </div>
                <span className="font-semibold text-sm tracking-wider uppercase">System Active</span>
              </div>
              <p className="text-3xl font-display font-bold">Real-time Health Monitoring</p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-8"
          >
            <motion.div variants={item} className="p-8 rounded-3xl bg-secondary/30 hover:bg-secondary/50 transition-colors duration-300">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 text-primary">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Stress Detection</h3>
              <p className="text-muted-foreground leading-relaxed">
                Advanced algorithms analyze visual data to identify early signs of plant stress before they become visible to the naked eye.
              </p>
            </motion.div>

            <motion.div variants={item} className="p-8 rounded-3xl bg-secondary/30 hover:bg-secondary/50 transition-colors duration-300">
              <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center mb-6 text-accent">
                <Leaf className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">NDVI Analysis</h3>
              <p className="text-muted-foreground leading-relaxed">
                Calculate Normalized Difference Vegetation Index to assess the live green vegetation content and overall health.
              </p>
            </motion.div>

            <motion.div variants={item} className="p-8 rounded-3xl bg-secondary/30 hover:bg-secondary/50 transition-colors duration-300">
              <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6 text-blue-600">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Smart Insights</h3>
              <p className="text-muted-foreground leading-relaxed">
                Get tailored recommendations for treatment and care based on the specific condition and species of your plant.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
