"use client";

import React from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ComposedChart,
  Line,
  Area,
  LineChart,
  ReferenceLine,
} from "recharts";
import {
  Award,
  AlertTriangle,
  TrendingDown,
  Layers,
  Printer,
  ExternalLink,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { AdvisorResult } from "@/lib/advisor";

interface ScenarioReportViewProps {
  result: AdvisorResult;
  scenarioId?: string;
}

const formatInr = (val: number) =>
  `₹${val.toLocaleString("en-IN")}`;

export default function ScenarioReportView({
  result,
  scenarioId,
}: ScenarioReportViewProps) {
  const { recommendation, costs, elasticity, mixedPlan, breakEven } = result;
  const cheapestTotal = Math.min(...costs.map((c) => c.totalInr));

  return (
    <div className="space-y-6">
      {/* Recommendation Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
              <Award className="w-3.5 h-3.5" />
              CloudWise Recommendation
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="text-2xl font-bold text-slate-900">
                {recommendation.serviceModel}
              </span>
              <span className="text-slate-300 text-2xl">/</span>
              <span className="text-2xl font-bold text-indigo-700">
                {recommendation.deploymentModel} Cloud
              </span>
            </div>
            <ul className="space-y-1.5 pt-2">
              {recommendation.reasons.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <Link
              href="/how-we-decide"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              How we decide
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Export PDF
            </button>
          </div>
        </div>
        {scenarioId && (
          <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-center gap-2">
            <span>Shareable Scenario ID:</span>
            <code className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-mono">
              /scenario/{scenarioId}
            </code>
          </div>
        )}
      </div>

      {/* Monthly Cost Comparison (30-day month) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              30-Day Monthly Cost Comparison
            </h3>
            <p className="text-xs text-slate-500">
              Compute, storage (₹2/GB-mo), and data transfer out (₹5/GB) shown separately
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 items-center">
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs font-semibold text-slate-500 uppercase">
                  <th className="py-2.5 pr-3">Option</th>
                  <th className="py-2.5 px-2 text-right">Compute</th>
                  <th className="py-2.5 px-2 text-right">Storage</th>
                  <th className="py-2.5 px-2 text-right">Transfer</th>
                  <th className="py-2.5 pl-2 text-right">Total / mo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {costs.map((c) => {
                  const isCheapest = c.totalInr === cheapestTotal;
                  return (
                    <tr
                      key={c.id}
                      className={isCheapest ? "bg-emerald-50/70 font-medium" : ""}
                    >
                      <td className="py-2.5 pr-3">
                        <div className="text-slate-900 font-semibold flex items-center gap-1.5">
                          {c.label}
                          {isCheapest && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-600 text-white font-semibold">
                              Cheapest
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500">{c.notes}</div>
                      </td>
                      <td className="py-2.5 px-2 text-right text-slate-700">
                        {formatInr(c.computeInr)}
                      </td>
                      <td className="py-2.5 px-2 text-right text-slate-700">
                        {formatInr(c.storageInr)}
                      </td>
                      <td className="py-2.5 px-2 text-right text-slate-700">
                        {formatInr(c.transferInr)}
                      </td>
                      <td className="py-2.5 pl-2 text-right font-bold text-slate-900">
                        {formatInr(c.totalInr)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={costs} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11 }}
                  interval={0}
                  tickFormatter={(v: string) => v.split(" ")[0]}
                />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(value) => formatInr(Number(value))} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="computeInr" name="Compute" stackId="a" fill="#2563eb" />
                <Bar dataKey="storageInr" name="Storage" stackId="a" fill="#10b981" />
                <Bar dataKey="transferInr" name="Transfer" stackId="a" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Elasticity Simulator */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-slate-900">
            24-Hour Elasticity Simulator
          </h3>
          <p className="text-xs text-slate-500">
            Instances needed each hour (70% target utilisation, min 1) vs fixed peak provisioning, with 1-hour scale-up delay SLA breaches
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 mb-6">
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
              <Layers className="w-4 h-4" />
              Over-Provisioning Waste
            </div>
            <div className="text-2xl font-bold text-amber-900 mt-1">
              {elasticity.overProvisioningWastePct}%
            </div>
            <div className="text-xs text-amber-700 mt-0.5">
              Peak fixed: {elasticity.peakInstances} instances × 24h ={" "}
              {elasticity.totalFixedInstanceHours24h} inst-hrs
            </div>
          </div>

          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
              <TrendingDown className="w-4 h-4" />
              Money Saved by Scaling
            </div>
            <div className="text-2xl font-bold text-emerald-900 mt-1">
              {formatInr(elasticity.monthlyMoneySavedInr)}/mo
            </div>
            <div className="text-xs text-emerald-700 mt-0.5">
              Elastic compute {formatInr(elasticity.monthlyElasticComputeInr)} vs fixed{" "}
              {formatInr(elasticity.monthlyFixedComputeInr)}
            </div>
          </div>

          <div
            className={`rounded-xl border p-4 ${
              elasticity.slaBreachCount > 0
                ? "bg-red-50 border-red-200"
                : "bg-slate-50 border-slate-200"
            }`}
          >
            <div
              className={`flex items-center gap-1.5 text-xs font-semibold ${
                elasticity.slaBreachCount > 0 ? "text-red-800" : "text-slate-700"
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              SLA Breach Hours (1-hr Delay)
            </div>
            <div
              className={`text-2xl font-bold mt-1 ${
                elasticity.slaBreachCount > 0 ? "text-red-900" : "text-slate-900"
              }`}
            >
              {elasticity.slaBreachCount} hr(s)
            </div>
            <div
              className={`text-xs mt-0.5 ${
                elasticity.slaBreachCount > 0 ? "text-red-700" : "text-slate-500"
              }`}
            >
              {elasticity.slaBreachCount > 0
                ? `Hours: ${elasticity.slaBreachHours
                    .map((h) => `${String(h).padStart(2, "0")}:00`)
                    .join(", ")}`
                : "No scale-up SLA breaches detected"}
            </div>
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={elasticity.hourly}
              margin={{ top: 10, right: 16, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="hourLabel" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area
                type="stepAfter"
                dataKey="fixedPeakInstances"
                name="Fixed Peak Provisioning"
                fill="#fee2e2"
                stroke="#ef4444"
                strokeDasharray="4 4"
              />
              <Line
                type="stepAfter"
                dataKey="neededInstances"
                name="Instances Needed"
                stroke="#2563eb"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />
              <Line
                type="stepAfter"
                dataKey="activeInstances"
                name="Active (1-hr Scale-up Delay)"
                stroke="#10b981"
                strokeWidth={2}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bonus Features: Mixed Plan + Break-Even Chart */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Mixed Plan Bonus */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              Bonus · Auto-Optimized Mixed Plan
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              Reserved Base + On-Demand Peak
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Automatically finds the cheapest number of Reserved instances for base load plus On-Demand for spikes.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500">Optimal Reserved Base</div>
                <div className="text-xl font-bold text-slate-900 mt-0.5">
                  {mixedPlan.optimalReservedInstances} / {mixedPlan.peakInstances} inst
                </div>
              </div>
              <div className="p-3 rounded-xl bg-purple-50 border border-purple-200">
                <div className="text-xs text-purple-700">Mixed Monthly Total</div>
                <div className="text-xl font-bold text-purple-900 mt-0.5">
                  {formatInr(mixedPlan.totalInr)}
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Reserved base compute (40% off × 720h)</span>
                <span className="font-medium text-slate-900">
                  {formatInr(mixedPlan.reservedComputeInr)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>On-demand burst compute</span>
                <span className="font-medium text-slate-900">
                  {formatInr(mixedPlan.onDemandBurstComputeInr)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Storage + Transfer</span>
                <span className="font-medium text-slate-900">
                  {formatInr(mixedPlan.storageInr + mixedPlan.transferInr)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-3 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-semibold">
              Saves {formatInr(Math.max(0, mixedPlan.savingsVsOnDemandInr))}/mo vs On-Demand
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 font-semibold">
              Saves {formatInr(Math.max(0, mixedPlan.savingsVsReservedInr))}/mo vs All-Reserved
            </span>
          </div>
        </div>

        {/* Break-Even Chart Bonus */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Bonus · 48-Month Break-Even Analysis
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            On-Premise vs Best Cloud ({breakEven.bestCloudLabel})
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            {breakEven.breakEvenMonth
              ? `On-premise (${breakEven.onPremiseServersRequired} server(s)) breaks even at Month ${breakEven.breakEvenMonth}.`
              : "On-premise does not break even within 48 months compared to the best cloud option."}
          </p>

          <div className="h-64 w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={breakEven.series}
                margin={{ top: 10, right: 10, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip formatter={(v) => formatInr(Number(v))} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                {breakEven.breakEvenMonth && (
                  <ReferenceLine
                    x={breakEven.breakEvenMonth}
                    stroke="#6366f1"
                    strokeDasharray="3 3"
                    label={{
                      value: `M${breakEven.breakEvenMonth}`,
                      position: "top",
                      fontSize: 11,
                    }}
                  />
                )}
                <Line
                  type="monotone"
                  dataKey="onPremiseCumulativeInr"
                  name="On-Premise Cumulative"
                  stroke="#f97316"
                  strokeWidth={2.5}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="bestCloudCumulativeInr"
                  name="Best Cloud Cumulative"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
