# SIGDAT

Sistema de Gestión de Alquiler de Disfraces y Vestimenta Típica de Tarma.
Proyecto del curso Ingeniería de Software 2 (ISW2-2026II-SIGDAT-G01) - UCSS Filial Tarma.

## Integrantes
- Juan Carlos Hilario Quintana
- Yucef Ordoñez Garcia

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
- Versiones: `vX.Y.Z` para el software, `PROTO-X.Y` para el prototipo