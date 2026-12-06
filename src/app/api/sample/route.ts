import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";

export const runtime = "nodejs";

export async function GET() {
  console.log(
    "Mongo URI starts with:",
    process.env.MONGODB_URI?.startsWith("mongodb://")
      ? "mongodb://"
      : process.env.MONGODB_URI?.startsWith("mongodb+srv://")
        ? "mongodb+srv://"
        : "Unknown",
  );

  try {
    await connectDB();

    return NextResponse.json({
      success: true,
      message: "MongoDB Connected Successfully 🚀",
    });
  } catch (error) {
    console.error("MongoDB Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown Error",
      },
      { status: 500 },
    );
  }
}
