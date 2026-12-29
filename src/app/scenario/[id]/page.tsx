import React from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { getScenarioById } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import ScenarioReportView from "@/components/ScenarioReportView";

export const dynamic = "force-dynamic";

export default async function ScenarioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [scenario, user] = await Promise.all([
    getScenarioById(id),
    getSessionUser(),
  ]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar userEmail={user?.email} userRole={user?.role} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="no-print flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>

        {!scenario ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
            <h1 className="text-xl font-bold text-slate-900">
              Scenario &ldquo;{id}&rdquo; not found
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              This scenario may not exist or the database has not been seeded yet.
            </p>
            <Link
              href="/"
              className="mt-5 inline-block px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold"
            >
              Create a New Scenario
            </Link>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  {scenario.name}
                </h1>
                <div className="flex flex-wrap items-center gap-4 mt-1.5 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <User className="w-3.5 h-3.5" />
                    {scenario.createdBy}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(scenario.createdAt).toLocaleString()}
                  </span>
                  <span>
                    {scenario.input.users} users · {scenario.input.storageGb} GB storage ·{" "}
                    {scenario.input.dataOutGb} GB egress
                  </span>
                </div>
              </div>
              <Link
                href="/compare"
                className="no-print px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Compare with Another Scenario
              </Link>
            </div>

            <ScenarioReportView result={scenario.result} scenarioId={scenario.id} />
          </>
        )}
      </main>
    </div>
  );
}
