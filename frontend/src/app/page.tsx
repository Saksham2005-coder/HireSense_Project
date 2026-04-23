import Link from "next/link";
import { ArrowRight, Zap, BarChart3, Target, FileText, Shield, Briefcase } from "lucide-react";

const features = [
  { icon: Target, title: "ATS Score", desc: "Know exactly how recruiters' software rates your resume before you apply.", color: "bg-teal-50 text-teal-700 border-teal-100" },
  { icon: BarChart3, title: "Skill Gap Analysis", desc: "See which skills top companies demand that your resume is missing.", color: "bg-amber-50 text-amber-700 border-amber-100" },
  { icon: Zap, title: "AI Rewrite Engine", desc: "Rewrite weak bullet points into powerful, metric-driven achievements.", color: "bg-emerald-50 text-emerald-700 border-emerald-100" },
  { icon: FileText, title: "Cover Letter AI", desc: "Generate tailored cover letters in seconds, not hours.", color: "bg-rose-50 text-rose-700 border-rose-100" },
  { icon: BarChart3, title: "Salary Intelligence", desc: "See your salary potential before and after skill improvements.", color: "bg-violet-50 text-violet-700 border-violet-100" },
  { icon: Briefcase, title: "Job Tracker", desc: "Track every application, interview, and offer in one clean workspace.", color: "bg-sky-50 text-sky-700 border-sky-100" },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#F7F5F0] text-[#1C1C17]">
      {/* ── Nav ─────────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 bg-[#F7F5F0]/90 backdrop-blur-md border-b border-[#E5E1D8]">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight text-[#1C1C17]">CareerLens</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="text-sm font-medium text-[#78716C] hover:text-[#1C1C17] transition-colors px-4 py-2">
              Sign In
            </Link>
            <Link href="/auth/register" className="text-sm font-semibold bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 rounded-xl transition-all duration-200 shadow-sm hover:shadow-md">
              Get Started Free
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        {/* Subtle decorative blobs */}
        <div className="absolute top-[-100px] right-[-100px] w-[500px] h-[500px] rounded-full bg-teal-100/40 blur-[80px] pointer-events-none" />
        <div className="absolute bottom-0 left-[-80px] w-[400px] h-[400px] rounded-full bg-amber-100/30 blur-[80px] pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-6 pt-20 pb-24 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-teal-50 border border-teal-200 text-teal-700 rounded-full px-4 py-1.5 text-xs font-semibold mb-8 animate-fade-in">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
            Powered by Gemini Flash · Live Job Market Data
          </div>

          {/* Heading */}
          <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight leading-[1.08] mb-6 animate-slide-up">
            Your resume, <br />
            <span className="text-teal-600 relative inline-block">
              intelligently scored
              <svg className="absolute -bottom-1 left-0 w-full" viewBox="0 0 300 8" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M1 5.5C50 2 100 1 150 3.5C200 6 250 6.5 299 4" stroke="#0D9488" strokeWidth="2.5" strokeLinecap="round"/>
              </svg>
            </span>
          </h1>

          <p className="text-lg md:text-xl text-[#78716C] max-w-2xl mx-auto leading-relaxed mb-10 animate-slide-up" style={{ animationDelay: "80ms" }}>
            Upload your resume, pick a target role, and get an instant ATS score,
            skill gap report, rewrite suggestions, and salary intelligence — all in under 60 seconds.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-16 animate-slide-up" style={{ animationDelay: "160ms" }}>
            <Link href="/auth/register" className="inline-flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold px-8 py-4 rounded-2xl transition-all duration-200 shadow-lg shadow-teal-600/20 hover:shadow-teal-600/30 hover:-translate-y-0.5 text-sm">
              Analyse My Resume Free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/auth/login" className="inline-flex items-center justify-center gap-2 bg-white border border-[#E5E1D8] hover:border-teal-200 text-[#1C1C17] font-semibold px-8 py-4 rounded-2xl transition-all duration-200 hover:-translate-y-0.5 shadow-sm text-sm">
              Sign In
            </Link>
          </div>

          {/* Social proof row */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#78716C] animate-fade-in" style={{ animationDelay: "240ms" }}>
            {["✓ No credit card required", "✓ 3 free analyses/month", "✓ Real-time job market data", "✓ Export-ready reports"].map((t) => (
              <span key={t} className="font-medium">{t}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats Strip ─────────────────────────────────────────────── */}
      <section className="border-y border-[#E5E1D8] bg-white">
        <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { label: "Resumes Analysed", value: "12,000+" },
            { label: "Avg Score Improvement", value: "+23 pts" },
            { label: "Skills Tracked", value: "500+" },
            { label: "Roles Supported", value: "20+" },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-3xl font-display font-bold text-teal-600 mb-1">{s.value}</p>
              <p className="text-sm text-[#78716C]">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Everything you need to land the job</h2>
          <p className="text-[#78716C] max-w-xl mx-auto text-base">Stop guessing why you don't hear back. CareerLens gives you the exact intelligence recruiters and ATS systems use.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <div key={f.title} className="bg-white rounded-2xl border border-[#E5E1D8] p-6 hover:border-teal-200 hover:-translate-y-1 transition-all duration-200 shadow-sm hover:shadow-md" style={{ boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${f.color}`}>
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-display font-semibold text-base mb-2">{f.title}</h3>
              <p className="text-sm text-[#78716C] leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA Banner ──────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="bg-teal-600 rounded-3xl p-12 text-center text-white relative overflow-hidden">
          <div className="absolute top-[-60px] right-[-60px] w-64 h-64 rounded-full bg-teal-500/30 blur-2xl pointer-events-none" />
          <div className="absolute bottom-[-40px] left-[-40px] w-48 h-48 rounded-full bg-teal-700/40 blur-2xl pointer-events-none" />
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Ready to get hired faster?</h2>
            <p className="text-teal-100 mb-8 max-w-md mx-auto text-base">Join thousands of job seekers who use CareerLens to optimise their resumes and land interviews.</p>
            <Link href="/auth/register" className="inline-flex items-center gap-2 bg-white text-teal-700 hover:bg-teal-50 font-semibold px-8 py-4 rounded-2xl transition-all duration-200 shadow-lg hover:-translate-y-0.5 text-sm">
              Start for Free — No Card Needed
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────── */}
      <footer className="border-t border-[#E5E1D8] py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-teal-600 flex items-center justify-center">
              <Shield className="w-3 h-3 text-white" />
            </div>
            <span className="font-display font-semibold text-sm">CareerLens AI</span>
          </div>
          <p className="text-xs text-[#78716C]">© 2025 CareerLens. Built for job seekers who mean business.</p>
        </div>
      </footer>
    </main>
  );
}
