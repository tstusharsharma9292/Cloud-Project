"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Save,
  Play,
  ExternalLink,
  Database,
  Wand2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  ABES_RATE_CARD,
  IaaSSize,
  WORKLOAD_TEMPLATES,
} from "@/config/cloudwise";
import { AdvisorResult, runAdvisor, WorkloadInput } from "@/lib/advisor";
import ScenarioReportView from "./ScenarioReportView";
import Navbar from "./Navbar";

interface SavedScenarioSummary {
  id: string;
  name: string;
  createdBy: string;
  createdAt: string;
  result: AdvisorResult;
}

interface DashboardProps {
  user: { email: string; name: string; role: string };
  onLogout: () => void;
}

export default function Dashboard({ user, onLogout }: DashboardProps) {
  const defaultTemplate = WORKLOAD_TEMPLATES[0];

  const [workload, setWorkload] = useState<WorkloadInput>({
    name: defaultTemplate.name,
    users: defaultTemplate.users,
    storageGb: defaultTemplate.storageGb,
    dataOutGb: defaultTemplate.dataOutGb,
    osControlNeeded: defaultTemplate.osControlNeeded,
    dataMustStayOnCampus: defaultTemplate.dataMustStayOnCampus,
    iaasSize: defaultTemplate.iaasSize,
    hourlyRps: [...defaultTemplate.hourlyRps],
  });

  const [result, setResult] = useState<AdvisorResult>(() =>
    runAdvisor({
      name: defaultTemplate.name,
      users: defaultTemplate.users,
      storageGb: defaultTemplate.storageGb,
      dataOutGb: defaultTemplate.dataOutGb,
      osControlNeeded: defaultTemplate.osControlNeeded,
      dataMustStayOnCampus: defaultTemplate.dataMustStayOnCampus,
      iaasSize: defaultTemplate.iaasSize,
      hourlyRps: [...defaultTemplate.hourlyRps],
    })
  );

  const [plainEnglish, setPlainEnglish] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{
    type: "success" | "error";
    text: string;
    shareUrl?: string;
  } | null>(null);

  const [savedScenarios, setSavedScenarios] = useState<SavedScenarioSummary[]>([]);
  const [storageMode, setStorageMode] = useState<string>("postgres");

  async function fetchScenarios() {
    try {
      const res = await fetch("/api/scenarios");
      if (res.ok) {
        const data = await res.json();
        setSavedScenarios(data.scenarios || []);
        setStorageMode(data.storageMode || "postgres");
      }
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    fetchScenarios();
  }, []);

  function applyTemplate(templateId: string) {
    const t = WORKLOAD_TEMPLATES.find((x) => x.id === templateId);
    if (!t) return;
    const next: WorkloadInput = {
      name: t.name,
      users: t.users,
      storageGb: t.storageGb,
      dataOutGb: t.dataOutGb,
      osControlNeeded: t.osControlNeeded,
      dataMustStayOnCampus: t.dataMustStayOnCampus,
      iaasSize: t.iaasSize,
      hourlyRps: [...t.hourlyRps],
    };
    setWorkload(next);
    setResult(runAdvisor(next));
    setSaveMessage(null);
  }

  function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    setResult(runAdvisor(workload));
    setSaveMessage(null);
  }

  async function handleAiParse() {
    if (!plainEnglish.trim()) return;
    setAiLoading(true);
    setSaveMessage(null);
    try {
      const res = await fetch("/api/parse-workload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: plainEnglish }),
      });
      const data = await res.json();
      if (res.ok && data.workload) {
        setWorkload(data.workload);
        setResult(runAdvisor(data.workload));
      }
    } finally {
      setAiLoading(false);
    }
  }

  async function handleSaveScenario() {
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch("/api/scenarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(workload),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveMessage({
          type: "error",
          text: data.error || "Failed to save scenario.",
        });
      } else {
        setSaveMessage({
          type: "success",
          text: "Scenario saved to cloud database!",
          shareUrl: data.shareUrl,
        });
        fetchScenarios();
      }
    } catch {
      setSaveMessage({
        type: "error",
        text: "Network error while saving scenario.",
      });
    } finally {
      setSaving(false);
    }
  }

  function updateHourRps(index: number, value: string) {
    const num = Math.max(0, Number(value) || 0);
    setWorkload((prev) => {
      const copy = [...prev.hourlyRps];
      copy[index] = num;
      return { ...prev, hourlyRps: copy };
    });
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar userEmail={user.email} userRole={user.role} onLogout={onLogout} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Optional AI Bonus: Plain-English Workload Parser */}
        <section className="no-print bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl p-6 text-white shadow-md">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-100 mb-2">
            <Sparkles className="w-4 h-4" />
            Optional AI Bonus · Plain-English Workload Autofill
          </div>
          <div className="flex flex-col md:flex-row gap-3">
            <input
              type="text"
              value={plainEnglish}
              onChange={(e) => setPlainEnglish(e.target.value)}
              placeholder='e.g. "Food delivery app for 1500 users, 300 GB storage, 500 GB transfer, 600 req/s peak, public cloud"'
              className="flex-1 px-4 py-2.5 rounded-xl bg-white/95 text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-white"
            />
            <button
              type="button"
              disabled={aiLoading || !plainEnglish.trim()}
              onClick={handleAiParse}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
            >
              <Wand2 className="w-4 h-4" />
              {aiLoading ? "Parsing..." : "Auto-Fill Form"}
            </button>
          </div>
        </section>

        {/* Workload Form + Saved Scenarios Sidebar */}
        <section className="no-print grid lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleAnalyze}
            className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  1. Workload Configuration
                </h2>
                <p className="text-xs text-slate-500">
                  Pick a preset template or customize every parameter below
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {WORKLOAD_TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => applyTemplate(t.id)}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-200 text-xs font-medium text-slate-700 transition cursor-pointer"
                  >
                    {t.name.split(" (")[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Scenario Name
                </label>
                <input
                  type="text"
                  required
                  value={workload.name || ""}
                  onChange={(e) =>
                    setWorkload((p) => ({ ...p, name: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Active Users
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={workload.users}
                  onChange={(e) =>
                    setWorkload((p) => ({
                      ...p,
                      users: Math.max(1, Number(e.target.value) || 1),
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  IaaS VM Size
                </label>
                <select
                  value={workload.iaasSize}
                  onChange={(e) =>
                    setWorkload((p) => ({
                      ...p,
                      iaasSize: e.target.value as IaaSSize,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  {Object.entries(ABES_RATE_CARD.iaas).map(([key, vm]) => (
                    <option key={key} value={key}>
                      {vm.name} (₹{vm.hourlyRateInr}/hr · {vm.capacityRps} req/s)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Storage (GB)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={workload.storageGb}
                  onChange={(e) =>
                    setWorkload((p) => ({
                      ...p,
                      storageGb: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Data Transfer Out (GB)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={workload.dataOutGb}
                  onChange={(e) =>
                    setWorkload((p) => ({
                      ...p,
                      dataOutGb: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <label className="flex items-center gap-2.5 pt-4 cursor-pointer text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={workload.osControlNeeded}
                  onChange={(e) =>
                    setWorkload((p) => ({
                      ...p,
                      osControlNeeded: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 rounded border-slate-300 text-blue-600"
                />
                OS-level control needed
              </label>
              <label className="flex items-center gap-2.5 pt-4 cursor-pointer text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={workload.dataMustStayOnCampus}
                  onChange={(e) =>
                    setWorkload((p) => ({
                      ...p,
                      dataMustStayOnCampus: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 rounded border-slate-300 text-blue-600"
                />
                Data must stay on campus
              </label>
            </div>

            {/* 24-Hour Traffic Curve */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-slate-700">
                  24-Hour Traffic Curve (requests / second)
                </label>
                <span className="text-[11px] text-slate-500">
                  Peak: {Math.max(...workload.hourlyRps)} req/s · Avg:{" "}
                  {Math.round(
                    workload.hourlyRps.reduce((a, b) => a + b, 0) / 24
                  )}{" "}
                  req/s
                </span>
              </div>
              <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-12 gap-2">
                {workload.hourlyRps.map((val, idx) => (
                  <div key={idx} className="text-center">
                    <div className="text-[10px] text-slate-400 mb-0.5">
                      {String(idx).padStart(2, "0")}h
                    </div>
                    <input
                      type="number"
                      min={0}
                      value={val}
                      onChange={(e) => updateHourRps(idx, e.target.value)}
                      className="w-full px-1.5 py-1 rounded border border-slate-300 text-xs text-center font-mono"
                    />
                  </div>
                ))}
              </div>
            </div>

            {saveMessage && (
              <div
                className={`rounded-lg px-3.5 py-2.5 text-sm flex flex-wrap items-center justify-between gap-2 ${
                  saveMessage.type === "success"
                    ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                    : "bg-red-50 border border-red-200 text-red-700"
                }`}
              >
                <span className="flex items-center gap-2">
                  {saveMessage.type === "success" ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <AlertCircle className="w-4 h-4" />
                  )}
                  {saveMessage.text}
                </span>
                {saveMessage.shareUrl && (
                  <Link
                    href={saveMessage.shareUrl}
                    className="font-semibold underline inline-flex items-center gap-1"
                  >
                    Open {saveMessage.shareUrl}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer"
              >
                <Play className="w-4 h-4" />
                Run Cost &amp; Elasticity Advisor
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveScenario}
                className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {saving ? "Saving..." : "Save Scenario"}
              </button>
            </div>
          </form>

          {/* Saved Scenarios Panel */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Database className="w-4 h-4 text-blue-600" />
                  Saved Scenarios
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold uppercase">
                  {storageMode === "postgres" ? "Cloud DB" : "Local Preview"}
                </span>
              </div>
              <p className="text-xs text-slate-500 mb-4">
                Each saved scenario gets a permanent shareable URL and can be compared side-by-side.
              </p>

              {savedScenarios.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
                  No scenarios saved yet. Click &ldquo;Save Scenario&rdquo; to create your first shareable URL.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                  {savedScenarios.map((s) => (
                    <Link
                      key={s.id}
                      href={`/scenario/${s.id}`}
                      className="block rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 p-3 transition"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-slate-900 truncate">
                          {s.name}
                        </span>
                        <span className="text-[11px] font-mono text-blue-600 shrink-0">
                          #{s.id}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1 flex items-center justify-between">
                        <span>
                          {s.result.recommendation.serviceModel} /{" "}
                          {s.result.recommendation.deploymentModel}
                        </span>
                        <span>{s.result.input.users} users</span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/compare"
              className="mt-4 w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold text-center transition"
            >
              Compare Any Two Scenarios →
            </Link>
          </div>
        </section>

        {/* Live Report */}
        <ScenarioReportView result={result} />
      </main>
    </div>
  );
}
