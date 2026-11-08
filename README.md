# Gestión Académica Front

PWA React/TypeScript para cursos, estudiantes, matrícula, asistencia, evaluaciones, calificaciones, reportes y gestión académica. Consume la API REST de Gestión Académica; no duplica su lógica de negocio.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)

## Stack

Según `package.json`:

- React 19
- TypeScript 6
- Vite 8
- Material UI 9 (`@mui/material`, `@mui/x-data-grid`)
- TanStack Query 5
- React Router 7
- React Hook Form 7
- Zod 3
- vite-plugin-pwa 1

Lint: `oxlint`. Alias `@/` → `src/`. No hay autenticación. No hay suite de tests automatizados; la validación local es `tsc -b` y `oxlint`.

## Overview

Cliente PWA del sistema de Gestión Académica. Lo usa el docente (y quien administre catálogos) para operar un curso ofertado: quién está inscrito, pasar lista, cargar notas y consultar reportes. También gestiona personas (estudiantes e inscripciones) y los catálogos de estructura y oferta académica.

Habla con una API REST (`ASP.NET Core` + SQL Server). El contrato HTTP completo está en Swagger y en el `README.md` del repositorio de la API. Este front no recalcula nota final, porcentajes ni aprobado/reprobado.

La PWA es responsable de:

- presentación
- navegación
- interacción
- estado de cliente
- formularios
- validación de entrada
- experiencia responsive

La API es responsable de:

- reglas de negocio
- persistencia
- cálculos académicos
- stored procedures
- reportes

```text
React PWA     http://localhost:5173
      │
      ▼  /api  (proxy de Vite en desarrollo)
ASP.NET Core API     https://localhost:7040
      │
      ▼
SQL Server           GestionAcademica
```

No hay modo offline académico: la PWA cachea assets, no datos de negocio.

## Features

- Mis cursos y operación del curso ofertado
- Gestión de estudiantes y matrícula
- Asistencia (sesiones y pasar lista)
- Evaluaciones y calificaciones
- Reportes académicos
- Estructura académica y oferta de cursos
- Experiencia responsive escritorio / móvil
- Instalación PWA (estáticos; sin datos de negocio offline)

## Architecture

No es Clean Architecture. No hay capas globales `Controllers` / `Services` / `Repositories`. El corte es por pantalla y dominio (`features/`), con un cliente HTTP compartido.

```mermaid
flowchart TB
  usuario[Usuario]
  pwa[React PWA]
  router[React Router]
  feature[Feature]
  query[TanStack Query]
  client[API Client]
  api[REST API]

  usuario --> pwa
  pwa --> router
  router --> feature
  feature --> query
  query --> client
  client --> api
```

| Capa | Rol |
|---|---|
| React PWA | Shell, theme, providers |
| React Router | Rutas reales en `src/app/router/index.tsx` |
| Feature | Página, componentes y llamadas de un dominio |
| TanStack Query | Queries, mutations, cache e invalidación |
| API Client | `GET` / `POST` / `PUT` y `ProblemDetails` |
| REST API | Negocio, persistencia y reportes |

En desarrollo Vite reenvía `/api` a `https://localhost:7040` (`vite.config.ts`, `secure: false`). Si se define `VITE_API_URL`, el navegador llama directo a ese origen (hace falta CORS y el certificado de desarrollo).

## Repository structure

```text
GestionAcademicaFront/
├── public/
├── src/
│   ├── app/                      ← router, theme, shell, providers
│   ├── features/
│   │   ├── cursos/               ← Mis cursos y layout del curso
│   │   ├── asistencia/           ← sesiones y pasar lista
│   │   ├── estudiantes/          ← gestión, matrícula, lista del curso
│   │   ├── evaluaciones/         ← parciales, evaluaciones, notas
│   │   ├── reportes/
│   │   ├── academico/            ← hub de catálogos
│   │   ├── estructuraAcademica/  ← áreas, carreras, planes, asignaturas
│   │   └── ofertaAcademica/      ← períodos, grupos, aulas, docentes, cursos, horarios
│   └── shared/                   ← cliente HTTP, query keys, paginación, UI común
├── .env.example
├── package.json
└── vite.config.ts
```

| Carpeta | Rol |
|---|---|
| `src/app` | Arranque de la app: rutas, tema, layout, configuración |
| `src/features` | Capacidades de negocio, una carpeta por dominio |
| `src/shared` | Cliente HTTP, errores, `PagedResult`, componentes reutilizables |
| `public/` | Iconos y assets estáticos de la PWA |

## Feature-based architecture

El frontend está organizado por dominio, no por tipo técnico global.

```text
features/
    cursos/
    estudiantes/
    asistencia/
    evaluaciones/
    reportes/
    academico/
    estructuraAcademica/
    ofertaAcademica/
```

Una feature típica agrupa lo que necesita:

- `api/`
- `hooks/`
- `components/`
- `pages/`
- `types/`

No todas tienen las cinco carpetas. `academico/` es el hub de catálogos (`pages/`, `layout/`, `components/`); reutiliza hooks de `estructuraAcademica` y `ofertaAcademica`. `cursos/` no tiene evaluaciones ni asistencia: esas viven en sus propias features y se montan bajo `/cursos/:cursoId`.

## Navigation

Navegación global:

- Desktop `lg+`: sidebar 248 px (se puede contraer a 72 px)
- Tablet `md`: sidebar compacta 72 px (se puede expandir)
- Móvil `< md`: bottom nav (Mis cursos · Estudiantes · Académico)
- El usuario alterna con **Contraer menú** / **Expandir menú**. La preferencia vive en `localStorage` (`ga.barra-lateral-compacta`). Si no hay valor, se sigue el breakpoint.
- Hook: `src/app/layout/useBarraLateralCompacta.ts`. `--ancho-nav` se actualiza para las barras fijas de guardar.

Dentro de un curso, al pasar lista (`/cursos/:cursoId/clases/:claseId`) se ocultan las tabs del curso. `/` redirige a `/cursos`.

```mermaid
flowchart TD
  cursos["/cursos  Mis cursos"]
  curso["/cursos/:cursoId  Resumen"]
  clases["/cursos/:cursoId/clases"]
  lista["/cursos/:cursoId/clases/:claseId"]
  estCurso["/cursos/:cursoId/estudiantes"]
  evals["/cursos/:cursoId/evaluaciones"]
  parcial[".../evaluaciones/parcial/:parcialId"]
  notas[".../evaluaciones/:evaluacionId/calificaciones"]
  reportes["/cursos/:cursoId/reportes"]
  personas["/estudiantes"]
  ficha["/estudiantes/:estudianteId"]
  hub["/academico"]
  estructura["Estructura"]
  oferta["Oferta"]

  cursos --> curso
  curso --> clases
  clases --> lista
  curso --> estCurso
  curso --> evals
  evals --> parcial
  parcial --> notas
  curso --> reportes
  personas --> ficha
  hub --> estructura
  hub --> oferta
```

| Pantalla | Ruta |
|---|---|
| Mis cursos | `/cursos` |
| Resumen del curso | `/cursos/:cursoId` |
| Sesiones | `/cursos/:cursoId/clases` |
| Pasar lista | `/cursos/:cursoId/clases/:claseId` |
| Estudiantes del curso | `/cursos/:cursoId/estudiantes` |
| Evaluaciones | `/cursos/:cursoId/evaluaciones` |
| Evaluaciones del parcial | `/cursos/:cursoId/evaluaciones/parcial/:parcialId` |
| Calificaciones | `/cursos/:cursoId/evaluaciones/:evaluacionId/calificaciones` |
| Hub de reportes | `/cursos/:cursoId/reportes` |
| Asistencia por estudiante | `/cursos/:cursoId/reportes/asistencia-estudiante` |
| Asistencia por sesión | `/cursos/:cursoId/reportes/asistencia-sesion` |
| Asistencia semanal | `/cursos/:cursoId/reportes/asistencia-semanal` |
| Calificaciones (reporte) | `/cursos/:cursoId/reportes/calificaciones` |
| Acumulado de notas | `/cursos/:cursoId/reportes/acumulado-notas` |
| Evaluaciones del semestre | `/cursos/:cursoId/reportes/evaluaciones-semestre` |
| Situación académica | `/cursos/:cursoId/reportes/situacion-academica` |
| Gestión de estudiantes | `/estudiantes` |
| Ficha del estudiante | `/estudiantes/:estudianteId` |
| Hub académico | `/academico` |
| Áreas | `/academico/areas` |
| Carreras | `/academico/carreras` |
| Planes | `/academico/planes-estudio` |
| Asignaturas del plan | `/academico/planes-estudio/:planId/asignaturas` |
| Asignaturas | `/academico/asignaturas` |
| Períodos | `/academico/periodos` |
| Grupos | `/academico/grupos` |
| Aulas | `/academico/aulas` |
| Docentes | `/academico/docentes` |
| Cursos ofertados | `/academico/cursos-ofertados` |
| Horarios | `/academico/cursos-ofertados/:cursoId/horarios` |

## UI → API

Cada pantalla consume recursos de la API. Swagger sigue siendo la fuente del contrato completo.

| Feature | Acción | API |
|---|---|---|
| Mis cursos | listar cursos | `GET /api/cursos-ofertados` |
| Resumen del curso | resolver curso | misma lista (filtro en cliente) |
| Sesiones | listar / crear | `GET/POST /api/cursos-ofertados/{id}/clases` |
| Sesiones | editar tema | `PUT /api/clases/{id}` |
| Asistencia | obtener sesión | `GET /api/clases/{id}/asistencias` |
| Asistencia | guardar | `PUT /api/clases/{id}/asistencias` |
| Estudiantes del curso | listar inscritos | `GET /api/cursos-ofertados/{id}/inscripciones` |
| Evaluaciones | parciales del curso | `GET /api/cursos-ofertados/{id}/parciales` |
| Evaluaciones | CRUD del parcial | `GET/POST /api/parciales/{id}/evaluaciones` |
| Evaluaciones | detalle / editar | `GET/PUT /api/evaluaciones/{id}` |
| Calificaciones | obtener / guardar | `GET/PUT /api/evaluaciones/{id}/calificaciones` |
| Reportes | asistencia por estudiante | `GET .../reportes/asistencia-estudiante` |
| Reportes | asistencia por sesión | `GET .../reportes/asistencia-sesion` |
| Reportes | asistencia semanal | `GET .../reportes/asistencia-semanal` |
| Reportes | matriz de calificaciones | `GET .../reportes/calificaciones` |
| Reportes | evaluaciones del semestre | `GET .../parciales` y `GET /api/parciales/{id}/evaluaciones` |
| Reportes | situación académica | `GET .../reportes/situacion-academica` |
| Estudiantes | listar | `GET /api/estudiantes?page=&pageSize=&q=` |
| Estudiantes | crear | `POST /api/estudiantes` |
| Estudiantes | ficha / editar | `GET/PUT /api/estudiantes/{id}` |
| Matrícula | inscribir | `POST /api/cursos-ofertados/{id}/inscripciones` |
| Matrícula | editar inscripción | `PUT /api/inscripciones/{id}` |
| Académico | conteos del hub | listados ya existentes (no `GET /api/catalogos` ni `GET /api/academico`) |
| Catálogos | estructura y oferta | `GET/POST` del recurso, `PUT` por `{id}` |
| Cursos ofertados | alta / edición | `POST/PUT /api/cursos-ofertados` |
| Horarios | bloques del curso | `GET/POST .../horarios`, `PUT /api/horarios/{id}` |
| Shell | salud | `GET /api/salud` (cada 60 s) |

Los reportes de asistencia aceptan `fechaDesde` y `fechaHasta` en query cuando el filtro de la UI los envía.

`GET .../reportes/calificaciones` es una matriz plana. Campos fijos: `Carnet`, `Nombre Completo`, `EstadoInscripcion` (`Activa` | `Pendiente` | `Retirada`), `IdEstudiante`, `IdInscripcion`, `AcumuladoTotal`. El resto de claves son evaluaciones. El front no pinta estado ni ids (`clavesEvaluacion` en `src/features/reportes/utils/presentacion.ts`). La regla de ceros en retirados sin notas reales la aplica la API (SP `15_sp_ReporteCalificaciones.sql` en el repo backend).

`GET /api/catalogos` y `GET /api/academico` existen en la API y **no** se consumen aquí. `GET /api/evaluaciones` (listado global) **tampoco**: el front entra por el parcial del curso.

Catálogos (`GET/POST` de colección, `PUT` de ítem): `/api/areas-conocimiento`, `/api/carreras`, `/api/carreras/{id}/planes-estudio`, `/api/planes-estudio/{id}`, `/api/planes-estudio/{id}/asignaturas`, `/api/planes-estudio-detalle/{id}`, `/api/asignaturas`, `/api/periodos-academicos`, `/api/grupos`, `/api/aulas`, `/api/docentes`.

## API client

Cliente HTTP único: `src/shared/api/client.ts`.

- `api.get` / `api.post` / `api.put`
- JSON de ida y vuelta; `204` se trata como vacío
- respuesta no OK → `ErrorApi` (`src/shared/api/errors.ts`)
- **no hay `delete`**

El origen es `VITE_API_URL` o cadena vacía (mismo origen + proxy de Vite). El front espera `application/problem+json`, no `{ mensaje }`.

```json
{
  "type": "https://httpstatuses.com/400",
  "title": "Regla de negocio",
  "status": 400,
  "detail": "La suma de puntajes (65.00) supera el máximo del parcial (50.00)."
}
```

`ErrorApi.detail` lee `ProblemDetails.detail` (o un texto genérico si viene vacío). La validación 400 puede traer `errors` (campo → mensajes). Un `TypeError` de `fetch` se muestra como «No se pudo conectar con la API». La UI usa `mensajeError(error)` (`ErrorCarga`, alerts de guardado). El shell avisa con `GET /api/salud` si SQL/API no responden.

## Data fetching

TanStack Query (`src/app/providers/AppProviders.tsx`) controla queries, mutations, cache, invalidación y refetch. No hay Redux ni Zustand.

```mermaid
flowchart LR
  ui[UI]
  hook[Query / Mutation]
  client[API Client]
  api[API]
  cache[Query cache]

  ui --> hook
  hook --> client
  client --> api
  api --> cache
  cache --> ui
```

Defaults:

- queries: `retry: 1`, `staleTime: 30_000`, `refetchOnWindowFocus: false`
- mutations: `retry: 0`

Las claves están en `src/shared/api/queryKeys.ts` e incluyen lo que cambia el resultado:

```text
['estudiantes', 'lista', { page, pageSize, q }]
['clases', claseId, 'asistencias']
['cursos', cursoId, 'reportes', 'asistencia', 'estudiante', fechaDesde, fechaHasta]
```

Patrones al guardar:

| Acción | Cache |
|---|---|
| PUT asistencia | `setQueryData` de la sesión + invalidar clases y reportes de asistencia del curso |
| PUT calificaciones | `setQueryData` + invalidar reportes de notas y situación |
| POST/PUT estudiante | `setQueryData` del detalle + invalidar lista |
| POST inscripción | `setQueryData` de inscripciones del curso + invalidar cursos |
| CRUD catálogos | `invalidateQueries` de esa clave |

## Pagination

### Server-side

Solo **Gestión de estudiantes**.

```text
GET /api/estudiantes?page=1&pageSize=10&q=abel
```

Contrato (`PagedResult<T>` en `src/shared/api/paged.ts`):

```json
{
  "items": [],
  "page": 1,
  "pageSize": 10,
  "totalItems": 38,
  "totalPages": 4
}
```

| Campo | Significado |
|---|---|
| `page` | Página actual (default UI `1`) |
| `pageSize` | 10, 25, 50 o 100 |
| `items` | Filas de esa página |
| `totalItems` | Total **después** de `q` |
| `totalPages` | `ceil(totalItems / pageSize)` |

La URL conserva el estado: `/estudiantes?page=&pageSize=&q=`. `useEstudiantesLista` usa `keepPreviousData`. Debounce de búsqueda: 350 ms. Componente: `src/shared/components/Paginacion.tsx`.

`q` filtra por nombre o carnet **en la API**. El front no aplica ese filtro en cliente.

### Client-side

Datos ya cargados; **no** hay `page`/`pageSize` en la API.

| Pantalla | Qué pagina |
|---|---|
| Asistencia (desktop) | Filas de la sesión (tras búsqueda/filtro locales) |
| Calificaciones (cargar notas) | Filas de la evaluación; `Paginacion` + búsqueda por nombre/carnet |
| Reporte de calificaciones | Filas visibles de la matriz; `Paginacion` + búsqueda |
| Otros reportes (DataGrid) | Filas del JSON ya recibido |
| Catálogos / cursos ofertados | Filtro local, sin paginar |

Búsqueda local (asistencia desktop, carga de notas, reporte de calificaciones, catálogos, cursos ofertados): `coincideBusqueda` (`src/features/estudiantes/utils/normalizarTexto.ts`) ignora mayúsculas y acentos (NFD). No dispara HTTP.

En carga de notas y reporte de calificaciones el componente es el mismo `Paginacion` que en Gestión de estudiantes. El estado (`page`, `pageSize`, `q`) **no** va en la URL: los datos ya están en memoria.

## Forms

No hay un formulario global. Los dialogs de catálogos, estudiante, sesión, horario y evaluación usan React Hook Form + Zod (`zodResolver`). La matrícula (`InscribirEnCursoDialog`) y la carga de asistencia/calificaciones son estado local + mutation, no un esquema Zod de pantalla.

La validación de entrada es del cliente; las reglas de negocio (tope del parcial, horario del día, inscripción duplicada, etc.) las responde la API en `detail`.

## Responsive

Identidad visual en `src/app/theme.ts`. Las features deben usar `theme.palette` (primary / secondary / background / text y semánticos success / error / warning / info), no hex sueltos.

| Viewport | Navegación | Listados administrativos | Asistencia (sesión) |
|---|---|---|---|
| `< sm` | bottom nav | cards / filas compactas | cards + botones grandes |
| `sm+` | — | tabla cuando aplica | tabla + búsqueda + filtro + paginación local |
| `md+` | sidebar | — | — |

Cursos ofertados usa `md` para compactar el listado. Carga de notas y reporte de calificaciones: DataGrid + `Paginacion` en escritorio, cards/filas compactas bajo `sm` (también con búsqueda y paginación). El resto de reportes: DataGrid en escritorio, filas compactas bajo `sm`. Componentes compartidos: `ResourceCard`, `ListaCompacta` / `FilaCompacta` / `TablaCompacta`, `DetailCard`, `Paginacion`, `EstadoCarga` / `ErrorCarga`.

## PWA

`vite-plugin-pwa` en `vite.config.ts`. Manifest: nombre «Gestión Académica», `display: standalone`, `start_url: /`. Workbox cachea `js/css/html` e iconos; `navigateFallbackDenylist` excluye `/api/`. En desarrollo el plugin está desactivado (`devOptions.enabled: false`). `registerSW({ immediate: true })` en `src/main.tsx`.

Eso no sustituye a la API: listados, asistencia y notas no se sirven offline.

## Requirements

- Node.js (el repo no fija `engines`)
- API en ejecución: `dotnet run --project src/Api` en el repositorio `GestionAcademica`
- Base `GestionAcademica` creada con los scripts de `database/` (la API no migra)

## Configuration

`.env.example`:

```text
# VITE_API_URL=https://localhost:7040
```

Vacío = proxy de Vite. No hay secretos en el front. CORS de la API en Development: orígenes `http://localhost:5173` y `https://localhost:5173`.

## Run locally

```powershell
npm install
npm run dev
```

Abre `http://localhost:5173`. `/` redirige a `/cursos`.

```powershell
npm run build
npm run preview
```

Validación:

```powershell
npx tsc -b
npx oxlint
```

`npm run lint` ejecuta `oxlint`. `npm run build` ya corre `tsc -b`.

## Domain rules (UI)

Alineadas con el README de la API. El cliente no recalcula porcentajes ni el resultado académico.

- Crear un estudiante no lo matricula. Inscribir es `POST .../inscripciones` desde la ficha.
- La lista `/cursos/:cursoId/estudiantes` es de consulta. La matrícula se gestiona en `/estudiantes`.
- Asistencia: `null` = sin registro. Ausente ≠ sin registro. El PUT envía solo filas modificadas y nunca convierte `null` en un estado.
- «Marcar a todos presentes» aplica a **toda** la sesión, no a la página visible en desktop. «Marcar sin registro como ausentes» solo llena filas en `null`; no pisa Presente, Tardanza u otros estados. Aparece cuando hay registros y aún quedan sin registro.
- Calificaciones: `null` = sin evaluar. `0` es un cero válido. Búsqueda y paginación son locales; el guardado envía **todas** las filas sucias, no solo la página visible.
- Reportes: la UI pinta lo que devuelve el stored procedure. No recalcula acumulados.
- Reporte de calificaciones: la grilla oculta `EstadoInscripcion === Retirada` sin notas reales (`0` / `sin evaluar` / vacío). Un retirado con nota real (por ejemplo un 7) **sí** se muestra. `EstadoInscripcion`, `IdEstudiante` e `IdInscripcion` no se ven en la tabla ni en el Excel. **Exportar a Excel** usa el JSON completo (todos los inscritos, sin recorte por página ni búsqueda). Los ceros de un retirado sin notas los pone la API.
- Sin `DELETE` en el cliente. Donde existe `Activo`, se desactiva. `Horario` y detalle de plan no tienen chip Activo en la UI.

## Status

| Área | Estado | Observación |
|---|---|---|
| Mis cursos | Cerrado | Cards; lista = `GET /api/cursos-ofertados` |
| Resumen / tabs del curso | Cerrado | Tabs se ocultan al pasar lista |
| Asistencia | Cerrado | Móvil: cards. Desktop: tabla, filtro y paginación **local** |
| Estudiantes (gestión) | Cerrado | Paginación y `q` **server-side** |
| Estudiantes del curso | Cerrado | Solo consulta |
| Evaluaciones y notas | Cerrado | Parciales, evaluaciones; calificar: búsqueda y paginación local |
| Reportes | Cerrado | Incluye evaluaciones del semestre por parcial, con puntaje y obligatorias. Calificaciones: matriz + `Paginacion` + filtro de retirados en UI |
| Catálogos académicos | Cerrado | Estructura + oferta; filtros locales |
| Autenticación | Pendiente | La API tampoco la tiene |
| Offline de negocio | Pendiente | PWA cachea estáticos, no listados |
| Anulación lógica de evaluaciones | Pendiente | La API no expone DELETE; el front tampoco |

## Relación con el backend

[**GestionAcademica**](https://github.com/ijtrujillo99/GestionAcademica)  
REST API — ASP.NET Core · Entity Framework Core · SQL Server

↕️

[**GestionAcademicaFront**](https://github.com/ijtrujillo99/GestionAcademicaFront)  
PWA — React · TypeScript · Vite · MUI

El frontend consume la API REST del repositorio de backend.  
Las reglas de negocio, cálculos académicos y persistencia pertenecen al backend.

```
Misma semántica: `ProblemDetails.detail`, `PagedResult`, `null` vs `0`, Ausente ≠ sin registro. El código de la PWA vive solo en este repositorio.
