# PortoAsiste MCP Server

Servidor [Model Context Protocol](https://modelcontextprotocol.io/) de solo lectura para consultar trámites, requisitos y costos de PortoAsiste IA.

**🇪🇸 [Español](#-español) · 🇺🇸 [English](#-english)**

---

## 🇪🇸 Español

### Descripción

`mcp-server/` expone el catálogo de trámites municipales de Portoviejo a cualquier cliente compatible con MCP (Claude Desktop, VS Code, Cursor, etc.). Está construido con **Node.js + TypeScript** y `@modelcontextprotocol/sdk`, y se comunica por **stdio**.

Las herramientas son de solo lectura: no crean solicitudes, no pagan tasas y no modifican datos.

### Herramientas

| Herramienta | Entrada | Devuelve |
|---|---|---|
| `list_procedures` | — | Catálogo resumido: slug, nombre, categoría, costo y tiempo estimado |
| `get_procedure` | `procedure` (slug o nombre) | Ficha completa del trámite |
| `get_requirements` | `procedure` (slug o nombre) | Requisitos, documentos y pasos |
| `get_costs` | `procedure` (slug o nombre) | Costo y tiempo estimados con nota de alcance |
| `search_procedures` | `query` (texto libre) | Trámites que coinciden en nombre, descripción, categoría, requisitos o documentos |

Ejemplos de identificadores aceptados: `patente-municipal`, `Patente Municipal`, `permiso-funcionamiento`, `certificados`.

### Origen de los datos

1. **Backend HTTP (opcional):** si defines `PORTOASISTE_API_URL`, el servidor intenta `GET {PORTOASISTE_API_URL}/api/tramites` con un timeout corto y caché de 60 segundos.
2. **Catálogo local (respaldo):** si la variable no está definida, el backend no responde o devuelve datos inválidos, se usa `src/catalog.ts`, un catálogo tipado que replica `src/data/procedures.ts` del frontend.

> El backend actual de PortoAsiste expone `POST /api/chat` y `GET /api/tramites/generar`. El adaptador HTTP queda preparado para un futuro endpoint de catálogo; hoy el catálogo local es la fuente estable.

### Requisitos

- Node.js 20 o superior
- npm

### Instalación y compilación

```bash
cd mcp-server
npm install
npm run build
```

El resultado queda en `mcp-server/dist/index.js`.

### Variables de entorno

| Variable | Obligatoria | Descripción |
|---|---|---|
| `PORTOASISTE_API_URL` | No | URL base del backend, por ejemplo `http://localhost:8000` |
| `PORTOASISTE_MCP_TIMEOUT_MS` | No | Timeout de la consulta HTTP en milisegundos (por defecto `3000`) |

No se requieren claves secretas. El servidor MCP nunca debe recibir `OPENAI_API_KEY` ni credenciales de base de datos.

### Configuración del cliente MCP

#### Claude Desktop

Edita `claude_desktop_config.json` (macOS: `~/Library/Application Support/Claude/`; Windows: `%APPDATA%\Claude\`):

```json
{
  "mcpServers": {
    "portoasiste": {
      "command": "node",
      "args": [
        "/ruta/absoluta/Buildathon2-Frontend/mcp-server/dist/index.js"
      ],
      "env": {
        "PORTOASISTE_API_URL": "http://localhost:8000"
      }
    }
  }
}
```

#### VS Code

Crea `.vscode/mcp.json` en tu espacio de trabajo:

```json
{
  "servers": {
    "portoasiste": {
      "type": "stdio",
      "command": "node",
      "args": [
        "/ruta/absoluta/Buildathon2-Frontend/mcp-server/dist/index.js"
      ],
      "env": {
        "PORTOASISTE_API_URL": "http://localhost:8000"
      }
    }
  }
}
```

#### Cursor

En **Settings → MCP → Add new MCP server**, usa:

```json
{
  "mcpServers": {
    "portoasiste": {
      "command": "node",
      "args": [
        "/ruta/absoluta/Buildathon2-Frontend/mcp-server/dist/index.js"
      ],
      "env": {
        "PORTOASISTE_API_URL": "http://localhost:8000"
      }
    }
  }
}
```

Sustituye `/ruta/absoluta/...` por la ruta real del repositorio. Si no necesitas el backend, omite `env` y el servidor usará el catálogo local.

### Verificación rápida

```bash
cd mcp-server
npm run build
node dist/index.js
```

El proceso queda esperando mensajes JSON-RPC por stdin. Los mensajes de diagnóstico se escriben por stderr para no romper el protocolo. Para probarlo desde un cliente MCP, pregunta, por ejemplo: *"¿Qué requisitos tiene la patente municipal?"*.

### Solución de problemas

- **El cliente no encuentra el servidor:** verifica la ruta absoluta de `dist/index.js` y que `npm run build` haya terminado sin errores.
- **No aparecen herramientas:** reinicia el cliente MCP después de compilar.
- **El backend no responde:** el servidor cae automáticamente al catálogo local; revisa stderr para ver el motivo.
- **`Error [ERR_MODULE_NOT_FOUND]`:** ejecuta `npm install` dentro de `mcp-server/`.

### Scripts

| Comando | Descripción |
|---|---|
| `npm run build` | Compila TypeScript a `dist/` |
| `npm start` | Ejecuta el servidor compilado por stdio |
| `npm run dev` | Recompila en modo watch |

---

## 🇺🇸 English

### Overview

`mcp-server/` exposes the Portoviejo municipal procedures catalog to any MCP-compatible client (Claude Desktop, VS Code, Cursor, etc.). It is built with **Node.js + TypeScript** and `@modelcontextprotocol/sdk`, and communicates over **stdio**.

All tools are read-only: they do not create applications, pay fees or modify data.

### Tools

| Tool | Input | Returns |
|---|---|---|
| `list_procedures` | — | Summary catalog: slug, name, category, cost and estimated time |
| `get_procedure` | `procedure` (slug or name) | Full procedure record |
| `get_requirements` | `procedure` (slug or name) | Requirements, documents and steps |
| `get_costs` | `procedure` (slug or name) | Estimated cost and time with a scope note |
| `search_procedures` | `query` (free text) | Procedures matching name, description, category, requirements or documents |

Accepted identifiers include `patente-municipal`, `Patente Municipal`, `permiso-funcionamiento` and `certificados`.

### Data source

1. **HTTP backend (optional):** if `PORTOASISTE_API_URL` is set, the server tries `GET {PORTOASISTE_API_URL}/api/tramites` with a short timeout and a 60-second cache.
2. **Local catalog (fallback):** if the variable is not set, the backend fails or returns invalid data, `src/catalog.ts` is used. It is a typed catalog that mirrors the frontend's `src/data/procedures.ts`.

> The current PortoAsiste backend exposes `POST /api/chat` and `GET /api/tramites/generar`. The HTTP adapter is ready for a future catalog endpoint; today the local catalog is the stable source.

### Requirements

- Node.js 20 or newer
- npm

### Install and build

```bash
cd mcp-server
npm install
npm run build
```

The output is written to `mcp-server/dist/index.js`.

### Environment variables

| Variable | Required | Description |
|---|---|---|
| `PORTOASISTE_API_URL` | No | Backend base URL, for example `http://localhost:8000` |
| `PORTOASISTE_MCP_TIMEOUT_MS` | No | HTTP timeout in milliseconds (default `3000`) |

No secrets are required. The MCP server must never receive `OPENAI_API_KEY` or database credentials.

### MCP client configuration

#### Claude Desktop

Edit `claude_desktop_config.json` (macOS: `~/Library/Application Support/Claude/`; Windows: `%APPDATA%\Claude\`):

```json
{
  "mcpServers": {
    "portoasiste": {
      "command": "node",
      "args": [
        "/absolute/path/Buildathon2-Frontend/mcp-server/dist/index.js"
      ],
      "env": {
        "PORTOASISTE_API_URL": "http://localhost:8000"
      }
    }
  }
}
```

#### VS Code

Create `.vscode/mcp.json` in your workspace:

```json
{
  "servers": {
    "portoasiste": {
      "type": "stdio",
      "command": "node",
      "args": [
        "/absolute/path/Buildathon2-Frontend/mcp-server/dist/index.js"
      ],
      "env": {
        "PORTOASISTE_API_URL": "http://localhost:8000"
      }
    }
  }
}
```

#### Cursor

In **Settings → MCP → Add new MCP server**, use:

```json
{
  "mcpServers": {
    "portoasiste": {
      "command": "node",
      "args": [
        "/absolute/path/Buildathon2-Frontend/mcp-server/dist/index.js"
      ],
      "env": {
        "PORTOASISTE_API_URL": "http://localhost:8000"
      }
    }
  }
}
```

Replace `/absolute/path/...` with the real repository path. If you do not need the backend, omit `env` and the server will use the local catalog.

### Quick check

```bash
cd mcp-server
npm run build
node dist/index.js
```

The process waits for JSON-RPC messages on stdin. Diagnostic messages go to stderr so the protocol is not corrupted. From an MCP client, ask for example: *"What are the requirements for the municipal patent?"*.

### Troubleshooting

- **The client cannot find the server:** check the absolute path to `dist/index.js` and make sure `npm run build` finished successfully.
- **No tools appear:** restart the MCP client after building.
- **The backend does not respond:** the server falls back to the local catalog automatically; check stderr for the reason.
- **`Error [ERR_MODULE_NOT_FOUND]`:** run `npm install` inside `mcp-server/`.

### Scripts

| Command | Description |
|---|---|
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled server over stdio |
| `npm run dev` | Recompile in watch mode |

---

## 📄 License / Licencia

This package follows the repository's license policy. The repository does not include an explicit license; add one before redistributing or reusing the code. / Este paquete sigue la política de licencia del repositorio. El repositorio no incluye una licencia explícita; añádela antes de redistribuir o reutilizar el código.
