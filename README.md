# CineReviews

Sitio web de reseñas de películas desarrollado como proyecto académico de Front-End. Permite explorar un catálogo de películas consumido desde una API pública, filtrarlas, ver su detalle, marcarlas como favoritas y dejar reseñas con calificación.

## Cómo ejecutar

Usa la extensión **Live Server** de VS Code (clic derecho sobre `index.html` → *Open with Live Server*).

> Las peticiones `fetch` a dominios externos requieren un servidor HTTP. Abrir el archivo desde `file://` directamente bloqueará las llamadas a la API por restricciones de CORS del navegador.

---

## Tecnologías utilizadas

| Tecnología | Versión | Uso |
|---|---|---|
| HTML5 | — | Estructura semántica de las páginas |
| CSS3 | — | Estilos personalizados y variables CSS |
| Bootstrap | 5.3.8 | Grid responsive, componentes UI, navbar, modales, toasts |
| Bootstrap Icons | 1.11.3 | Iconografía |
| JavaScript | ES6+ | Lógica de negocio, manipulación del DOM, localStorage |
| Fetch API | nativa | Consumo de la API REST de películas |
| DevsApiHub | — | API pública de películas (datos reales sin autenticación) |

---

## Estructura del proyecto

```
AA1_CineReviews/
├── index.html               Página principal — catálogo de películas
├── movie-detail.html        Página de detalle con reseñas
├── css/
│   └── styles.css           Estilos personalizados sobre Bootstrap
└── js/
    ├── MovieApi.js          Cliente HTTP — única capa que habla con la API
    ├── MovieRepository.js   Acceso a datos con caché en memoria
    ├── FilterService.js     Lógica de filtrado y ordenamiento client-side
    ├── CommentService.js    CRUD de reseñas con localStorage
    ├── FavoriteService.js   Gestión de favoritos con localStorage
    ├── UIRenderer.js        Generación de HTML dinámico
    ├── app.js               Orquestador de la página principal
    └── detail.js            Orquestador de la página de detalle
```

---

## API utilizada

**Base URL:** `https://devsapihub.com`
**Autenticación:** No requerida (API pública y gratuita)
**Formato de respuesta:** JSON

### Estructura de una película

```json
{
  "id": 1,
  "title": "The Shawshank Redemption",
  "description": "Two imprisoned men bond over a number of years...",
  "year": 1994,
  "image_url": "https://devsapihub.com/img-movies/1.jpg",
  "genre": "Drama",
  "stars": 5.0
}
```

---

### Métodos GET disponibles

#### `GET /api-movies`
Retorna el arreglo completo de películas.

```
https://devsapihub.com/api-movies
```

```json
[
  { "id": 1, "title": "The Shawshank Redemption", "genre": "Drama", "stars": 5, ... },
  { "id": 2, "title": "Jumanji", "genre": "Adventure", "stars": 3.4, ... }
]
```

---

#### `GET /api-movies/:id`
Retorna una sola película por su identificador numérico.

```
https://devsapihub.com/api-movies/1
```

```json
{ "id": 1, "title": "The Shawshank Redemption", "genre": "Drama", "stars": 5, ... }
```

Retorna `404` si el id no existe.

---

#### `GET /api-movies/limit/:limit`
Retorna los primeros N registros del catálogo.

```
https://devsapihub.com/api-movies/limit/5
```

```json
[ ... ]   // máximo 5 películas
```

---

### Filtros GET disponibles en la API

#### `GET /api-movies/genre/:genre`
Filtra películas por género. El valor debe coincidir exactamente con el campo `genre`.

```
https://devsapihub.com/api-movies/genre/Drama
https://devsapihub.com/api-movies/genre/Action
```

```json
[ { "id": 1, "title": "...", "genre": "Drama", ... } ]
```

Retorna `404` si no existe ninguna película con ese género.

---

#### `GET /api-movies/year/:year`
Filtra películas por año de lanzamiento.

```
https://devsapihub.com/api-movies/year/1994
https://devsapihub.com/api-movies/year/2019
```

```json
[ { "id": 1, "title": "...", "year": 1994, ... } ]
```

---

#### `GET /api-movies/stars/:stars`
Filtra películas por calificación exacta de estrellas.

```
https://devsapihub.com/api-movies/stars/5
https://devsapihub.com/api-movies/stars/3.4
```

```json
[ { "id": 1, "title": "...", "stars": 5, ... } ]
```

---

### Endpoints consumidos en la app

| Método | Endpoint | Clase | Motivo |
|---|---|---|---|
| `GET` | `/api-movies` | `MovieApi.getAll()` | Carga el catálogo completo al iniciar |
| `GET` | `/api-movies/:id` | `MovieApi.getById(id)` | Carga el detalle de una película |

### Endpoints disponibles no utilizados

| Endpoint | Motivo de no uso |
|---|---|
| `GET /api-movies/genre/:genre` | El filtrado por género se hace **client-side** sobre los datos ya cargados en caché, evitando una petición extra por cada cambio de filtro |
| `GET /api-movies/year/:year` | Mismo criterio: filtrado local más eficiente |
| `GET /api-movies/stars/:stars` | Mismo criterio: filtrado local más eficiente |
| `GET /api-movies/limit/:limit` | Se carga el catálogo completo de una vez y se almacena en caché |
| `POST /api-movies/movie` | La app no implementa creación de películas |
| `PUT /api-movies/movie/:id` | La app no implementa edición de películas |
| `DELETE /api-movies/movie/:id` | La app no implementa eliminación de películas |

### Por qué solo dos endpoints

La decisión de consumir únicamente `getAll` y `getById` responde a tres razones:

1. **Una sola petición al servidor.** Al cargar todo el catálogo una vez y almacenarlo en caché (`MovieRepository._cache`), los filtros, búsquedas y ordenamientos subsiguientes operan sobre datos en memoria sin tráfico de red adicional. Esto reduce la latencia percibida por el usuario.

2. **Filtrado client-side más flexible.** Los endpoints de la API filtran por un único criterio a la vez. Para combinar género + año + búsqueda por texto simultáneamente, haría falta hacer hasta tres llamadas y cruzar los resultados manualmente. `FilterService.apply()` maneja los criterios combinados en una sola pasada sobre el arreglo local.

3. **La API no expone búsqueda por texto.** No existe un endpoint de búsqueda libre (`/search?q=`), por lo que la búsqueda por título y descripción es necesariamente client-side. Dado que esa búsqueda ya opera sobre datos locales, tiene más sentido que los demás filtros también lo hagan.

---

## Arquitectura de consumo de API

```
app.js / detail.js
       │
       ▼
MovieRepository          ← caché en memoria, métodos de dominio
       │
       ▼
MovieApi                 ← fetch puro, manejo de status HTTP
       │
       ▼
https://devsapihub.com   ← API REST pública
```

Cada capa tiene una única razón para cambiar:
- Si cambia la **URL de la API** → solo se edita `MovieApi`.
- Si cambia la **lógica de caché** → solo se edita `MovieRepository`.
- Si cambia **qué mostrar en pantalla** → solo se edita `UIRenderer`.

---

## Funcionalidades

- Catálogo de películas cargado desde la API pública DevsApiHub
- Spinner de carga durante la petición y pantalla de error con reintento si falla
- Búsqueda en tiempo real por título, descripción o género (con debounce 300ms)
- Filtros combinados por género y año de lanzamiento
- Ordenamiento por calificación, año o título
- Vista exclusiva de películas favoritas
- Favoritos persistidos en `localStorage`
- Página de detalle con descripción, calificación y backdrop dinámico
- Sistema de reseñas con nombre, calificación (1–5 estrellas) y texto
- Rating promedio de usuarios calculado dinámicamente
- Eliminación de reseñas propias
- Toast de notificación al agregar/quitar favoritos
- Diseño completamente responsivo (móvil, tablet, desktop)

---

## Principios SOLID aplicados

### S — Single Responsibility
Cada clase tiene exactamente una razón para cambiar:

- `MovieApi` → solo realiza peticiones HTTP
- `MovieRepository` → solo coordina acceso a datos y caché
- `FilterService` → solo aplica filtros y ordenamiento
- `CommentService` → solo gestiona comentarios en localStorage
- `FavoriteService` → solo gestiona favoritos en localStorage
- `UIRenderer` → solo genera fragmentos HTML
- `app.js` → solo orquesta la página del catálogo
- `detail.js` → solo orquesta la página de detalle

### O — Open/Closed
`FilterService._sort()` usa un `switch` extensible: añadir un nuevo criterio de ordenamiento solo requiere agregar un `case`, sin modificar la lógica existente. `MovieApi` puede recibir nuevos métodos (ej. `search()`) sin alterar los existentes.

### L — Liskov Substitution
`MovieRepository` puede recibir cualquier objeto que implemente `getAll()` y `getById()` — ya sea `MovieApi`, un mock para tests o una fuente IndexedDB — sin que el resto de la app lo note.

### I — Interface Segregation
`app.js` solo conoce `MovieRepository`, `FilterService`, `FavoriteService` y `UIRenderer`. `detail.js` solo conoce `MovieRepository`, `CommentService`, `FavoriteService` y `UIRenderer`. Ningún módulo carga dependencias que no usa.

### D — Dependency Inversion
`MovieRepository` recibe `MovieApi` en el constructor en lugar de instanciarlo internamente. `app.js` y `detail.js` instancian sus dependencias y las pasan hacia abajo. Así los módulos de alto nivel no dependen de detalles de implementación de bajo nivel.

---

## Responsive Design

Se implementaron las tres resoluciones requeridas usando el sistema de grillas de Bootstrap:

| Breakpoint | Clase Bootstrap | Resolución |
|---|---|---|
| Móvil | `.col-` | < 576px |
| Tablet | `.col-sm-` | ≥ 576px |
| Desktop | `.col-md-` | ≥ 768px |

```html
<!-- Tarjetas del catálogo: 2 en móvil, 2 en tablet, 3 en desktop -->
<div class="col-6 col-sm-6 col-md-4">

<!-- Formulario de reseña: apilado en móvil, 3 columnas en desktop -->
<div class="col-12 col-sm-6 col-md-4">
```

El navbar colapsa a hamburguesa en resoluciones menores a 768px (`navbar-expand-md`).

---

## Buenas prácticas implementadas

- **Separación de responsabilidades**: HTML para estructura, CSS para presentación, JS para comportamiento
- **Caché en memoria** en `MovieRepository` para evitar peticiones repetidas a la API
- **Estados de UI** explícitos: spinner durante carga, mensaje de error con reintento si falla la petición
- **IIFE** en `app.js` y `detail.js` para evitar contaminación del scope global
- **Debounce** en el campo de búsqueda para evitar renders innecesarios
- **Delegación de eventos** en el grid de películas y lista de comentarios
- **Escape de HTML** en `UIRenderer._escapeHtml()` para prevenir XSS en contenido de la API y comentarios de usuarios
- **SRI (Subresource Integrity)** en los recursos de Bootstrap para garantizar integridad
- **`loading="lazy"`** en imágenes para mejorar el rendimiento de carga inicial
- **`onerror`** en todas las imágenes como fallback ante errores de carga
- **Variables CSS** centralizadas en `:root` para mantener consistencia visual
- **`localStorage`** para persistencia de favoritos y reseñas sin necesidad de backend
- **`aria-label`** y atributos de accesibilidad en botones interactivos
