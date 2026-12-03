# ADR-004 — Tecnología de la primera versión de la aplicación web

| Campo | Contenido |
|---|---|
| Estado | Aceptada |
| Fecha | 02/12/2026 |
| Responsables | Juan Carlos Hilario Quintana, Yucef Ordoñez Garcia |
| Solicitud de cambio | SC-009 |
| RNF relacionados | RNF-USA-05 (aprendizaje), RNF-REND-02 (tiempo de respuesta), RNF-SEG-01 (acceso por roles) |

## Contexto

El Dossier v0.1 (apartado 5.4) dejó abiertas las tecnologías de la aplicación web (React o Vue.js) y del backend (Node.js o Spring Boot). El equipo debe entregar una primera versión funcional y publicada en un plazo de horas, sin presupuesto para hospedaje (RES-03) y sin que exista todavía el modelo de datos definitivo (SC-004, SC-007).

## Decisión

Construir la versión v0.1.0 como una aplicación web estática con HTML, CSS y JavaScript sin frameworks, organizada en un módulo por requisito funcional (RF-AUT-01 a RF-USR-08). Los datos de prueba sintéticos (DP-01 a DP-05) se guardan en el almacenamiento local del navegador. La aplicación se publica en GitHub Pages mediante GitHub Actions.

## Alternativas consideradas

1. React con Vite: más cercana a la propuesta del dossier, pero exige instalar Node.js y una curva de aprendizaje que no cabe en el plazo.
2. Frontend, API REST y base de datos relacional: es la arquitectura objetivo del dossier (ADR-001 y ADR-002), pero requiere hospedaje con costo o configuración adicional.
3. HTML, CSS y JavaScript con datos locales (opción elegida).

## Justificación

Permite demostrar todos los flujos del negocio (clientes, catálogo, alquileres, devolución con checklist, alertas, reportes y usuarios) sin instalaciones ni costos, y mantiene la separación por módulos que luego facilitará reemplazar el almacenamiento local por llamadas a la API REST.

## Consecuencias positivas

- Publicación gratuita y automática en cada integración a main.
- Cada módulo corresponde a un requisito funcional, lo que facilita la trazabilidad con los casos de prueba.

## Riesgos y consecuencias negativas

- Los datos se guardan solo en el navegador de cada usuario: no son compartidos ni persistentes entre equipos.
- La autenticación es de demostración y las contraseñas no se almacenan con hash; RNF-SEG-01 solo podrá verificarse cuando exista el backend.
- No se integra todavía la validación de identidad con RENIEC (ADR-003) ni el envío de recordatorios.
- La versión v0.2.0 deberá incorporar la API REST y la base de datos relacional definidas en ADR-001 y ADR-002.
