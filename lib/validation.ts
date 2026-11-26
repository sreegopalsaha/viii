import { EndpointType } from "@/models/endpoint";

const RESERVED_PREFIXES = [
  "/admin",
  "/api",
  "/_next",
  "/favicon.ico",
  "/file.svg",
  "/globe.svg",
  "/next.svg",
  "/vercel.svg",
  "/window.svg",
];

export const TYPE_PATH_PREFIX: Record<EndpointType, string> = {
  redirect: "/",
  text: "/t/",
  json: "/z/",
};

export function normalizePath(inputPath: string): string {
  let cleaned = inputPath.trim();
  if (!cleaned.startsWith("/")) {
    cleaned = "/" + cleaned;
  }
  cleaned = cleaned.replace(/\/+/g, "/");

  if (cleaned.length > 1 && cleaned.endsWith("/")) {
    cleaned = cleaned.slice(0, -1);
  }

  return cleaned;
}

export function applyTypePrefix(normalizedPath: string, type: EndpointType): string {
  if (type === "text") {
    if (normalizedPath === "/t" || normalizedPath.startsWith("/t/")) {
      return normalizedPath;
    }
    return normalizedPath === "/" ? "/t" : `/t${normalizedPath}`;
  }

  if (type === "json") {
    if (normalizedPath === "/z" || normalizedPath.startsWith("/z/")) {
      return normalizedPath;
    }
    return normalizedPath === "/" ? "/z" : `/z${normalizedPath}`;
  }

  return normalizedPath;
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
  if (typeof input.type !== "string" || !["redirect", "text", "json"].includes(input.type)) {
    return { valid: false, error: "Type must be one of: redirect, text, or json." };
  }

  const type = input.type as EndpointType;

  if (typeof input.path !== "string" || !input.path.trim()) {
    return { valid: false, error: "Path is required." };
  }

  const rawNormalized = normalizePath(input.path);
  const normalizedPath = applyTypePrefix(rawNormalized, type);

  if (normalizedPath === "/" || normalizedPath === "/t" || normalizedPath === "/z") {
    return { valid: false, error: "Please enter a valid endpoint path slug." };
  }

  if (/[\s?#]/.test(normalizedPath) || normalizedPath.split("/").includes("..")) {
    return {
      valid: false,
      error: "Path cannot contain spaces, '?', '#', or '..' segments.",
    };
  }

  if (isReservedPath(normalizedPath)) {
    return {
      valid: false,
      error: `Path '${normalizedPath}' is reserved for application system routes.`,
    };
  }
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
