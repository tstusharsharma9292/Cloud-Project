import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { runAdvisor, validateWorkloadInput } from "@/lib/advisor";
import { isDatabaseConfigured, listScenarios, saveScenario } from "@/lib/db";

export async function GET() {
  try {
    const scenarios = await listScenarios();
    return NextResponse.json({
      scenarios,
      storageMode: isDatabaseConfigured() ? "postgres" : "memory-fallback",
    });
  } catch (err) {
    console.error("Error listing scenarios:", err);
    return NextResponse.json(
      { error: "Failed to load saved scenarios." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    const body = await req.json();
    const validation = validateWorkloadInput(body);

    if (!validation.valid || !validation.data) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.errors },
        { status: 400 }
      );
    }

    const result = runAdvisor(validation.data);
    const scenarioName =
      typeof body.name === "string" && body.name.trim()
        ? body.name.trim()
        : validation.data.name || "Untitled Scenario";

    const saved = await saveScenario(
      scenarioName,
      user?.email || "api-client",
      validation.data,
      result
    );

    return NextResponse.json(
      {
        scenario: saved,
        shareUrl: `/scenario/${saved.id}`,
        storageMode: isDatabaseConfigured() ? "postgres" : "memory-fallback",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error saving scenario:", err);
    return NextResponse.json(
      { error: "Failed to save scenario." },
      { status: 500 }
    );
  }
}
