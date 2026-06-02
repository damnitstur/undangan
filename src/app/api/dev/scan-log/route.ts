import { NextRequest, NextResponse } from "next/server";

// POST /api/dev/scan-log
// Receives batched react-scan render data from the browser and prints to terminal.
export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  try {
    const body = await req.json() as { components: { name: string; count: number; time: string }[] };

    if (!body.components?.length) return NextResponse.json({ ok: true });

    const sorted = body.components.sort((a, b) => b.count - a.count);
    const lines = sorted.map((c) => `  ${c.count.toString().padStart(3)}x  ${c.name}`);

    console.log("\n\x1b[35m[react-scan]\x1b[0m Re-renders snapshot:");
    console.log(lines.join("\n"));
    console.log("");

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
