/**
 * Adaptador HTTP opcional hacia el backend de PortoAsiste.
 *
 * El backend actual expone `POST /api/chat`; este adaptador está preparado
 * para un futuro `GET /api/tramites`. Si la variable `PORTOASISTE_API_URL`
 * no está definida, o la petición falla, se usa el catálogo local tipado.
 */

import { LOCAL_PROCEDURES, type Procedure } from "./catalog.js";

const DEFAULT_TIMEOUT_MS = 3_000;
const CACHE_TTL_MS = 60_000;

interface CatalogCache {
  procedures: Procedure[];
  expiresAt: number;
}

let cache: CatalogCache | null = null;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isProcedure(value: unknown): value is Procedure {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    typeof value.slug === "string" &&
    typeof value.name === "string" &&
    typeof value.category === "string" &&
    typeof value.description === "string" &&
    typeof value.estimatedTime === "string" &&
    typeof value.cost === "string" &&
    typeof value.icon === "string" &&
    isStringArray(value.requirements) &&
    isStringArray(value.documents) &&
    isStringArray(value.steps)
  );
}

function resolveTimeoutMs(): number {
  const configured = Number(process.env.PORTOASISTE_MCP_TIMEOUT_MS);
  return Number.isFinite(configured) && configured > 0 ? configured : DEFAULT_TIMEOUT_MS;
}

function normalizeBaseUrl(rawUrl: string): string {
  return rawUrl.trim().replace(/\/+$/, "");
}

async function fetchProceduresFromBackend(baseUrl: string): Promise<Procedure[]> {
  const response = await fetch(`${normalizeBaseUrl(baseUrl)}/api/tramites`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(resolveTimeoutMs()),
  });

  if (!response.ok) {
    throw new Error(`El backend respondió HTTP ${response.status}`);
  }

  const payload: unknown = await response.json();
  const candidate = Array.isArray(payload)
    ? payload
    : isRecord(payload) && Array.isArray(payload.procedures)
      ? payload.procedures
      : null;

  if (!candidate) {
    throw new Error("El backend no devolvió una lista de trámites válida");
  }

  const procedures = candidate.filter(isProcedure);
  if (procedures.length === 0) {
    throw new Error("El backend devolvió una lista de trámites vacía");
  }

  return procedures;
}

/**
 * Devuelve el catálogo de trámites y su origen. La consulta HTTP solo se
 * intenta cuando `PORTOASISTE_API_URL` está configurada; ante cualquier fallo
 * se usa el catálogo local sin interrumpir la conversación MCP.
 */
export async function loadProcedures(): Promise<{
  procedures: Procedure[];
  source: "backend" | "local";
}> {
  const baseUrl = process.env.PORTOASISTE_API_URL?.trim();
  if (!baseUrl) {
    return { procedures: LOCAL_PROCEDURES, source: "local" };
  }

  if (cache && cache.expiresAt > Date.now()) {
    return { procedures: cache.procedures, source: "backend" };
  }

  try {
    const procedures = await fetchProceduresFromBackend(baseUrl);
    cache = { procedures, expiresAt: Date.now() + CACHE_TTL_MS };
    return { procedures, source: "backend" };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    console.error(
      `[portoasiste-mcp] Backend no disponible (${reason}); se usa el catálogo local.`,
    );
    return { procedures: LOCAL_PROCEDURES, source: "local" };
  }
}
