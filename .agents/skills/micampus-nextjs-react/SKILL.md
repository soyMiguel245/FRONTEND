---
name: micampus-nextjs-react
description: Usar para crear páginas de App Router en MiCAMPUS.
---

Lee node_modules/next/dist/docs/01-app. Usa Suspense alrededor de cookies y limita use client a interacciones.

## Verificación
Ejecuta `npm run build`. Las rutas protegidas compilan y redirigen sin cookie.

## Procedimiento de regresión
1. Consulta la guía instalada de connection, cookies y Route Handlers. Separa servidor y cliente.
2. Autentica ambos roles y recarga cada ruta con cacheComponents activo. Revisa consola e hidratación.

## Aceptación
La sesión se calcula por petición y no hay avisos de tiempo ni de dimensiones.
