import { NextRequest, NextResponse } from "next/server";
import { runAdvisor, validateWorkloadInput } from "@/lib/advisor";
import { SYSTEM_PARAMETERS } from "@/config/cloudwise";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = validateWorkloadInput(body);

    if (!validation.valid || !validation.data) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: validation.errors,
        },
        { status: 400 }
      );
    }

    const result = runAdvisor(validation.data);
    return NextResponse.json({
      parameters: SYSTEM_PARAMETERS,
      ...result,
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400 }
    );
  }
}
