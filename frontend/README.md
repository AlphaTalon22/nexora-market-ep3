# Nexora Market — Frontend

Aplicación web de Nexora Market construida con Angular 22 (componentes standalone),
Angular Material, MSAL para autenticación con Azure AD y Chart.js para el dashboard.

## Requisitos

- Node.js 22 o superior y npm 11.
- Backend de Nexora Market levantado en los puertos `8081` a `8087`.

## Instalación y desarrollo

```bash
npm ci
npm start
```

El servidor de desarrollo queda disponible en `http://localhost:4200/` y recarga
la aplicación al modificar los archivos. Las llamadas a `/api/**` se redirigen a
cada microservicio según `proxy.conf.json`.

## Scripts

| Comando | Descripción |
|---|---|
| `npm start` | Servidor de desarrollo con proxy al backend. |
| `npm run build` | Build de producción en `dist/frontend/`. |
| `npm run watch` | Build de desarrollo en modo watch. |
| `npm test -- --watch=false` | Pruebas unitarias con Vitest y jsdom. |

## Rutas principales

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

## Estructura

```text
src/app/
├── core/          # autenticación, guards, interceptores, modelos y servicios
├── features/      # páginas por funcionalidad (catálogo, pedidos, admin, etc.)
├── layout/        # cabecera, navegación y contenedor general
└── app.routes.ts  # rutas con carga diferida
```

## Autenticación

La configuración de Azure AD vive en `src/environments/environment.ts` y
`environment.development.ts` (client ID, authority y URIs de redirección). El
interceptor agrega el token a las peticiones protegidas.

## Pruebas y build

```bash
npm test -- --watch=false
npm run build
```

El build de producción se genera en `dist/frontend/`.
