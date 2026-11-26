import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Endpoint } from "@/models/endpoint";
import { validateEndpointInput } from "@/lib/validation";
import { verifyAuthFromRequest } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    if (!(await verifyAuthFromRequest(request))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectToDatabase();
    const endpoints = await Endpoint.find().sort({ createdAt: -1 }).lean();

    const total = endpoints.length;
    const enabledCount = endpoints.filter((e) => e.enabled).length;
    const disabledCount = total - enabledCount;

    return NextResponse.json({
      endpoints,
      stats: {
        total,
        enabledCount,
        disabledCount,
      },
    });
  } catch (error) {
    console.error("Failed to fetch endpoints:", error);
    return NextResponse.json(
      { error: "Failed to fetch endpoints from database." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    if (!(await verifyAuthFromRequest(request))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rawData = await request.json().catch(() => ({}));
    const validation = validateEndpointInput(rawData);

    if (!validation.valid || !validation.normalizedData) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    await connectToDatabase();

    const existing = await Endpoint.findOne({ path: validation.normalizedData.path });
    if (existing) {
      return NextResponse.json(
        { error: `An endpoint with path '${validation.normalizedData.path}' already exists.` },
        { status: 409 }
      );
    }

    const newEndpoint = await Endpoint.create(validation.normalizedData);

    return NextResponse.json({ endpoint: newEndpoint }, { status: 201 });
  } catch (error) {
    console.error("Failed to create endpoint:", error);
    return NextResponse.json(
      { error: "Failed to create endpoint." },
      { status: 500 }
    );
  }
}
