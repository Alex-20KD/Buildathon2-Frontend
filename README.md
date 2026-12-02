# PortoAsiste IA — Frontend

Asistente ciudadano para consultar trámites del GAD Municipal de Portoviejo.
Citizen assistant for municipal procedures in Portoviejo, Ecuador.

**🇪🇸 [Español](#-español) · 🇺🇸 [English](#-english)**

- **Demo:** <https://buildathon2-frontend.vercel.app>
- **Backend:** <https://github.com/Alex-20KD/Buildathon2-Backend>
- **API:** <https://buildathon2-backend.onrender.com> · [Swagger UI](https://buildathon2-backend.onrender.com/docs)

---

## 🇪🇸 Español

### Descripción

PortoAsiste IA es el frontend de un asistente conversacional para orientar a la ciudadanía sobre tres trámites municipales de Portoviejo: **Permiso de Funcionamiento**, **Patente Municipal** y **Certificado de Uso de Suelo**.

La interfaz está construida con **React 19 + TypeScript + Vite + Tailwind CSS**. El chat se conecta a un backend **FastAPI** que usa **LangChain**, **FAISS** y embeddings de **OpenAI** para responder con recuperación aumentada (RAG), y guarda el historial en **PostgreSQL/Supabase** (con SQLite como alternativa local).

> **Estado de la demo:** el chat RAG está activo. Las demás vistas usan datos simulados locales para poder demostrar la experiencia de usuario sin depender de endpoints que aún no existen.

### Demo y estado

| Componente | URL / estado |
|---|---|
| Frontend | <https://buildathon2-frontend.vercel.app> |
| Backend | <https://buildathon2-backend.onrender.com> |
| Documentación de la API | <https://buildathon2-backend.onrender.com/docs> |
| Chat RAG | Activo (`POST /api/chat`) |
| Autenticación | No implementada en esta demo |
| Vistas de trámites, citas, notificaciones y perfil | Datos mock locales |

### Stack real

| Capa | Tecnologías |
|---|---|
| UI | **React 19**, **TypeScript 6**, **Vite 8**, **Tailwind CSS 4** |
| Navegación | **React Router 7** |
| Formularios y validación | **React Hook Form**, **Zod** |
| Datos y HTTP | **TanStack Query**, **Axios** |
| Animación e iconos | **Framer Motion**, **Lucide React** |
| Backend | **FastAPI**, **LangChain**, **FAISS**, **OpenAI embeddings**, **SQLAlchemy** |
| Persistencia | **PostgreSQL/Supabase** (SQLite para desarrollo local) |
| Calidad | **Vitest**, **ESLint**, **GitHub Actions** |

### Qué es real y qué es mock

| Vista / ruta | Fuente de datos | Estado |
|---|---|---|
| `/asistente` | `POST /api/chat` (FastAPI + RAG) | **Real** |
| `/` | Contenido estático y componentes de presentación | Estático |
| `/tramites`, `/tramites/:slug` | `src/data/procedures.ts` | Mock |
| `/citas` | `src/data/appointments.ts` | Mock |
| `/notificaciones` | `src/data/notifications.ts` | Mock |
| `/perfil` | `src/data/userProfile.ts` | Mock |
| `/dashboard`, `/dashboard/mis-tramites`, `/dashboard/formularios` | `src/data/userProcedures.ts` y estado local | Mock |
| Preguntas frecuentes del chat | `src/data/chatResponses.ts` | Mock (solo UI) |

### Arquitectura

```text
Navegador
   │
   │  React 19 + TypeScript + Vite
   ▼
Frontend (Vercel)
   │
   │  POST /api/chat  (VITE_API_BASE_URL)
   ▼
Backend FastAPI (Render)
   │
   ├── LangChain + FAISS + OpenAI embeddings  → respuesta RAG
   └── SQLAlchemy → PostgreSQL/Supabase       → historial de chat
```

- El frontend **nunca** recibe `OPENAI_API_KEY`; la clave vive solo en el backend.
- `src/services/api.ts` centraliza el cliente Axios y normaliza la URL base.
- `vercel.json` redirige las rutas de React a `index.html` para evitar 404 al refrescar.
- El backend restringe CORS a los orígenes configurados en `CORS_ORIGINS`.

### Inicio rápido

**Requisitos:** Node.js 22 LTS o superior, npm y el backend de PortoAsiste.

#### 1. Levantar el backend

```bash
git clone https://github.com/Alex-20KD/Buildathon2-Backend.git
cd Buildathon2-Backend

python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt

cp .env.example .env
# Edita .env y configura OPENAI_API_KEY.
# Opcional: DATABASE_URL para PostgreSQL/Supabase.

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

El backend queda en `http://localhost:8000` y su documentación en `http://localhost:8000/docs`.

#### 2. Levantar el frontend

```bash
git clone https://github.com/Alex-20KD/Buildathon2-Frontend.git
cd Buildathon2-Frontend

npm ci
cp .env.example .env.local
```

Edita `.env.local` con el puerto correcto del backend:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

```bash
npm run dev
```

Abre `http://localhost:5173`. El backend permite por defecto los orígenes `http://localhost:5173` y `http://127.0.0.1:5173`.

### Variables de entorno

#### Frontend (`frontend/.env.local`)

| Variable | Ejemplo | Obligatoria | Notas |
|---|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | Sí | Es pública; **nunca** pongas claves aquí |

#### Backend (`Buildathon2-Backend/.env`)

| Variable | Ejemplo | Obligatoria | Notas |
|---|---|---|---|
| `OPENAI_API_KEY` | `sk-...` | Sí para el chat | Solo en el backend |
| `OPENAI_CHAT_MODEL` | `gpt-4o-mini` | No | Modelo de generación |
| `OPENAI_EMBEDDING_MODEL` | `text-embedding-3-small` | No | Modelo de embeddings |
| `DATABASE_URL` | `postgresql://...` | No | Si falta, se usa SQLite local |
| `CORS_ORIGINS` | `http://localhost:5173,https://buildathon2-frontend.vercel.app` | Recomendada | Orígenes permitidos |

> **Seguridad:** `OPENAI_API_KEY` y `DATABASE_URL` son secretos del backend. No las incluyas en variables `VITE_*` ni en el repositorio.

### Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo con Vite |
| `npm run build` | Compila TypeScript y genera el build de producción |
| `npm run preview` | Previsualiza el build de producción |
| `npm run lint` | Ejecuta ESLint |
| `npm run test` | Ejecuta las pruebas con Vitest |
| `npm run test:watch` | Pruebas en modo watch |

### Estructura del proyecto

```text
src/
├── assets/
├── components/
│   ├── cards/          # Tarjetas de trámites, citas, notificaciones y métricas
│   ├── chat/           # Mensajes e indicador de escritura
│   ├── common/         # Elementos compartidos
│   ├── layout/         # Navbar, Sidebar, Footer y Logo
│   └── ui/             # Button, Input, Select, Card, Badge, Modal, Toast, Table...
├── context/            # ToastContext
├── data/               # Datos mock de trámites, citas, notificaciones y perfil
├── hooks/              # Voz, toast y utilidades de UI
├── layouts/            # PublicLayout y DashboardLayout
├── pages/              # Home, Procedures, ProcedureDetail, ChatAI,
│                       # Appointments, Notifications, Profile, Dashboard...
├── routes/             # Definición de rutas con React Router
├── services/           # api.ts, chatService.ts, proceduresService.ts
├── types/              # Tipos globales
└── utils/              # cn, getIcon, validación con Zod
```

### Pruebas y CI

- **Vitest** cubre validación de cédula, servicios HTTP y hooks de voz.
- **GitHub Actions** ejecuta `npm ci`, auditoría de dependencias, lint, build y una comprobación del preview de producción.
- El backend tiene su propio CI con `ruff`, `pytest` y un arranque real de Gunicorn/Uvicorn.

```bash
npm run test
npm run lint
npm run build
```

### Despliegue

#### Frontend en Vercel

1. Importa el repositorio en Vercel.
2. Configura `VITE_API_BASE_URL` con la URL pública del backend, por ejemplo:
   ```env
   VITE_API_BASE_URL=https://buildathon2-backend.onrender.com/api
   ```
3. Despliega. `vercel.json` ya incluye la reescritura de rutas de React.

#### Backend en Render

1. Usa el `Procfile` del repositorio del backend.
2. Configura `OPENAI_API_KEY`, `DATABASE_URL` y `CORS_ORIGINS` en Render.
3. Incluye el dominio exacto del frontend en `CORS_ORIGINS`.

### Limitaciones y notas

- **No hay autenticación** en esta demo: todas las rutas son públicas. No se debe usar como flujo de identidad de producción.
- La mayoría de las vistas usan datos mock; solo el chat RAG consume el backend real.
- El historial de chat puede contener texto escrito por el usuario; en producción se debe definir retención, consentimiento y anonimización.
- Si el backend responde `502` o `503`, revisa sus variables de entorno y logs. El frontend no contiene claves de OpenAI.

---

## 🇺🇸 English

### Overview

PortoAsiste IA is the frontend of a conversational assistant that helps citizens navigate three municipal procedures in Portoviejo, Ecuador: **Business Operating Permit**, **Municipal Patent** and **Land Use Certificate**.

The interface is built with **React 19 + TypeScript + Vite + Tailwind CSS**. The chat connects to a **FastAPI** backend that uses **LangChain**, **FAISS** and **OpenAI embeddings** for retrieval-augmented generation (RAG), and stores chat history in **PostgreSQL/Supabase** (with SQLite as a local fallback).

> **Demo status:** the RAG chat is live. The remaining views use local mock data so the user experience can be demonstrated before those endpoints exist.

### Demo and status

| Component | URL / status |
|---|---|
| Frontend | <https://buildathon2-frontend.vercel.app> |
| Backend | <https://buildathon2-backend.onrender.com> |
| API documentation | <https://buildathon2-backend.onrender.com/docs> |
| RAG chat | Live (`POST /api/chat`) |
| Authentication | Not implemented in this demo |
| Procedures, appointments, notifications and profile views | Local mock data |

### Real stack

| Layer | Technologies |
|---|---|
| UI | **React 19**, **TypeScript 6**, **Vite 8**, **Tailwind CSS 4** |
| Routing | **React Router 7** |
| Forms and validation | **React Hook Form**, **Zod** |
| Data and HTTP | **TanStack Query**, **Axios** |
| Animation and icons | **Framer Motion**, **Lucide React** |
| Backend | **FastAPI**, **LangChain**, **FAISS**, **OpenAI embeddings**, **SQLAlchemy** |
| Persistence | **PostgreSQL/Supabase** (SQLite for local development) |
| Quality | **Vitest**, **ESLint**, **GitHub Actions** |

### What is real and what is mocked

| View / route | Data source | Status |
|---|---|---|
| `/asistente` | `POST /api/chat` (FastAPI + RAG) | **Real** |
| `/` | Static content and presentation components | Static |
| `/tramites`, `/tramites/:slug` | `src/data/procedures.ts` | Mock |
| `/citas` | `src/data/appointments.ts` | Mock |
| `/notificaciones` | `src/data/notifications.ts` | Mock |
| `/perfil` | `src/data/userProfile.ts` | Mock |
| `/dashboard`, `/dashboard/mis-tramites`, `/dashboard/formularios` | `src/data/userProcedures.ts` and local state | Mock |
| Chat frequently asked questions | `src/data/chatResponses.ts` | Mock (UI only) |

### Architecture

```text
Browser
   │
   │  React 19 + TypeScript + Vite
   ▼
Frontend (Vercel)
   │
   │  POST /api/chat  (VITE_API_BASE_URL)
   ▼
FastAPI backend (Render)
   │
   ├── LangChain + FAISS + OpenAI embeddings  → RAG answer
   └── SQLAlchemy → PostgreSQL/Supabase       → chat history
```

- The frontend **never** receives `OPENAI_API_KEY`; the key lives only in the backend.
- `src/services/api.ts` centralizes the Axios client and normalizes the base URL.
- `vercel.json` rewrites React routes to `index.html` to avoid 404 errors on refresh.
- The backend restricts CORS to the origins configured in `CORS_ORIGINS`.

### Quick start

**Requirements:** Node.js 22 LTS or newer, npm, and the PortoAsiste backend.

#### 1. Start the backend

```bash
git clone https://github.com/Alex-20KD/Buildathon2-Backend.git
cd Buildathon2-Backend

python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt

cp .env.example .env
# Edit .env and set OPENAI_API_KEY.
# Optional: DATABASE_URL for PostgreSQL/Supabase.

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The backend runs at `http://localhost:8000`, with API docs at `http://localhost:8000/docs`.

#### 2. Start the frontend

```bash
git clone https://github.com/Alex-20KD/Buildathon2-Frontend.git
cd Buildathon2-Frontend

npm ci
cp .env.example .env.local
```

Set the correct backend port in `.env.local`:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

```bash
npm run dev
```

Open `http://localhost:5173`. The backend allows `http://localhost:5173` and `http://127.0.0.1:5173` by default.

### Environment variables

#### Frontend (`frontend/.env.local`)

| Variable | Example | Required | Notes |
|---|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | Yes | Public; **never** put secrets here |

#### Backend (`Buildathon2-Backend/.env`)

| Variable | Example | Required | Notes |
|---|---|---|---|
| `OPENAI_API_KEY` | `sk-...` | Yes for chat | Backend only |
| `OPENAI_CHAT_MODEL` | `gpt-4o-mini` | No | Generation model |
| `OPENAI_EMBEDDING_MODEL` | `text-embedding-3-small` | No | Embedding model |
| `DATABASE_URL` | `postgresql://...` | No | Falls back to local SQLite |
| `CORS_ORIGINS` | `http://localhost:5173,https://buildathon2-frontend.vercel.app` | Recommended | Allowed origins |

> **Security:** `OPENAI_API_KEY` and `DATABASE_URL` are backend secrets. Do not expose them through `VITE_*` variables or commit them to the repository.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check TypeScript and create the production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
| `npm run test` | Run the Vitest test suite |
| `npm run test:watch` | Run tests in watch mode |

### Project structure

```text
src/
├── assets/
├── components/
│   ├── cards/          # Procedure, appointment, notification and metric cards
│   ├── chat/           # Message bubbles and typing indicator
│   ├── common/         # Shared elements
│   ├── layout/         # Navbar, Sidebar, Footer and Logo
│   └── ui/             # Button, Input, Select, Card, Badge, Modal, Toast, Table...
├── context/            # ToastContext
├── data/               # Mock procedures, appointments, notifications and profile
├── hooks/              # Voice, toast and UI utilities
├── layouts/            # PublicLayout and DashboardLayout
├── pages/              # Home, Procedures, ProcedureDetail, ChatAI,
│                       # Appointments, Notifications, Profile, Dashboard...
├── routes/             # React Router route definitions
├── services/           # api.ts, chatService.ts, proceduresService.ts
├── types/              # Global types
└── utils/              # cn, getIcon, Zod validation
```

### Tests and CI

- **Vitest** covers Ecuadorian ID validation, HTTP services and voice hooks.
- **GitHub Actions** runs `npm ci`, dependency audit, lint, build and a production preview smoke check.
- The backend has its own CI with `ruff`, `pytest` and a real Gunicorn/Uvicorn startup.

```bash
npm run test
npm run lint
npm run build
```

### Deployment

#### Frontend on Vercel

1. Import the repository into Vercel.
2. Set `VITE_API_BASE_URL` to the public backend URL, for example:
   ```env
   VITE_API_BASE_URL=https://buildathon2-backend.onrender.com/api
   ```
3. Deploy. `vercel.json` already includes the React route rewrite.

#### Backend on Render

1. Use the backend repository's `Procfile`.
2. Set `OPENAI_API_KEY`, `DATABASE_URL` and `CORS_ORIGINS` in Render.
3. Add the exact frontend domain to `CORS_ORIGINS`.

### Limitations and notes

- **There is no authentication** in this demo: all routes are public. It must not be used as a production identity flow.
- Most views use mock data; only the RAG chat consumes the real backend.
- Chat history may contain user-written text; production deployments should define retention, consent and anonymization policies.
- If the backend returns `502` or `503`, check its environment variables and logs. The frontend does not contain OpenAI keys.

---

## 📄 License

No explicit license is included in this repository. Add one before redistributing or reusing the code.
