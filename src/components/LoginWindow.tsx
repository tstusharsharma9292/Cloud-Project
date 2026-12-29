"use client";

import React, { useState } from "react";
import { Cloud, Lock, Mail, Eye, EyeOff, ArrowRight, KeyRound, CheckCircle2 } from "lucide-react";
import { DEMO_ACCOUNTS } from "@/config/cloudwise";

interface LoginWindowProps {
  onSuccess: () => void;
}

export default function LoginWindow({ onSuccess }: LoginWindowProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitLogin(loginEmail: string, loginPassword: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed. Please check your credentials.");
        setLoading(false);
        return;
      }
      onSuccess();
    } catch {
      setError("Network error while signing in. Please try again.");
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitLogin(email, password);
  }

  function handleDemoLogin(demoEmail: string, demoPass: string) {
    setEmail(demoEmail);
    setPassword(demoPass);
    submitLogin(demoEmail, demoPass);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid md:grid-cols-5 bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200/20">
        {/* Left Branding & Demo Credentials Panel */}
        <div className="md:col-span-2 bg-slate-900 text-white p-8 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-medium mb-6">
              <Cloud className="w-3.5 h-3.5" />
              CLOUD HACKATHON 2026 · PROBLEM 2
            </div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">CloudWise</h1>
            <p className="text-slate-300 text-sm leading-relaxed">
              ABES Cloud Service-Model, Deployment-Model &amp; Elasticity Cost Advisor.
            </p>

            <div className="mt-8 space-y-3 text-xs text-slate-300">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>IaaS, PaaS, SaaS &amp; On-Premise 30-day cost breakdown</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>24-hour elasticity simulator with 1-hr scale-up SLA breaches</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Mixed-plan optimizer, break-even chart &amp; PDF export</span>
              </div>
            </div>
          </div>

          {/* Demo Credentials Card */}
          <div className="mt-8 pt-6 border-t border-slate-800">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300 mb-3">
              <KeyRound className="w-3.5 h-3.5" />
              Demo Login Credentials
            </div>
            <div className="space-y-2.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <div
                  key={acc.email}
                  className="rounded-lg bg-slate-800/80 border border-slate-700 p-2.5 text-xs"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-white">{acc.name}</span>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => handleDemoLogin(acc.email, acc.password)}
                      className="px-2 py-0.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-medium transition cursor-pointer disabled:opacity-50"
                    >
                      Use &amp; Sign In
                    </button>
                  </div>
                  <div className="text-slate-300 font-mono text-[11px]">
                    Email: <span className="text-white">{acc.email}</span>
                  </div>
                  <div className="text-slate-300 font-mono text-[11px]">
                    Pass: <span className="text-white">{acc.password}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="md:col-span-3 p-8 md:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900">Sign in to Dashboard</h2>
            <p className="text-sm text-slate-500 mt-1">
              Enter your credentials or click a demo account on the left to continue.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="evaluator@abes.ac.in"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In to CloudWise"}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-6 text-xs text-slate-400 text-center">
            Stateless HMAC-signed session · All prices simulated using the ABES Cloud Rate Card
          </p>
        </div>
      </div>
    </div>
  );
}
