import { EndpointType } from "@/models/endpoint";

const RESERVED_PREFIXES = ["/admin", "/api", "/_next", "/favicon.ico", "/next.svg", "/vercel.svg"];

export function normalizePath(inputPath: string): string {
  let cleaned = inputPath.trim();
  if (!cleaned.startsWith("/")) {
    cleaned = "/" + cleaned;
  }
  // Replace consecutive slashes with a single slash
  cleaned = cleaned.replace(/\/+/g, "/");

  // Remove trailing slash if longer than 1 character
  if (cleaned.length > 1 && cleaned.endsWith("/")) {
    cleaned = cleaned.slice(0, -1);
  }

  return cleaned;
}

export function isReservedPath(normalizedPath: string): boolean {
  return RESERVED_PREFIXES.some((reserved) => {
    return normalizedPath === reserved || normalizedPath.startsWith(reserved + "/");
  });
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  normalizedData?: {
    path: string;
    type: EndpointType;
    destination?: string;
    body?: string;
    enabled?: boolean;
  };
}

export function validateEndpointInput(input: {
  path?: unknown;
  type?: unknown;
  destination?: unknown;
  body?: unknown;
  enabled?: unknown;
}): ValidationResult {
  if (typeof input.path !== "string" || !input.path.trim()) {
    return { valid: false, error: "Path is required." };
  }

  const normalizedPath = normalizePath(input.path);

  if (isReservedPath(normalizedPath)) {
    return {
      valid: false,
      error: `Path '${normalizedPath}' is reserved for application system routes.`,
    };
  }

  if (typeof input.type !== "string" || !["redirect", "text", "json"].includes(input.type)) {
    return { valid: false, error: "Type must be one of: redirect, text, or json." };
  }

  const type = input.type as EndpointType;
  const destination = typeof input.destination === "string" ? input.destination.trim() : "";
  let body = typeof input.body === "string" ? input.body : "";

  if (type === "redirect") {
    if (!destination) {
      return { valid: false, error: "Destination URL is required for redirect endpoints." };
    }
    try {
      const parsed = new URL(destination);
      if (!["http:", "https:"].includes(parsed.protocol)) {
        return { valid: false, error: "Destination URL must start with http:// or https://" };
      }
    } catch {
      return { valid: false, error: "Invalid destination URL format." };
    }
  } else if (type === "json") {
    if (typeof body !== "string" || !body.trim()) {
      return { valid: false, error: "JSON body is required for JSON endpoints." };
    }
    try {
      JSON.parse(body);
    } catch {
      return { valid: false, error: "Body contains invalid JSON syntax." };
    }
  } else if (type === "text") {
    if (typeof body !== "string") {
      body = "";
    }
  }

  return {
    valid: true,
    normalizedData: {
      path: normalizedPath,
      type,
      destination: type === "redirect" ? destination : undefined,
      body: type !== "redirect" ? body : undefined,
      enabled: input.enabled !== undefined ? Boolean(input.enabled) : true,
    },
  };
}
