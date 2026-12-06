import { NextResponse } from "next/server";
import dns from "node:dns";
import { MongoClient } from "mongodb";

export const runtime = "nodejs";

export async function GET() {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);

  const client = new MongoClient(process.env.MONGODB_URI!);

  try {
    await client.connect();

    return NextResponse.json({
      success: true,
      message: "Native MongoDB Driver Connected",
    });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : String(err),
      },
      { status: 500 },
    );
  } finally {
    await client.close();
  }
}
