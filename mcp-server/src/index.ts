#!/usr/bin/env node
/**
 * Servidor MCP de PortoAsiste IA.
 *
 * Expone herramientas de solo lectura para consultar trámites, requisitos y
 * costos estimados. Usa el catálogo local tipado como respaldo y, si se
 * configura `PORTOASISTE_API_URL`, intenta leer `GET /api/tramites`.
 *
 * Protocolo: stdio. No se debe escribir en stdout con `console.log`, porque
 * stdout transporta los mensajes JSON-RPC. Los diagnósticos van a stderr.
 */

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { loadProcedures } from "./backend.js";
import { findProcedure, type Procedure } from "./catalog.js";

const SERVER_NAME = "portoasiste-mcp";
const SERVER_VERSION = "1.0.0";

const server = new McpServer({
  name: SERVER_NAME,
  version: SERVER_VERSION,
});

function textResult(value: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(value, null, 2),
      },
    ],
  };
}

function procedureNotFound(identifier: string) {
  return {
    content: [
      {
        type: "text" as const,
        text: `No se encontró el trámite "${identifier}". Usa list_procedures para ver los slugs disponibles.`,
      },
    ],
    isError: true,
  };
}

function summarize(procedure: Procedure) {
  return {
    slug: procedure.slug,
    name: procedure.name,
    category: procedure.category,
    cost: procedure.cost,
    estimatedTime: procedure.estimatedTime,
  };
}

server.registerTool(
  "list_procedures",
  {
    title: "Listar trámites / List procedures",
    description:
      "Devuelve el catálogo de trámites municipales de Portoviejo con su slug, " +
      "categoría, costo estimado y tiempo estimado. / Returns the municipal " +
      "procedures catalog with slug, category, estimated cost and time.",
    inputSchema: {},
  },
  async () => {
    const { procedures, source } = await loadProcedures();
    return textResult({
      source,
      count: procedures.length,
      procedures: procedures.map(summarize),
    });
  },
);

server.registerTool(
  "get_procedure",
  {
    title: "Consultar trámite / Get procedure",
    description:
      "Devuelve la ficha completa de un trámite (descripción, requisitos, " +
      "documentos, pasos, costo y tiempo). Acepta slug o nombre. / Returns the " +
      "full procedure record. Accepts a slug or name.",
    inputSchema: {
      procedure: z
        .string()
        .min(1)
        .describe("Slug o nombre del trámite, por ejemplo 'patente-municipal'."),
    },
  },
  async ({ procedure: identifier }) => {
    const { procedures, source } = await loadProcedures();
    const procedure = findProcedure(procedures, identifier);
    if (!procedure) {
      return procedureNotFound(identifier);
    }

    return textResult({ source, procedure });
  },
);

server.registerTool(
  "get_requirements",
  {
    title: "Consultar requisitos / Get requirements",
    description:
      "Devuelve los requisitos, documentos y pasos de un trámite. Acepta slug " +
      "o nombre. / Returns the requirements, documents and steps for a procedure.",
    inputSchema: {
      procedure: z
        .string()
        .min(1)
        .describe("Slug o nombre del trámite, por ejemplo 'permiso-funcionamiento'."),
    },
  },
  async ({ procedure: identifier }) => {
    const { procedures, source } = await loadProcedures();
    const procedure = findProcedure(procedures, identifier);
    if (!procedure) {
      return procedureNotFound(identifier);
    }

    return textResult({
      source,
      slug: procedure.slug,
      name: procedure.name,
      requirements: procedure.requirements,
      documents: procedure.documents,
      steps: procedure.steps,
    });
  },
);

server.registerTool(
  "get_costs",
  {
    title: "Consultar costos / Get costs",
    description:
      "Devuelve el costo y tiempo estimados de un trámite. Los valores son " +
      "orientativos y pueden variar según el avalúo municipal. / Returns the " +
      "estimated cost and time for a procedure. Values are guidance only.",
    inputSchema: {
      procedure: z
        .string()
        .min(1)
        .describe("Slug o nombre del trámite, por ejemplo 'certificados'."),
    },
  },
  async ({ procedure: identifier }) => {
    const { procedures, source } = await loadProcedures();
    const procedure = findProcedure(procedures, identifier);
    if (!procedure) {
      return procedureNotFound(identifier);
    }

    return textResult({
      source,
      slug: procedure.slug,
      name: procedure.name,
      cost: procedure.cost,
      estimatedTime: procedure.estimatedTime,
      note:
        "Costo orientativo. El backend puede devolver un valor más preciso en " +
        "costo_estimado al usar POST /api/chat.",
    });
  },
);

server.registerTool(
  "search_procedures",
  {
    title: "Buscar trámites / Search procedures",
    description:
      "Busca trámites por texto libre en nombre, descripción, categoría, " +
      "requisitos y documentos. / Searches procedures by free text across " +
      "name, description, category, requirements and documents.",
    inputSchema: {
      query: z
        .string()
        .min(1)
        .describe("Texto a buscar, por ejemplo 'negocio', 'predial' o 'bomberos'."),
    },
  },
  async ({ query }) => {
    const { procedures, source } = await loadProcedures();
    const needle = query
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();

    const matches = procedures.filter((procedure) => {
      const searchable = [
        procedure.name,
        procedure.slug,
        procedure.category,
        procedure.description,
        ...procedure.requirements,
        ...procedure.documents,
      ]
        .join(" ")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();

      return searchable.includes(needle);
    });

    return textResult({
      source,
      query,
      count: matches.length,
      procedures: matches.map(summarize),
    });
  },
);

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(`${SERVER_NAME} v${SERVER_VERSION} escuchando por stdio.`);
}

main().catch((error: unknown) => {
  console.error("Error fatal en el servidor MCP de PortoAsiste:", error);
  process.exit(1);
});
