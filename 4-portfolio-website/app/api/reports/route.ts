import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const REPORTS_DIR = path.join(process.cwd(), "..", "agent", "reports");

export interface ReportMeta {
  filename: string;
  mtime: number; // unix ms
  size: number;
}

export async function GET() {
  try {
    if (!fs.existsSync(REPORTS_DIR)) {
      return NextResponse.json({ reports: [], latest: null });
    }

    const files = fs
      .readdirSync(REPORTS_DIR)
      .filter((f) => f.endsWith(".md"))
      .map((filename) => {
        const stat = fs.statSync(path.join(REPORTS_DIR, filename));
        return { filename, mtime: stat.mtimeMs, size: stat.size };
      })
      .sort((a, b) => b.mtime - a.mtime); // newest first

    if (files.length === 0) {
      return NextResponse.json({ reports: [], latest: null });
    }

    const latestFile = files[0];
    const content = fs.readFileSync(
      path.join(REPORTS_DIR, latestFile.filename),
      "utf-8"
    );

    return NextResponse.json({
      reports: files,
      latest: { filename: latestFile.filename, content },
    });
  } catch (err) {
    return NextResponse.json(
      { error: String(err), reports: [], latest: null },
      { status: 500 }
    );
  }
}
