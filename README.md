# SIGDAT

Sistema de Gestión de Alquiler de Disfraces y Vestimenta Típica de Tarma.

Proyecto del curso Ingeniería de Software 2 (ISW2-2026II-SIGDAT-G01) - UCSS Filial Tarma.

## Integrantes

- Juan Carlos Hilario Quintana (2024103431-ctrl)
- Yucef Ordoñez Garcia (2024100075-sudo)

## Alcance del proyecto

SIGDAT permite gestionar clientes, prendas, alquileres,
devoluciones, inventario y reportes administrativos.

La implementación actual corresponde a un frontend de
demostración desarrollado con HTML, CSS y JavaScript,
utilizando datos sintéticos.

No cuenta con un backend productivo ni una base de datos
real integrada. No es apto para producción.

## Control de versiones

| Version | Descripcion | Commit | Solicitud |
|---|---|---|---|
| v0.1.0 | Primera implementacion funcional | 7dd09cd | SC-009 |
| v0.1.1 | Interfaz profesional | 92f0e5f | SC-010 |

Consultar [CHANGELOG.md](CHANGELOG.md) para conocer
el historial detallado de modificaciones.

## Funcionalidades principales

- Inicio de sesión y control de acceso por roles.
- Dashboard administrativo.
- Gestión de clientes.
- Catálogo de prendas y accesorios.
- Gestión de alquileres.
- Registro de devoluciones.
- Control de inventario.
- Reportes administrativos.
- Administración de usuarios.
- Interfaz adaptable a dispositivos móviles.

## Ejecución local

1. Clonar el repositorio.
2. Abrir el proyecto en Visual Studio Code.
3. Instalar la extensión Live Server.
4. Abrir frontend/index.html con Live Server.

## Estructura del repositorio

| Carpeta | Contenido | EC |
|---|---|---|
| docs/dossier | Dossier de ingeniería | EC-001 |
| docs/requisitos | RNF y especificación funcional | EC-002, EC-003 |
| docs/arquitectura | Diagramas C4 | EC-004 |
| docs/adr | Decisiones arquitectónicas | EC-005 |
| docs/pruebas | Plan de pruebas, defectos y evidencias | EC-006, EC-008 |
| docs/gcc | Plan de gestión de configuración y cambios | EC-014 |
| docs/normas | Análisis ISO/IEC/IEEE 12207 | EC-015 |
| prototipo | Prototipo de interfaz | EC-009 |
| frontend | Aplicación web | EC-010 |
| backend | API y notificaciones | EC-011 |
| database | Modelo y scripts de base de datos | EC-012 |
| config | Configuración de entornos y respaldos | EC-013 |
| tests/datos | Datos de prueba sintéticos | EC-007 |

## Convenciones (Plan GCC, sección 6)

- Ramas: `main` (entregas), `develop` (integración), `feature/SC-NNN-...`, `fix/DEF-NNN-...`
- Commits: `tipo(módulo): descripción [SC-NNN]`
- Versiones: `vX.Y.Z` para el software, `PROTO-X.Y` para el prototipo.

## Gestión de cambios

La integración de modificaciones se realiza mediante
Pull Requests y revisión cruzada entre los integrantes.

### Solicitud SC-010

- Issue: #5.
- Pull Requests: #6, #8 y #9.
- Commits de implementación: 28ef912 y f3baab2.
- Commit de liberación: 92f0e5f.
- Implementador: Juan Carlos Hilario Quintana.
- Revisor: Yucef Ordoñez Garcia.

## Repositorio oficial

https://github.com/2024100075-sudo/SIGDAT