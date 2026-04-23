"use client";
import Link from "next/link";
import { useAuthStore } from "@/store/useAuthStore";
import { Shield } from "lucide-react";

export function Navbar() {
  const { user, logout } = useAuthStore();
  return (
    <nav className="border-b border-[#E5E1D8] bg-white/90 backdrop-blur sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-teal-600 flex items-center justify-center">
            <Shield className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-display font-bold text-[#1C1C17]">CareerLens</span>
          <span className="text-[#78716C] font-normal text-sm">AI</span>
        </Link>
        <div className="flex items-center gap-4 text-sm">
          {user ? (
            <>
              <Link href="/dashboard" className="text-[#78716C] hover:text-teal-600 font-medium transition-colors">Dashboard</Link>
              <Link href="/market" className="text-[#78716C] hover:text-teal-600 font-medium transition-colors">Market</Link>
              <button onClick={logout} className="text-[#78716C] hover:text-rose-600 font-medium transition-colors">Logout</button>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="text-[#78716C] hover:text-[#1C1C17] font-medium transition-colors">Sign In</Link>
              <Link href="/auth/register" className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors shadow-sm">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
