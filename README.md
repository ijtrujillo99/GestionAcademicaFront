# Frontend — Gestión Académica

PWA React del sistema de asistencia, evaluación y reportes.

El código vive en este repositorio (`GestionAcademicaFront`). En el monolito de la API, `src/Web/` es la carpeta de referencia: el contrato HTTP está en el `README.md` de `GestionAcademica`.

```text
React PWA     http://localhost:5173
      │
      ▼  /api  (proxy de Vite en desarrollo)
ASP.NET Core API     https://localhost:7040
      │
      ▼
SQL Server           GestionAcademica
```

No hay autenticación. No hay modo offline académico: la PWA cachea assets, no datos de negocio.

## 1. Qué es

Cliente PWA de Gestión Académica.

El docente consulta sus cursos, pasa lista, carga notas y ve reportes. También gestiona personas (estudiantes e inscripciones) y los catálogos de estructura y oferta académica.

La aplicación concentra presentación, navegación y estado de cliente. La lógica de negocio y los cálculos de reportes están en la API / SQL.

## 2. Stack

Versiones según `package.json`:

| Pieza | Paquete | Versión |
|---|---|---|
| UI | `react` / `react-dom` | 19.2.8 |
| Lenguaje | `typescript` | ~6.0.2 |
| Bundler | `vite` | ^8.2.2 |
| Rutas | `react-router-dom` | ^7.18.2 |
| Datos | `@tanstack/react-query` | ^5.90.5 |
| Componentes | `@mui/material` | ^9.3.1 |
| Tablas densas | `@mui/x-data-grid` | ^9.12.0 |
| Formularios | `react-hook-form` + `zod` | ^7.86.0 / ^3.25.76 |
| PWA | `vite-plugin-pwa` | ^1.3.0 |
| Lint | `oxlint` | ^1.79.0 |

Alias `@/` → `src/`.

## 3. Estructura

```text
GestionAcademicaFront/
├── public/
├── src/
│   ├── app/                 ← router, theme, shell, navegación
│   ├── features/
│   │   ├── cursos/          ← Mis cursos y layout del curso
│   │   ├── asistencia/      ← sesiones y pasar lista
│   │   ├── estudiantes/     ← gestión, matrícula, lista del curso
│   │   ├── academico/       ← hub de catálogos
│   │   ├── estructuraAcademica/
│   │   ├── ofertaAcademica/
│   │   ├── evaluaciones/
│   │   └── reportes/
│   └── shared/              ← cliente HTTP, query keys, Paginacion
├── .env.example
├── package.json
└── vite.config.ts
```

Cada feature típica: `api/` → `hooks/` → `pages/` + `components/`.

`shared/api/client.ts` es el único cliente HTTP (`get` / `post` / `put`). No hay `delete` en el front.

## 4. Arquitectura

```mermaid
flowchart TB
  usuario[Docente]
  pwa[PWA React]
  query[TanStack Query]
  client[api client]
  http[HTTP /api]
  api[ASP.NET Core]
  sql[(SQL Server)]

  usuario --> pwa
  pwa --> query
  query --> client
  client --> http
  http --> api
  api --> sql
```

En desarrollo Vite reenvía `/api` a `https://localhost:7040` (`vite.config.ts`, `secure: false`).

Si se define `VITE_API_URL`, el navegador llama directo a ese origen (hace falta CORS y el certificado de desarrollo).

```mermaid
flowchart LR
  pantalla[Pantalla]
  hook[Query / Mutation]
  client[api.get / post / put]
  api[API]
  cache[Query cache]
  ui[UI]

  pantalla --> hook
  hook --> client
  client --> api
  api --> client
  client --> cache
  cache --> ui
```

## 5. Requisitos y arranque

- Node.js (el repo no fija un engine)
- API en ejecución: `dotnet run --project src/Api` en `GestionAcademica`
- Base `GestionAcademica` con los scripts de `database/`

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

URL de la API: `.env.example`. Vacío = proxy. No hay secretos en el front.

```text
# VITE_API_URL=https://localhost:7040
```

## 6. Pantallas y rutas

Navegación global:

- Desktop `lg+`: sidebar 248 px
- Tablet `md`: sidebar compacta 72 px
- Móvil `< md`: bottom nav (Mis cursos | Estudiantes | Académico)

Dentro de un curso, al pasar lista (`/cursos/:cursoId/clases/:claseId`) se ocultan las tabs del curso.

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

  cursos --> curso
  curso --> clases
  clases --> lista
  curso --> estCurso
  curso --> evals
  evals --> parcial
  parcial --> notas
  curso --> reportes
  personas --> ficha
  hub --> catalogos[Áreas Carreras Planes Asignaturas]
  hub --> oferta[Períodos Grupos Aulas Docentes Cursos]
```

| Pantalla | Ruta UI | Propósito | API principal |
|---|---|---|---|
| Mis cursos | `/cursos` | Cursos del docente | `GET /api/cursos-ofertados` |
| Resumen del curso | `/cursos/:cursoId` | Acciones del curso | misma lista (cliente) |
| Sesiones | `/cursos/:cursoId/clases` | Elegir o crear clase | `GET/POST .../clases` |
| Pasar lista | `/cursos/:cursoId/clases/:claseId` | Asistencia de la sesión | `GET/PUT /api/clases/{id}/asistencias` |
| Estudiantes del curso | `/cursos/:cursoId/estudiantes` | Consulta de inscritos | `GET .../inscripciones` |
| Evaluaciones | `/cursos/:cursoId/evaluaciones` | Parciales del curso | `GET .../parciales` |
| Evaluaciones del parcial | `.../evaluaciones/parcial/:parcialId` | CRUD de evaluaciones | `GET/POST /api/parciales/{id}/evaluaciones` |
| Calificaciones | `.../evaluaciones/:evaluacionId/calificaciones` | Cargar notas | `GET/PUT /api/evaluaciones/{id}/calificaciones` |
| Hub de reportes | `/cursos/:cursoId/reportes` | Elegir reporte | — |
| Asistencia por estudiante | `.../reportes/asistencia-estudiante` | Reporte | `GET .../reportes/asistencia-estudiante` |
| Asistencia por sesión | `.../reportes/asistencia-sesion` | Reporte | `GET .../reportes/asistencia-sesion` |
| Asistencia semanal | `.../reportes/asistencia-semanal` | Reporte | `GET .../reportes/asistencia-semanal` |
| Calificaciones (reporte) | `.../reportes/calificaciones` | Matriz | `GET .../reportes/calificaciones` |
| Situación académica | `.../reportes/situacion-academica` | Resultado | `GET .../reportes/situacion-academica` |
| Gestión de estudiantes | `/estudiantes` | Personas y matrícula | `GET /api/estudiantes?page=&pageSize=&q=` |
| Ficha del estudiante | `/estudiantes/:estudianteId` | Datos + inscribir | `GET/PUT /api/estudiantes/{id}` |
| Hub académico | `/academico` | Entrada a catálogos | conteos con listados ya existentes |
| Áreas | `/academico/areas` | Catálogo | `/api/areas-conocimiento` |
| Carreras | `/academico/carreras` | Catálogo | `/api/carreras` |
| Planes | `/academico/planes-estudio` | Planes por carrera | `/api/carreras/{id}/planes-estudio` |
| Asignaturas del plan | `/academico/planes-estudio/:planId/asignaturas` | Detalle de plan | `/api/planes-estudio/{id}/asignaturas` |
| Asignaturas | `/academico/asignaturas` | Catálogo | `/api/asignaturas` |
| Períodos | `/academico/periodos` | Catálogo | `/api/periodos-academicos` |
| Grupos | `/academico/grupos` | Catálogo | `/api/grupos` |
| Aulas | `/academico/aulas` | Catálogo | `/api/aulas` |
| Docentes | `/academico/docentes` | Catálogo | `/api/docentes` |
| Cursos ofertados | `/academico/cursos-ofertados` | Oferta (misma lista que Mis cursos) | `GET/POST/PUT /api/cursos-ofertados` |
| Horarios | `/academico/cursos-ofertados/:cursoId/horarios` | Bloques del curso | `GET/POST .../horarios`, `PUT /api/horarios/{id}` |

`GET /api/catalogos` y `GET /api/academico` existen en la API y **no** se consumen en este front.

`GET /api/evaluaciones` (listado global) **no** se consume; el front entra por parcial del curso.

## 7. Integración con la API

### Operación del docente

```text
Mis cursos
    GET /api/cursos-ofertados

Sesiones
    GET  /api/cursos-ofertados/{id}/clases
    POST /api/cursos-ofertados/{id}/clases
    PUT  /api/clases/{id}

Asistencia
    GET /api/clases/{id}/asistencias
    PUT /api/clases/{id}/asistencias     ← solo filas modificadas, nunca null

Evaluaciones
    GET  /api/cursos-ofertados/{id}/parciales
    GET  /api/parciales/{id}/evaluaciones
    POST /api/parciales/{id}/evaluaciones
    GET  /api/evaluaciones/{id}
    PUT  /api/evaluaciones/{id}
    GET  /api/evaluaciones/{id}/calificaciones
    PUT  /api/evaluaciones/{id}/calificaciones

Reportes
    GET /api/cursos-ofertados/{id}/reportes/asistencia-estudiante
    GET /api/cursos-ofertados/{id}/reportes/asistencia-sesion
    GET /api/cursos-ofertados/{id}/reportes/asistencia-semanal
    GET /api/cursos-ofertados/{id}/reportes/calificaciones
    GET /api/cursos-ofertados/{id}/reportes/situacion-academica
```

Los reportes de asistencia aceptan `fechaDesde` y `fechaHasta` en query cuando el filtro de la UI los envía.

### Personas

```text
Gestión de estudiantes
    GET  /api/estudiantes?page=&pageSize=&q=
    POST /api/estudiantes
    GET  /api/estudiantes/{id}
    PUT  /api/estudiantes/{id}

Matrícula (ficha del estudiante)
    GET  /api/cursos-ofertados/{id}/inscripciones
    POST /api/cursos-ofertados/{id}/inscripciones
    PUT  /api/inscripciones/{id}
```

### Catálogos

```text
GET/POST /api/areas-conocimiento
PUT      /api/areas-conocimiento/{id}

GET/POST /api/carreras
PUT      /api/carreras/{id}

GET/POST /api/carreras/{id}/planes-estudio
GET/PUT  /api/planes-estudio/{id}
GET/POST /api/planes-estudio/{id}/asignaturas
PUT      /api/planes-estudio-detalle/{id}

GET/POST /api/asignaturas
PUT      /api/asignaturas/{id}

GET/POST /api/periodos-academicos
PUT      /api/periodos-academicos/{id}

GET/POST /api/grupos
PUT      /api/grupos/{id}

GET/POST /api/aulas
PUT      /api/aulas/{id}

GET/POST /api/docentes
PUT      /api/docentes/{id}

GET/POST /api/cursos-ofertados
GET/PUT  /api/cursos-ofertados/{id}
GET/POST /api/cursos-ofertados/{id}/horarios
PUT      /api/horarios/{id}
```

Salud (banner del shell): `GET /api/salud` cada 60 s.

## 8. Convenciones

### Theme

Identidad en `src/app/theme.ts`. No hardcodear hex en features.

Usar `theme.palette.primary` / `secondary` / `background` / `text` y semánticos `success` / `error` / `warning` / `info`.

### Responsive

| Viewport | Navegación | Listados administrativos | Asistencia (sesión) |
|---|---|---|---|
| `< sm` | bottom nav | cards / filas compactas | cards + botones grandes |
| `sm+` | — | tabla cuando aplica | tabla + búsqueda + filtro + paginación local |
| `md+` | sidebar | — | — |

Breakpoint de lista vs tabla: `theme.breakpoints.down('sm')`, igual que reportes y calificaciones.

### Componentes compartidos

| Componente | Uso |
|---|---|
| `Shell` | layout, salud, padding de bottom nav |
| `BarraLateral` / `NavegacionInferior` | navegación global |
| `Migas` | breadcrumbs |
| `Paginacion` | rango, páginas, tamaño 10/25/50/100 |
| `EstadoCarga` / `ErrorCarga` | carga y `ProblemDetails.detail` |
| `ResourceCard` | recursos que se abren (cursos, hub, reportes, parciales) |
| `ListaCompacta` / `FilaCompacta` / `TablaCompacta` | catálogos y tablas densas |
| `DetailCard` | resumen de un recurso |

### Formularios

Dialogs de catálogos, estudiante y evaluación usan React Hook Form + Zod. No es un formulario global de la app.

## 9. Paginación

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

La URL conserva el estado: `/estudiantes?page=&pageSize=&q=`.

`useEstudiantesLista` usa `keepPreviousData`. Debounce de búsqueda: 350 ms.

Componente: `src/shared/components/Paginacion.tsx`.

### Client-side

Datos ya cargados; **no** hay `page`/`pageSize` en la API.

| Pantalla | Qué pagina |
|---|---|
| Asistencia (desktop) | Filas de la sesión (tras búsqueda/filtro locales) |
| Reportes y calificaciones (DataGrid) | Filas del JSON ya recibido |
| Catálogos / cursos ofertados | Filtro local, sin paginar |

## 10. Búsqueda

| Dónde | Tipo | Criterio |
|---|---|---|
| Gestión de estudiantes | Server-side `q` | Nombre o carnet (la API filtra) |
| Asistencia desktop | Local | Nombre o carnet (`coincideBusqueda`) |
| Cursos ofertados y catálogos | Local | Campos de la fila |

`coincideBusqueda` (`src/features/estudiantes/utils/normalizarTexto.ts`) ignora mayúsculas y acentos (NFD). No dispara HTTP.

## 11. TanStack Query

Defaults (`src/app/providers/AppProviders.tsx`):

- queries: `retry: 1`, `staleTime: 30_000`, `refetchOnWindowFocus: false`
- mutations: `retry: 0`

Las claves están en `src/shared/api/queryKeys.ts`. Incluyen lo que cambia el resultado, por ejemplo:

```text
['estudiantes', 'lista', { page, pageSize, q }]
['clases', claseId, 'asistencias']
['cursos', cursoId, 'reportes', 'asistencia', 'estudiante', fechaDesde, fechaHasta]
```

```mermaid
flowchart TD
  mut[Mutation]
  api[API]
  cache[setQueryData y/o invalidateQueries]
  ui[UI]

  mut --> api
  api --> cache
  cache --> ui
```

Patrones reales al guardar:

| Acción | Cache |
|---|---|
| PUT asistencia | `setQueryData` de la sesión + invalidar clases y reportes de asistencia del curso |
| PUT calificaciones | `setQueryData` + invalidar reportes de notas y situación |
| POST/PUT estudiante | `setQueryData` del detalle + invalidar lista |
| POST inscripción | `setQueryData` de inscripciones del curso + invalidar cursos |
| CRUD catálogos | `invalidateQueries` de esa clave |

## 12. Manejo de errores

La API responde `application/problem+json`. El front **no** espera `{ mensaje }`.

```json
{
  "type": "https://httpstatuses.com/400",
  "title": "Regla de negocio",
  "status": 400,
  "detail": "La suma de puntajes (65.00) supera el máximo del parcial (50.00)."
}
```

`src/shared/api/errors.ts`:

- `ErrorApi.detail` ← `ProblemDetails.detail` (o un texto genérico si viene vacío)
- validación 400 puede traer `errors` (campo → mensajes)
- `TypeError` de `fetch` → «No se pudo conectar con la API»

La UI muestra `mensajeError(error)` (`ErrorCarga`, alerts de guardado). El shell usa `GET /api/salud` para avisar si SQL/API no responden.

## 13. Reglas que afectan a la UI

Alineadas con el README de la API. No se recalculan porcentajes ni resultados en el cliente.

- Crear un estudiante no lo matricula. Inscribir es `POST .../inscripciones` desde la ficha.
- La lista `/cursos/:cursoId/estudiantes` es de consulta. La matrícula se gestiona en `/estudiantes`.
- Asistencia: `null` = sin registro. Ausente ≠ sin registro. El PUT no envía filas sin cambio ni convierte `null` en un estado.
- «Marcar a todos presentes» aplica a **toda** la sesión, no a la página visible en desktop.
- Calificaciones: `null` = sin evaluar. `0` es un cero válido.
- Reportes: la UI pinta lo que devuelve el stored procedure. No hay recálculo local.
- Sin `DELETE` en el cliente. `Horario` y detalle de plan no tienen chip Activo en la UI.

## 14. Estado de implementación

| Área | Estado | Observación |
|---|---|---|
| Mis cursos | Cerrado | Cards compactas; lista = `GET /api/cursos-ofertados` |
| Resumen / tabs del curso | Cerrado | Tabs se ocultan al pasar lista |
| Asistencia | Cerrado | Móvil: cards. Desktop: tabla, filtro y paginación **local** |
| Estudiantes (gestión) | Cerrado | Paginación y `q` **server-side** |
| Estudiantes del curso | Cerrado | Solo consulta |
| Evaluaciones y notas | Cerrado | Parciales, evaluaciones, calificaciones |
| Reportes | Cerrado | Cinco reportes de la API; DataGrid en desktop |
| Catálogos académicos | Cerrado | Estructura + oferta; filtros locales |
| Autenticación | Pendiente | La API tampoco la tiene |
| Offline de negocio | Pendiente | PWA cachea estáticos, no listados |
| Anulación lógica de evaluaciones | Pendiente | La API no expone DELETE; el front tampoco |

## Relación con el backend

```text
GestionAcademica/README.md     ← qué ofrece la API y sus reglas
        ↕
GestionAcademicaFront/README.md  ← este archivo
GestionAcademica/src/Web/README.md
```

Misma semántica: `ProblemDetails.detail`, `PagedResult`, `null` vs `0`, Ausente ≠ sin registro.
