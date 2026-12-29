import { NextResponse } from "next/server";
import { execSync } from "child_process";

function getCommitSha(): string {
  const envCommit =
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.GIT_COMMIT_SHA ||
    process.env.RENDER_GIT_COMMIT;
  if (envCommit) {
    return envCommit.slice(0, 7);
  }
  try {
    return execSync("git rev-parse --short HEAD", { encoding: "utf8" }).trim();
  } catch {
    return "dev-local";
  }
}

export async function GET() {
  return NextResponse.json({
    roll_no: process.env.ROLL_NO || "2500320101250",
    problem: 2,
    commit: getCommitSha(),
  });
}
