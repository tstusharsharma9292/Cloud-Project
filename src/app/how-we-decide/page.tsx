import React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Cpu, ShieldCheck } from "lucide-react";
import Navbar from "@/components/Navbar";
import { getSessionUser } from "@/lib/auth";
import { ABES_RATE_CARD, SYSTEM_PARAMETERS } from "@/config/cloudwise";

const DEPLOYMENT_RULES = [
  {
    id: "D1-HYBRID-CAMPUS-BURST",
    condition: "Data must stay on campus = YES AND Peak/Avg traffic ratio ≥ 1.8×",
    decision: "Hybrid Cloud",
    rationale:
      "Keeps sensitive campus data on local infrastructure while bursting unpredictable traffic spikes to the public cloud.",
  },
  {
    id: "D2-PRIVATE-CAMPUS",
    condition: "Data must stay on campus = YES AND Peak/Avg traffic ratio < 1.8×",
    decision: "Private Cloud",
    rationale:
      "Steady, predictable workload with strict campus data-residency requirements fits a dedicated private environment.",
  },
  {
    id: "D3-PUBLIC-DEFAULT",
    condition: "Data must stay on campus = NO",
    decision: "Public Cloud",
    rationale:
      "Maximizes pay-as-you-go elasticity and eliminates upfront hardware CapEx.",
  },
];

const SERVICE_RULES = [
  {
    id: "S1-ONPREM-CAMPUS-CHEAPEST",
    condition:
      "Private deployment AND On-Premise monthly amortized cost ≤ cheapest Cloud compute",
    decision: "On-Premise",
    rationale:
      "When data must stay on campus and traffic is steady, amortized on-premise hardware is cheaper than cloud.",
  },
  {
    id: "S2-IAAS-OS-CONTROL",
    condition: "OS-level control needed = YES",
    decision: "IaaS",
    rationale:
      "PaaS and SaaS abstract away the OS; root/kernel/custom runtime control requires Virtual Machines (IaaS).",
  },
  {
    id: "S3-SAAS-LOW-USER-COST",
    condition:
      "OS-level control = NO AND Users ≤ 500 AND SaaS total < PaaS and On-Demand IaaS",
    decision: "SaaS",
    rationale:
      "Per-user SaaS subscription is cheaper at smaller user counts and eliminates all scaling & ops effort.",
  },
  {
    id: "S4-PAAS-MANAGED-ELASTIC",
    condition: "All other workloads without OS-level control requirements",
    decision: "PaaS",
    rationale:
      "Managed application instances scale smoothly at ₹6/hr (150 req/s) without OS maintenance.",
  },
];

export default async function HowWeDecidePage() {
  const user = await getSessionUser();

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar userEmail={user?.email} userRole={user?.role} />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900">
              How We Decide: Rules &amp; Parameters
            </h1>
          </div>
          <p className="text-sm text-slate-600">
            Every recommendation in CloudWise is deterministic and derived from{" "}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 text-xs font-mono">
              src/config/cloudwise.ts
            </code>{" "}
            and{" "}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 text-xs font-mono">
              src/lib/advisor.ts
            </code>
            .
          </p>
        </div>

        {/* System Parameters */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
            <Cpu className="w-4 h-4 text-blue-600" />
            System Parameters
          </h2>
          <div className="grid sm:grid-cols-3 gap-4 text-sm">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">Target Utilisation</div>
              <div className="text-xl font-bold text-slate-900 mt-1">
                {SYSTEM_PARAMETERS.targetUtilisation * 100}% per instance
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">Minimum Instances</div>
              <div className="text-xl font-bold text-slate-900 mt-1">
                {SYSTEM_PARAMETERS.minimumInstances} at every hour
              </div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">Scale-up Delay</div>
              <div className="text-xl font-bold text-slate-900 mt-1">
                {SYSTEM_PARAMETERS.scaleUpDelayHours} hour
              </div>
            </div>
          </div>
          <p className="mt-4 text-xs text-slate-600 font-mono bg-slate-50 p-3 rounded-lg border border-slate-200">
            Instances needed in an hour = max(1, ceil(req/s ÷ (instance_capacity × 0.70)))
          </p>
        </div>

        {/* Deployment Rules */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            Deployment Model Rules
          </h2>
          <div className="space-y-3">
            {DEPLOYMENT_RULES.map((rule) => (
              <div
                key={rule.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-indigo-700">
                    {rule.id}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold">
                    → {rule.decision}
                  </span>
                </div>
                <div className="text-sm font-semibold text-slate-900 mt-1.5">
                  If: {rule.condition}
                </div>
                <p className="text-xs text-slate-600 mt-1">{rule.rationale}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Service Model Rules */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">
            Service Model Rules
          </h2>
          <div className="space-y-3">
            {SERVICE_RULES.map((rule) => (
              <div
                key={rule.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-blue-700">
                    {rule.id}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-xs font-bold">
                    → {rule.decision}
                  </span>
                </div>
                <div className="text-sm font-semibold text-slate-900 mt-1.5">
                  If: {rule.condition}
                </div>
                <p className="text-xs text-slate-600 mt-1">{rule.rationale}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ABES Rate Card Reference */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">
            ABES Cloud Rate Card (Simulated)
          </h2>
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            {Object.values(ABES_RATE_CARD.iaas).map((vm) => (
              <div
                key={vm.id}
                className="p-3 rounded-lg border border-slate-200 flex justify-between"
              >
                <span>
                  <strong>{vm.name}</strong> ({vm.specs})
                </span>
                <span className="font-mono">
                  ₹{vm.hourlyRateInr}/hr · {vm.capacityRps} req/s
                </span>
              </div>
            ))}
            <div className="p-3 rounded-lg border border-slate-200 flex justify-between">
              <span>
                <strong>Reserved IaaS</strong>
              </span>
              <span className="font-mono">40% off × 720 hrs/mo</span>
            </div>
            <div className="p-3 rounded-lg border border-slate-200 flex justify-between">
              <span>
                <strong>PaaS Instance</strong>
              </span>
              <span className="font-mono">
                ₹{ABES_RATE_CARD.paas.hourlyRateInr}/hr ·{" "}
                {ABES_RATE_CARD.paas.capacityRps} req/s
              </span>
            </div>
            <div className="p-3 rounded-lg border border-slate-200 flex justify-between">
              <span>
                <strong>SaaS Subscription</strong>
              </span>
              <span className="font-mono">
                ₹{ABES_RATE_CARD.saas.monthlyPerUserInr}/user/mo
              </span>
            </div>
            <div className="p-3 rounded-lg border border-slate-200 flex justify-between">
              <span>
                <strong>Storage &amp; Transfer</strong>
              </span>
              <span className="font-mono">
                ₹{ABES_RATE_CARD.storagePerGbMonthInr}/GB-mo · ₹
                {ABES_RATE_CARD.dataTransferOutPerGbInr}/GB out
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
