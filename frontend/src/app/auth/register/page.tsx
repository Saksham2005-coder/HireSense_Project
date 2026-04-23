"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, ArrowRight, Shield } from "lucide-react";
import { registerSchema, type RegisterInput } from "@/lib/validations";
import { useAuthStore } from "@/store/useAuthStore";
import api from "@/lib/api";

function PasswordStrength({ password }: { password: string }) {
  const getStrength = (pw: string): number => {
    let s = 0;
    if (pw.length >= 8) s++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
    if (/\d/.test(pw)) s++;
    if (/[^a-zA-Z0-9]/.test(pw)) s++;
    return s;
  };
  const strength = getStrength(password);
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  const barColors = ["", "bg-rose-500", "bg-amber-500", "bg-teal-400", "bg-emerald-500"];
  const textColors = ["", "text-rose-600", "text-amber-600", "text-teal-600", "text-emerald-600"];
  if (!password) return null;
  return (
    <div className="space-y-1.5">
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= strength ? barColors[strength] : "bg-[#E5E1D8]"}`} />
        ))}
      </div>
      <p className={`text-xs font-medium ${textColors[strength]}`}>{labels[strength]}</p>
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const { setUser, setToken } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const passwordValue = watch("password", "");

  const onSubmit = async (data: RegisterInput) => {
    try {
      const res = await api.post("/auth/register", { name: data.name, email: data.email, password: data.password });
      const { user, access, refresh } = res.data.data;
      setUser(user);
      setToken(access);
      localStorage.setItem("cl_access_token", access);
      localStorage.setItem("cl_refresh_token", refresh);
      toast.success("Account created! Welcome to CareerLens.");
      router.push("/dashboard");
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error.response?.data?.error || "Registration failed. Please try again.");
    }
  };

  const inputClass = "w-full px-4 py-3 rounded-xl bg-[#F7F5F0] border border-[#E5E1D8] text-[#1C1C17] placeholder-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all text-sm";

  return (
    <div className="min-h-screen flex bg-[#F7F5F0]">
      {/* ── Left panel ──────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-[52%] relative overflow-hidden bg-emerald-700 items-center justify-center p-16">
        <div className="absolute top-[-80px] right-[-80px] w-96 h-96 bg-emerald-600/40 rounded-full blur-[80px]" />
        <div className="absolute bottom-[-60px] left-[-60px] w-72 h-72 bg-teal-800/50 rounded-full blur-[60px]" />
        <div className="absolute top-1/3 right-1/4 w-40 h-40 bg-amber-300/10 rounded-full blur-[40px]" />

        <div className="relative z-10 max-w-md space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 border border-white/30 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl text-white">CareerLens</span>
          </div>
          <div className="space-y-4">
            <h2 className="text-4xl font-display font-bold text-white leading-tight">
              Your resume, supercharged with AI intelligence.
            </h2>
            <p className="text-emerald-100 text-base leading-relaxed">
              Real-time ATS scoring, skill gap analysis, and salary intelligence — backed by live job market data.
            </p>
          </div>
          <div className="space-y-3">
            {["✓ 3 free analyses every month", "✓ Role-specific skill gap reports", "✓ AI-powered bullet point rewrites", "✓ Salary before & after estimates"].map((f) => (
              <p key={f} className="text-sm text-emerald-100">{f}</p>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right panel — form ──────────────────────────── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-white overflow-y-auto">
        <div className="w-full max-w-[400px] space-y-6">
          <div className="flex items-center gap-2 lg:hidden">
            <div className="w-7 h-7 rounded-lg bg-teal-600 flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-[#1C1C17]">CareerLens</span>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-display font-bold text-[#1C1C17]">Create your account</h1>
            <p className="text-sm text-[#78716C]">Start analysing your resume in under 2 minutes.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="register-name" className="text-sm font-medium text-[#1C1C17]">Full Name</label>
              <input id="register-name" type="text" placeholder="John Doe" {...register("name")} className={inputClass} />
              {errors.name && <p className="text-xs text-rose-600">{errors.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="register-email" className="text-sm font-medium text-[#1C1C17]">Email Address</label>
              <input id="register-email" type="email" placeholder="you@example.com" {...register("email")} className={inputClass} />
              {errors.email && <p className="text-xs text-rose-600">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="register-password" className="text-sm font-medium text-[#1C1C17]">Password</label>
              <div className="relative">
                <input id="register-password" type={showPassword ? "text" : "password"} placeholder="At least 8 characters" {...register("password")} className={`${inputClass} pr-12`} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A8A29E] hover:text-[#78716C] transition-colors" aria-label="Toggle password">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-rose-600">{errors.password.message}</p>}
              <PasswordStrength password={passwordValue} />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="register-confirm" className="text-sm font-medium text-[#1C1C17]">Confirm Password</label>
              <div className="relative">
                <input id="register-confirm" type={showConfirm ? "text" : "password"} placeholder="Re-enter your password" {...register("confirmPassword")} className={`${inputClass} pr-12`} />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A8A29E] hover:text-[#78716C] transition-colors" aria-label="Toggle confirm">
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-xs text-rose-600">{errors.confirmPassword.message}</p>}
            </div>

            <button type="submit" disabled={isSubmitting} className="w-full flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold px-6 py-3.5 rounded-xl transition-all duration-200 shadow-md shadow-teal-600/20 hover:shadow-teal-600/30 disabled:opacity-50 disabled:cursor-not-allowed text-sm">
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Create Account <ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          <p className="text-center text-sm text-[#78716C]">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-teal-600 hover:text-teal-700 font-semibold transition-colors">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
