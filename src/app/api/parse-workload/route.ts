import { NextRequest, NextResponse } from "next/server";
import { WORKLOAD_TEMPLATES } from "@/config/cloudwise";
import { WorkloadInput } from "@/lib/advisor";

function heuristicParse(prompt: string): WorkloadInput {
  const lower = prompt.toLowerCase();

  // Pick closest base template
  let base = WORKLOAD_TEMPLATES[0];
  if (lower.includes("food") || lower.includes("delivery") || lower.includes("lunch") || lower.includes("dinner")) {
    base = WORKLOAD_TEMPLATES[1];
  } else if (lower.includes("ecommerce") || lower.includes("flash") || lower.includes("sale") || lower.includes("shop")) {
    base = WORKLOAD_TEMPLATES[2];
  } else if (lower.includes("iot") || lower.includes("sensor") || lower.includes("steady") || lower.includes("24x7")) {
    base = WORKLOAD_TEMPLATES[3];
  }

  const usersMatch = lower.match(/(\d[\d,]*)\s*(users|students|customers|people)/);
  const storageMatch = lower.match(/(\d[\d,]*)\s*gb\s*(storage|disk|database|db)?/);
  const transferMatch = lower.match(/(\d[\d,]*)\s*gb\s*(transfer|egress|bandwidth|out)/);
  const rpsMatch = lower.match(/(\d[\d,]*)\s*(req\/s|rps|requests)/);

  const users = usersMatch ? Math.max(1, parseInt(usersMatch[1].replace(/,/g, ""), 10)) : base.users;
  const storageGb = storageMatch ? parseInt(storageMatch[1].replace(/,/g, ""), 10) : base.storageGb;
  const dataOutGb = transferMatch ? parseInt(transferMatch[1].replace(/,/g, ""), 10) : base.dataOutGb;

  const osControlNeeded =
    lower.includes("os control") ||
    lower.includes("root") ||
    lower.includes("kernel") ||
    lower.includes("docker") ||
    lower.includes("linux") ||
    base.osControlNeeded;

  const dataMustStayOnCampus =
    lower.includes("campus") ||
    lower.includes("on-prem") ||
    lower.includes("on prem") ||
    lower.includes("private") ||
    lower.includes("local data") ||
    (base.dataMustStayOnCampus && !lower.includes("public"));

  let hourlyRps = [...base.hourlyRps];
  if (rpsMatch) {
    const targetPeak = Math.max(10, parseInt(rpsMatch[1].replace(/,/g, ""), 10));
    const currentPeak = Math.max(...hourlyRps);
    const scale = targetPeak / currentPeak;
    hourlyRps = hourlyRps.map((v) => Math.max(1, Math.round(v * scale)));
  }

  return {
    name: prompt.slice(0, 48).trim() || base.name,
    users,
    storageGb,
    dataOutGb,
    osControlNeeded,
    dataMustStayOnCampus,
    iaasSize: base.iaasSize,
    hourlyRps,
  };
}

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    if (typeof prompt !== "string" || !prompt.trim()) {
      return NextResponse.json(
        { error: "Please enter a plain-English workload description." },
        { status: 400 }
      );
    }

    const hfToken = process.env.HF_API_TOKEN;
    if (hfToken) {
      try {
        const res = await fetch(
          "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.3",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${hfToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              inputs: `Extract JSON with keys: name, users (int), storageGb (int), dataOutGb (int), osControlNeeded (bool), dataMustStayOnCampus (bool), iaasSize ("small"|"medium"|"large"), hourlyRps (24 ints). Description: "${prompt}". Return ONLY valid JSON.`,
              parameters: { max_new_tokens: 350, return_full_text: false },
            }),
          }
        );
        if (res.ok) {
          const data = await res.json();
          const text = Array.isArray(data) ? data[0]?.generated_text : data?.generated_text;
          const jsonMatch = typeof text === "string" ? text.match(/\{[\s\S]*\}/) : null;
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            if (Array.isArray(parsed.hourlyRps) && parsed.hourlyRps.length === 24) {
              return NextResponse.json({
                workload: parsed,
                source: "huggingface",
              });
            }
          }
        }
      } catch {
        // Fall through to deterministic parser
      }
    }

    const workload = heuristicParse(prompt);
    return NextResponse.json({
      workload,
      source: "smart-parser",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to parse workload description." },
      { status: 400 }
    );
  }
}
