import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Brain, Map, Sparkles, Target, Zap, TrendingUp, ArrowRight, CheckCircle2, Info } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Navigation */}
      <header className="px-4 lg:px-6 h-16 flex items-center border-b sticky top-0 bg-background/80 backdrop-blur-md z-50">
        <Link className="flex items-center justify-center gap-2" href="/">
          <div className="bg-primary p-1.5 rounded-lg">
            <Brain className="h-6 w-6 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold tracking-tight">Ariveon</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6 items-center">
          <Link className="text-sm font-medium hover:text-primary transition-colors" href="#features">
            Features
          </Link>
          <Link className="text-sm font-medium hover:text-primary transition-colors" href="#how-it-works">
            How it works
          </Link>
          <div className="flex items-center gap-3 ml-4">
            <Button variant="ghost" asChild>
              <Link href="/login">Login</Link>
            </Button>
            <Button className="gradient-primary" asChild>
              <Link href="/register">Get Started</Link>
            </Button>
          </div>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-gradient-to-b from-primary/5 to-background">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-primary/10 text-primary mb-4">
                <Sparkles className="mr-1 h-3 w-3" />
                Next-Gen AI Learning Platform
              </div>
              <h1 className="text-4xl font-extrabold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl/none max-w-4xl">
                AI-Powered Learning That <span className="gradient-text">Adapts to You</span>
              </h1>
              <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl font-medium leading-relaxed">
                Personalized roadmaps, adaptive tutoring, and intelligent practice system designed to help you master
                any subject at your own pace.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Button size="lg" className="gradient-primary h-12 px-8 text-base shadow-lg shadow-primary/25" asChild>
                  <Link href="/register">Get Started Free</Link>
                </Button>
                <Button size="lg" variant="outline" className="h-12 px-8 text-base bg-transparent" asChild>
                  <Link href="#demo">Watch Demo</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Disclaimer Section */}
        <section className="w-full py-8 bg-background">
          <div className="container px-4 md:px-6 mx-auto max-w-4xl">
            <Alert className="border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950">
              <Info className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <AlertTitle className="text-blue-900 dark:text-blue-100">Disclaimer</AlertTitle>
              <AlertDescription className="text-blue-800 dark:text-blue-200">
                The data and statistics displayed on this page are for demonstration purposes only and do not represent actual user information or platform metrics.
              </AlertDescription>
            </Alert>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-background">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">
                Everything you need to master any topic
              </h2>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed font-medium">
                Our AI engine analyzes your goals and preferences to create a truly personalized learning experience.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  icon: Map,
                  title: "Smart Roadmaps",
                  desc: "AI generates week-by-week learning plans tailored to your specific goals and timeline.",
                },
                {
                  icon: Brain,
                  title: "Adaptive Tutoring",
                  desc: "AI tutor adjusts its teaching style—from Socratic questioning to direct explanation—based on your needs.",
                },
                {
                  icon: TrendingUp,
                  title: "Progress Tracking",
                  desc: "Real-time confidence scoring and analytics keep you informed of your mastery level at every step.",
                },
                {
                  icon: Target,
                  title: "Intelligent Practice",
                  desc: "Auto-generated quizzes and exercises that target your weak areas for maximum efficiency.",
                },
                {
                  icon: Zap,
                  title: "Smart Remediation",
                  desc: "When you struggle, the system automatically builds custom review plans to bridge knowledge gaps.",
                },
                {
                  icon: CheckCircle2,
                  title: "Mistake Analysis",
                  desc: "Deep analysis of error patterns helps you understand the root cause of mistakes and learn effectively.",
                },
              ].map((feature, i) => (
                <div
                  key={i}
                  className="group relative overflow-hidden rounded-2xl border bg-card p-8 transition-all hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1"
                >
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed font-medium">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="w-full py-12 md:py-24 lg:py-32 bg-secondary/30">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">How it works</h2>
              <p className="max-w-[900px] text-muted-foreground md:text-xl font-medium">
                Four simple steps to transform your learning journey.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  step: "01",
                  title: "Share Your Goal",
                  desc: "Tell us what you want to learn, your level, and your timeframe in plain English.",
                },
                {
                  step: "02",
                  title: "AI Generation",
                  desc: "Our system generates a personalized week-by-week roadmap with clear objectives.",
                },
                {
                  step: "03",
                  title: "Adaptive Learning",
                  desc: "Learn through interactive tutor sessions that adapt to your unique style.",
                },
                {
                  step: "04",
                  title: "Practice & Master",
                  desc: "Complete dynamic quizzes and track your progress with real-time feedback.",
                },
              ].map((step, i) => (
                <div key={i} className="flex flex-col items-center text-center space-y-4 relative">
                  <div className="text-5xl font-black text-primary/10 select-none">{step.step}</div>
                  <h3 className="text-xl font-bold">{step.title}</h3>
                  <p className="text-muted-foreground font-medium leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 bg-primary">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl text-primary-foreground">
                Ready to start your personalized learning journey?
              </h2>
              <p className="mx-auto max-w-[600px] text-primary-foreground/80 md:text-xl font-medium">
                Join 1000+ learners who are mastering new skills faster than ever with Ariveon.
              </p>
              <Button size="lg" variant="secondary" className="mt-8 h-12 px-8 text-base font-bold shadow-xl" asChild>
                <Link href="/register">
                  Get Started Free <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-12 bg-background">
        <div className="container px-4 md:px-6 mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <Link className="flex items-center gap-2" href="/">
              <div className="bg-primary p-1.5 rounded-lg">
                <Brain className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-bold">Ariveon</span>
            </Link>
            <p className="text-sm text-muted-foreground font-medium">
              The next generation of AI-driven adaptive learning.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4">Product</h4>
            <ul className="space-y-2">
              <li>
                <Link className="text-sm text-muted-foreground hover:text-primary" href="#">
                  Features
                </Link>
              </li>
              <li>
                <Link className="text-sm text-muted-foreground hover:text-primary" href="#">
                  Pricing
                </Link>
              </li>
              <li>
                <Link className="text-sm text-muted-foreground hover:text-primary" href="#">
                  Roadmap
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4">Resources</h4>
            <ul className="space-y-2">
              <li>
                <Link className="text-sm text-muted-foreground hover:text-primary" href="#">
                  Documentation
                </Link>
              </li>
              <li>
                <Link className="text-sm text-muted-foreground hover:text-primary" href="#">
                  Tutorials
                </Link>
              </li>
              <li>
                <Link className="text-sm text-muted-foreground hover:text-primary" href="#">
                  Blog
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4">Legal</h4>
            <ul className="space-y-2">
              <li>
                <Link className="text-sm text-muted-foreground hover:text-primary" href="#">
                  Privacy
                </Link>
              </li>
              <li>
                <Link className="text-sm text-muted-foreground hover:text-primary" href="#">
                  Terms
                </Link>
              </li>
              <li>
                <Link className="text-sm text-muted-foreground hover:text-primary" href="#">
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="container px-4 md:px-6 mx-auto mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Ariveon. All rights reserved.
        </div>
      </footer>
    </div>
  )
}
