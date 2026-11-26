import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Endpoint } from "@/models/endpoint";
import { normalizePath, isReservedPath } from "@/lib/validation";

interface RouteParams {
  params: Promise<{ path: string[] }>;
}

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { path } = await params;
    if (!path || path.length === 0) {
      return new Response("Not Found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }

    const reconstructed = "/" + path.join("/");
    const normalized = normalizePath(reconstructed);

    if (isReservedPath(normalized)) {
      return new Response("Not Found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }

    await connectToDatabase();
    const endpoint = await Endpoint.findOne({ path: normalized, enabled: true }).lean();

    if (!endpoint) {
      return new Response("Not Found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }

    if (endpoint.type === "redirect") {
      if (!endpoint.destination) {
        return new Response("Not Found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
      }
      return NextResponse.redirect(endpoint.destination, {
        status: 302,
        headers: {
          "Cache-Control": "no-store",
        },
      });
    }

    if (endpoint.type === "text") {
      return new Response(endpoint.body || "", {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
        },
      });
    }

    if (endpoint.type === "json") {
      return new Response(endpoint.body || "{}", {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
        },
      });
    }

    return new Response("Not Found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  } catch (error) {
    console.error("Public endpoint error:", error);
    return new Response("Internal Server Error", {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
