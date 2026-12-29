import { NextRequest, NextResponse } from "next/server";
import { getScenarioById } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const scenario = await getScenarioById(id);
    if (!scenario) {
      return NextResponse.json(
        { error: "Scenario not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ scenario });
  } catch (err) {
    console.error("Error reading scenario:", err);
    return NextResponse.json(
      { error: "Failed to load scenario." },
      { status: 500 }
    );
  }
}
