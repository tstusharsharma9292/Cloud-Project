"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, GitCompare } from "lucide-react";
import Navbar from "@/components/Navbar";
import { AdvisorResult } from "@/lib/advisor";

interface SavedScenarioItem {
  id: string;
  name: string;
  createdAt: string;
  result: AdvisorResult;
}

const formatInr = (val: number) => `₹${val.toLocaleString("en-IN")}`;

export default function ComparePage() {
  const [scenarios, setScenarios] = useState<SavedScenarioItem[]>([]);
  const [leftId, setLeftId] = useState<string>("");
  const [rightId, setRightId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | undefined>();

  useEffect(() => {
    async function load() {
      try {
        const [meRes, scRes] = await Promise.all([
          fetch("/api/auth/me"),
          fetch("/api/scenarios"),
        ]);
        if (meRes.ok) {
          const me = await meRes.json();
          setUserEmail(me.user?.email);
        }
        if (scRes.ok) {
          const data = await scRes.json();
          const list: SavedScenarioItem[] = data.scenarios || [];
          setScenarios(list);
          if (list.length >= 1) setLeftId(list[0].id);
          if (list.length >= 2) setRightId(list[1].id);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const left = scenarios.find((s) => s.id === leftId);
  const right = scenarios.find((s) => s.id === rightId);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar userEmail={userEmail} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-1">
            <GitCompare className="w-5 h-5 text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900">
              Side-by-Side Scenario Comparison
            </h1>
          </div>
          <p className="text-sm text-slate-500">
            Select any two saved scenarios from the cloud database to compare recommendations, costs, and elasticity metrics.
          </p>

          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Loading saved scenarios...
            </div>
          ) : scenarios.length < 2 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-300 p-8 text-center">
              <p className="text-sm text-slate-600">
                You need at least <strong>2 saved scenarios</strong> to compare side-by-side. Currently found {scenarios.length}.
              </p>
              <Link
                href="/"
                className="mt-4 inline-block px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold"
              >
                Go to Dashboard &amp; Save Scenarios
              </Link>
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-2 gap-4 mt-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Scenario A
                  </label>
                  <select
                    value={leftId}
                    onChange={(e) => setLeftId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {scenarios.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} (#{s.id})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Scenario B
                  </label>
                  <select
                    value={rightId}
                    onChange={(e) => setRightId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    {scenarios.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} (#{s.id})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {left && right && (
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-left text-xs font-semibold text-slate-500 uppercase">
                        <th className="py-3 pr-4">Metric</th>
                        <th className="py-3 px-4">{left.name}</th>
                        <th className="py-3 pl-4">{right.name}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="py-3 pr-4 font-medium text-slate-600">
                          Recommended Model
                        </td>
                        <td className="py-3 px-4 font-bold text-blue-700">
                          {left.result.recommendation.serviceModel} /{" "}
                          {left.result.recommendation.deploymentModel}
                        </td>
                        <td className="py-3 pl-4 font-bold text-indigo-700">
                          {right.result.recommendation.serviceModel} /{" "}
                          {right.result.recommendation.deploymentModel}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-medium text-slate-600">
                          Users / Storage / Egress
                        </td>
                        <td className="py-3 px-4">
                          {left.result.input.users} users · {left.result.input.storageGb} GB ·{" "}
                          {left.result.input.dataOutGb} GB
                        </td>
                        <td className="py-3 pl-4">
                          {right.result.input.users} users · {right.result.input.storageGb} GB ·{" "}
                          {right.result.input.dataOutGb} GB
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-medium text-slate-600">
                          Over-Provisioning Waste
                        </td>
                        <td className="py-3 px-4">
                          {left.result.elasticity.overProvisioningWastePct}%
                        </td>
                        <td className="py-3 pl-4">
                          {right.result.elasticity.overProvisioningWastePct}%
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-medium text-slate-600">
                          Monthly Elastic Savings
                        </td>
                        <td className="py-3 px-4 text-emerald-700 font-semibold">
                          {formatInr(left.result.elasticity.monthlyMoneySavedInr)}
                        </td>
                        <td className="py-3 pl-4 text-emerald-700 font-semibold">
                          {formatInr(right.result.elasticity.monthlyMoneySavedInr)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-medium text-slate-600">
                          SLA Breach Hours (1-hr delay)
                        </td>
                        <td className="py-3 px-4">
                          {left.result.elasticity.slaBreachCount} hr(s)
                        </td>
                        <td className="py-3 pl-4">
                          {right.result.elasticity.slaBreachCount} hr(s)
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 pr-4 font-medium text-slate-600">
                          Mixed Plan Monthly Total
                        </td>
                        <td className="py-3 px-4 font-bold">
                          {formatInr(left.result.mixedPlan.totalInr)} (
                          {left.result.mixedPlan.optimalReservedInstances} reserved)
                        </td>
                        <td className="py-3 pl-4 font-bold">
                          {formatInr(right.result.mixedPlan.totalInr)} (
                          {right.result.mixedPlan.optimalReservedInstances} reserved)
                        </td>
                      </tr>
                      {left.result.costs.map((cost, idx) => {
                        const rCost = right.result.costs[idx];
                        return (
                          <tr key={cost.id}>
                            <td className="py-3 pr-4 font-medium text-slate-600">
                              {cost.label}
                            </td>
                            <td className="py-3 px-4 font-semibold">
                              {formatInr(cost.totalInr)}
                            </td>
                            <td className="py-3 pl-4 font-semibold">
                              {rCost ? formatInr(rCost.totalInr) : "—"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
