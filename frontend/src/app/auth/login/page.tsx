"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, ArrowRight, Shield } from "lucide-react";
import { loginSchema, type LoginInput } from "@/lib/validations";
import { useAuthStore } from "@/store/useAuthStore";
import api from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const { setUser, setToken } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginInput) => {
    try {
      const res = await api.post("/auth/login", data);
      const { user, access, refresh } = res.data.data;
      setUser(user);
      setToken(access);
      localStorage.setItem("cl_access_token", access);
      localStorage.setItem("cl_refresh_token", refresh);
      toast.success(`Welcome back, ${user.name}!`);
      router.push("/dashboard");
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      toast.error(error.response?.data?.error || "Login failed. Check your credentials.");
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F7F5F0]">
      {/* ── Left panel ──────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-[52%] relative overflow-hidden bg-teal-600 items-center justify-center p-16">
        {/* Decorative blobs */}
        <div className="absolute top-[-80px] right-[-80px] w-96 h-96 bg-teal-500/40 rounded-full blur-[80px]" />
        <div className="absolute bottom-[-60px] left-[-60px] w-72 h-72 bg-teal-700/50 rounded-full blur-[60px]" />
        <div className="absolute top-1/2 left-1/3 w-48 h-48 bg-emerald-400/20 rounded-full blur-[50px]" />

        <div className="relative z-10 max-w-md space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 border border-white/30 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl text-white">CareerLens</span>
          </div>
          <div className="space-y-4">
            <h2 className="text-4xl font-display font-bold text-white leading-tight">
              Welcome back to your career intelligence hub.
            </h2>
            <p className="text-teal-100 text-base leading-relaxed">
              Your analyses, skill insights, and market data are waiting for you.
            </p>
          </div>
          {/* Feature pills */}
          <div className="flex flex-wrap gap-2">
            {["ATS Scoring", "Skill Gap Analysis", "Salary Intel", "AI Rewrites"].map((f) => (
              <span key={f} className="text-xs font-medium bg-white/15 border border-white/20 text-white rounded-full px-3 py-1.5">
                {f}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right panel — form ──────────────────────────── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-white">
        <div className="w-full max-w-[400px] space-y-7">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 lg:hidden">
            <div className="w-7 h-7 rounded-lg bg-teal-600 flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-[#1C1C17]">CareerLens</span>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-display font-bold text-[#1C1C17]">Sign in</h1>
            <p className="text-sm text-[#78716C]">Enter your credentials to continue.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="text-sm font-medium text-[#1C1C17]">Email Address</label>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                {...register("email")}
                className="w-full px-4 py-3 rounded-xl bg-[#F7F5F0] border border-[#E5E1D8] text-[#1C1C17] placeholder-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all text-sm"
              />
              {errors.email && <p className="text-xs text-rose-600">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="text-sm font-medium text-[#1C1C17]">Password</label>
                <button type="button" className="text-xs text-teal-600 hover:text-teal-700 font-medium transition-colors">
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  {...register("password")}
                  className="w-full px-4 py-3 pr-12 rounded-xl bg-[#F7F5F0] border border-[#E5E1D8] text-[#1C1C17] placeholder-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A8A29E] hover:text-[#78716C] transition-colors"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-rose-600">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-semibold px-6 py-3.5 rounded-xl transition-all duration-200 shadow-md shadow-teal-600/20 hover:shadow-teal-600/30 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Sign In <ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          <p className="text-center text-sm text-[#78716C]">
            Don&apos;t have an account?{" "}
            <Link href="/auth/register" className="text-teal-600 hover:text-teal-700 font-semibold transition-colors">
              Create one free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
