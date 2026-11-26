import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Endpoint } from "@/models/endpoint";
import { validateEndpointInput } from "@/lib/validation";
import { verifyAuthFromRequest } from "@/lib/auth";
import mongoose from "mongoose";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    if (!(await verifyAuthFromRequest(request))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid endpoint ID." }, { status: 400 });
    }

    await connectToDatabase();
    const endpoint = await Endpoint.findById(id).lean();

    if (!endpoint) {
      return NextResponse.json({ error: "Endpoint not found." }, { status: 404 });
    }

    return NextResponse.json({ endpoint });
  } catch (error) {
    console.error("Failed to retrieve endpoint:", error);
    return NextResponse.json({ error: "Failed to retrieve endpoint." }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  try {
    if (!(await verifyAuthFromRequest(request))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid endpoint ID." }, { status: 400 });
    }

    const rawData = await request.json().catch(() => ({}));
    const validation = validateEndpointInput(rawData);

    if (!validation.valid || !validation.normalizedData) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    await connectToDatabase();

    const existing = await Endpoint.findById(id);
    if (!existing) {
      return NextResponse.json({ error: "Endpoint not found." }, { status: 404 });
    }

    const conflict = await Endpoint.findOne({
      _id: { $ne: id },
      path: validation.normalizedData.path,
    });

    if (conflict) {
      return NextResponse.json(
        { error: `An endpoint with path '${validation.normalizedData.path}' already exists.` },
        { status: 409 }
      );
    }

    existing.path = validation.normalizedData.path;
    existing.type = validation.normalizedData.type;
    existing.destination = validation.normalizedData.destination ?? "";
    existing.body = validation.normalizedData.body ?? "";
    if (validation.normalizedData.enabled !== undefined) {
      existing.enabled = validation.normalizedData.enabled;
    }

    await existing.save();

    return NextResponse.json({ endpoint: existing });
  } catch (error) {
    console.error("Failed to update endpoint:", error);
    return NextResponse.json({ error: "Failed to update endpoint." }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    if (!(await verifyAuthFromRequest(request))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid endpoint ID." }, { status: 400 });
    }

    const body = await request.json().catch(() => ({}));
    if (typeof body.enabled !== "boolean") {
      return NextResponse.json(
        { error: "'enabled' boolean field is required." },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const endpoint = await Endpoint.findByIdAndUpdate(
      id,
      { enabled: body.enabled },
      { new: true }
    );

    if (!endpoint) {
      return NextResponse.json({ error: "Endpoint not found." }, { status: 404 });
    }

    return NextResponse.json({ endpoint });
  } catch (error) {
    console.error("Failed to patch endpoint:", error);
    return NextResponse.json({ error: "Failed to update endpoint state." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    if (!(await verifyAuthFromRequest(request))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid endpoint ID." }, { status: 400 });
    }

    await connectToDatabase();
    const deleted = await Endpoint.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json({ error: "Endpoint not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Endpoint deleted." });
  } catch (error) {
    console.error("Failed to delete endpoint:", error);
    return NextResponse.json({ error: "Failed to delete endpoint." }, { status: 500 });
  }
}
