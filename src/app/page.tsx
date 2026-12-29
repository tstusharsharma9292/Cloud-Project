"use client";

import React, { useEffect, useState } from "react";
import LoginWindow from "@/components/LoginWindow";
import Dashboard from "@/components/Dashboard";

interface UserInfo {
  email: string;
  name: string;
  role: string;
}

export default function HomePage() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [checking, setChecking] = useState(true);

  async function checkAuth() {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    checkAuth();
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white text-sm">
        Loading CloudWise...
      </div>
    );
  }

  if (!user) {
    return <LoginWindow onSuccess={checkAuth} />;
  }

  return <Dashboard user={user} onLogout={() => setUser(null)} />;
}
