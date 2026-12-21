# Sportland Research — Quality Gate

## Alcance y estado
Inventario confirmado por lectura de Shopify Admin API el 21 de diciembre de 2026: 47 informativas V2 y dos Money Pages (sentadillas V1 y durabilidad V2). La línea base permite V1 únicamente para sentadillas y emite un aviso; no se modifica Shopify. Las otras 72 Money Pages, guías Verify y hubs no son parte de este contrato de Research.

Paquete incremental: no reemplaza `playwright.config.ts`, `package.json`, workflows, auditores existentes ni estado de mercado. Se verificaron públicamente README y configuración del repositorio, no se pudo recuperar todo su código. Revisar el diff antes de integrar; reutilizar el transporte HTTP existente cuando se disponga de su interfaz.

## Archivos
- `data/research-pages.ts`: URL, ancla, versión, idioma y tipo de cada artículo. Expectativas independientes de la página probada.
- `services/research-extractor.ts`: lectura del DOM, URL, metadatos, estado HTTP, dimensiones y anclas; no evalúa calidad científica.
- `services/research-auditor.ts`: reglas puras, política de severidad, validación cruzada entre páginas.
- `tests/unit/research.unit.spec.ts`: 12 pruebas sin red.
- `tests/seo/research-smoke.spec.ts`: tres ejemplos móviles (EVA, tipos de suela y durabilidad). Por su nombre son parte de la regresión Chromium existente; también se incluyen en otros proyectos de navegador.
- `tests/audit/research.audit.spec.ts`: auditoría de 49 URLs, enlaces internos únicos y anclas. Enlaces externos opcionales. No repite el lote tras fallo.

## Integración local
Desde la raíz de `sportland-seo-quality` y con el ZIP descargado (sustituir ruta si corresponde):

```bash
git status --short
git switch -c feat/research-quality
unzip -n ~/Downloads/sportland-research-qa.zip -d .
git status --short
# Si algún archivo ya existía, comparar a mano; -n evita sobrescribirlo.
npm ci
npx playwright install chromium
npx tsc --noEmit
npx playwright test tests/unit/research.unit.spec.ts --project=unit
npx playwright test --project=chromium --list
npx playwright test tests/seo/research-smoke.spec.ts --project=chromium --workers=1
```

Auditoría completa, separada del gate diario:

```bash
npx playwright test tests/audit/research.audit.spec.ts --project=sitemap-audit --workers=1
# Solo cuando se necesite comprobar referencias externas:
RESEARCH_EXTERNAL=1 npx playwright test tests/audit/research.audit.spec.ts --project=sitemap-audit --workers=1
npx playwright show-report
```

Las dependencias de proyecto mantienen el setup del mercado MX. La auditoría es de lectura; no hace compras, no añade productos al carrito, no escribe en Shopify. El auditor de enlaces deduplica destinos, limita redirecciones y detiene las solicitudes a un host tras 429. No reintenta el lote automáticamente. La cobertura incompleta de enlaces internos por limitación se marca como error; los bloqueos anti-bot externos son advertencias y requieren verificación manual. No se declara una referencia correcta solo por obtener HTTP 200.

## Política inicial
| Control | Severidad |
|---|---|
| HTTP de página, ruta exacta MX, módulo presente y único, versión esperada, encabezado y marca | Error |
| Ancla inexistente dentro del artículo, entre artículos del inventario o en HTML de destino interno | Error |
| Módulo sin enlaces, título ausente, desbordamiento del módulo, `noindex`, idioma explícito incompatible | Error |
| Destino interno HTTP fallido | Error |
| Referencia externa 404 u otro error HTTP no exceptuado (solo modo externo) | Error |
| Canonical ausente o distinto, V1 de sentadillas, idioma internacional no declarado, redirecciones | Aviso |
| 401/403/408/429/503 externos o excepción de red externa | Aviso: indeterminado, no validado |

`research-audit.json` en el reporte contiene hallazgos y cobertura. No es una certificación bibliográfica, de indexación por Google, de accesibilidad completa ni de Core Web Vitals. La revisión de DOI/PMID, autoría, cifras, metodología, claims y correspondencia de citas debe hacerse editorialmente; no se automatiza como PASS científico. La revisión del idioma valida el atributo del módulo si existe, no detecta idioma de prosa. Las anclas de hubs se comprueban en HTML inicial, no en contenido cargado después por scripts. El smoke comprueba overflow del módulo y visibilidad dimensional, no una comparación visual pixel a pixel.

## Validación de entrega
- TypeScript estricto: compilación de inventario y auditor puro, exit 0 (tsc 5.8.3).
- 12/12 comprobaciones equivalentes de lógica ejecutadas con Node 22.16.0 y `node:assert/strict` contra JavaScript compilado.
- La suite Playwright no fue ejecutada ni compilada con sus tipos reales: dependencia ausente y red del contenedor sin acceso a GitHub/npm. No se creó commit ni PR. Ejecutar los comandos anteriores antes de incorporar el cambio a `main`.
