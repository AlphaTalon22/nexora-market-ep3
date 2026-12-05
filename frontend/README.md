# Frontend

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.1.8.

## Nexora Market

Aplicación web de Nexora Market construida con Angular 22 (componentes standalone),
Angular Material, MSAL para autenticación con Azure AD y Chart.js para el dashboard.

### Requisitos

- Node.js 22 o superior y npm 11.
- Backend de Nexora Market levantado en los puertos `8081` a `8087`.

### Scripts del proyecto

| Comando | Descripción |
|---|---|
| `npm start` | Servidor de desarrollo con proxy al backend. |
| `npm run build` | Build de producción en `dist/frontend/`. |
| `npm run watch` | Build de desarrollo en modo watch. |
| `npm test -- --watch=false` | Pruebas unitarias con Vitest y jsdom. |

Las llamadas a `/api/**` se redirigen a cada microservicio según
`proxy.conf.json`.

### Rutas principales

| Ruta | Descripción |
|---|---|
| `/` | Inicio. |
| `/catalogo` | Catálogo de productos. |
| `/carrito` | Carrito de compras. |
| `/pedidos` | Pedidos del usuario autenticado. |
| `/cuenta` | Datos de la cuenta. |
| `/dashboard` | Indicadores de analítica. |
| `/admin-kafka` | Administración de tópicos, particiones, grupos y DLT. |
| `/admin-rabbitmq` | Administración de nodos, colas, exchanges y bindings. |

Las rutas de pedidos, cuenta, dashboard y administración requieren sesión
iniciada mediante el guard de autenticación.

### Estructura

```text
src/app/
├── core/          # autenticación, guards, interceptores, modelos y servicios
├── features/      # páginas por funcionalidad (catálogo, pedidos, admin, etc.)
├── layout/        # cabecera, navegación y contenedor general
└── app.routes.ts  # rutas con carga diferida
```

### Autenticación

La configuración de Azure AD vive en `src/environments/environment.ts` y
`environment.development.ts` (client ID, authority y URIs de redirección). El
interceptor agrega el token a las peticiones protegidas.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
