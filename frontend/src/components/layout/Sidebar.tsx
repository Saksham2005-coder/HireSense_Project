"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  FileText,
  TrendingUp,
  Briefcase,
  LogOut,
  Shield,
  ChevronLeft,
  Crown,
} from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { cn } from "@/lib/utils";
import { useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/market",    label: "Market Intel", icon: TrendingUp },
  { href: "/tracker",   label: "Job Tracker",  icon: Briefcase },
];

export default function Sidebar() {
  const pathname  = usePathname();
  const router    = useRouter();
  const { user, logout } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("cl_access_token");
    localStorage.removeItem("cl_refresh_token");
    logout();
    router.push("/auth/login");
  };

  return (
    <aside
      className={cn(
        "h-screen sticky top-0 flex flex-col border-r border-[#E5E1D8] bg-white transition-all duration-300",
        collapsed ? "w-[68px]" : "w-60"
      )}
      style={{ boxShadow: "1px 0 0 #E5E1D8" }}
    >
      {/* Logo */}
      <div className={cn("flex items-center gap-2.5 px-4 py-5 border-b border-[#E5E1D8]", collapsed && "justify-center px-3")}>
        <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center flex-shrink-0 shadow-sm">
          <Shield className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <span className="font-display font-bold text-base tracking-tight text-[#1C1C17]">
            CareerLens
          </span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            "ml-auto text-[#78716C] hover:text-[#1C1C17] transition-colors p-1 rounded-lg hover:bg-stone-100",
            collapsed && "ml-0"
          )}
          aria-label="Toggle sidebar"
        >
          <ChevronLeft className={cn("w-4 h-4 transition-transform duration-200", collapsed && "rotate-180")} />
        </button>
      </div>

      {/* Nav links */}
      <nav className="flex-1 py-4 px-2 space-y-0.5">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150",
                collapsed && "justify-center px-0",
                isActive
                  ? "bg-teal-50 text-teal-700 border border-teal-100"
                  : "text-[#78716C] hover:text-[#1C1C17] hover:bg-stone-100 border border-transparent"
              )}
            >
              <item.icon className={cn("w-4.5 h-4.5 flex-shrink-0", isActive ? "text-teal-600" : "")} style={{ width: "18px", height: "18px" }} />
              {!collapsed && <span>{item.label}</span>}
              {isActive && !collapsed && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-teal-500" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Upgrade to Pro card */}
      {!collapsed && user?.plan === "free" && (
        <div className="mx-3 mb-3 p-4 rounded-2xl bg-gradient-to-br from-teal-50 to-emerald-50 border border-teal-100">
          <div className="flex items-center gap-2 mb-1.5">
            <Crown className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-xs font-semibold text-[#1C1C17]">Go Pro</span>
          </div>
          <p className="text-xs text-[#78716C] mb-3 leading-relaxed">
            Unlimited analyses, priority AI, and advanced insights.
          </p>
          <button className="w-full py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors shadow-sm">
            Upgrade Now
          </button>
        </div>
      )}

      {/* User profile + logout */}
      <div className="border-t border-[#E5E1D8] px-2 py-3">
        <div className={cn("flex items-center gap-3 px-2", collapsed && "justify-center")}>
          <div className="w-8 h-8 rounded-full bg-teal-100 border border-teal-200 flex items-center justify-center text-xs font-bold text-teal-700 flex-shrink-0">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#1C1C17] truncate">{user?.name || "User"}</p>
              <p className="text-[11px] text-[#78716C] capitalize">{user?.plan || "free"} plan</p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={handleLogout}
              className="text-[#78716C] hover:text-rose-500 transition-colors p-1.5 rounded-lg hover:bg-rose-50"
              aria-label="Log out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
