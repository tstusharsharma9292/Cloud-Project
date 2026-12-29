"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Cloud, GitCompare, BookOpen, LogOut, LayoutDashboard, Activity } from "lucide-react";

interface NavbarProps {
  userEmail?: string;
  userRole?: string;
  onLogout?: () => void;
}

export default function Navbar({ userEmail, userRole, onLogout }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    if (onLogout) {
      onLogout();
    } else {
      router.push("/");
      router.refresh();
    }
  }

  const navLinks = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/compare", label: "Compare Scenarios", icon: GitCompare },
    { href: "/how-we-decide", label: "How We Decide", icon: BookOpen },
  ];

  return (
    <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-sm">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-slate-900 leading-none">CloudWise</div>
              <div className="text-[11px] text-slate-500 mt-0.5">ABES Cloud Advisor</div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    active
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
            <a
              href="/health"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
            >
              <Activity className="w-4 h-4 text-emerald-600" />
              /health
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {userEmail && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-xs text-slate-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="font-medium">{userEmail}</span>
              {userRole && (
                <span className="px-1.5 py-0.5 rounded bg-white text-slate-600 font-semibold border border-slate-200">
                  {userRole}
                </span>
              )}
            </div>
          )}
          {userEmail && (
            <button
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
