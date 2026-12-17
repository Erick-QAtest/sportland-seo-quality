# SPORTLAND — Menú principal `menu-2026` (17-dic-2026)

## Respaldo del menú anterior (para revertir)

Menú `gid://shopify/Menu/259982524639`, handle `menu-2026`, título «Menu-2026». Así estaba antes del cambio:

| Nivel | Título | Tipo | URL | Recurso | ID del elemento |
|---|---|---|---|---|---|
| 1 | Hombre | COLLECTION | /collections/hombre | Collection/507394752735 | MenuItem/626502795487 |
| 1 | Mujer | COLLECTION | /collections/mujer | Collection/507395604703 | MenuItem/626502828255 |
| 1 | Comodidad | PAGE | /pages/tecnologias-de-tenis | Page/134205145311 | MenuItem/664460394719 |
| 2 | Tenis PUMA con SoftFoam | COLLECTION | /collections/tenis-puma-con-softfoam-y-softfoam | Collection/516423352543 | MenuItem/664460427487 |
| 2 | Tenis adidas con Cloudfoam | COLLECTION | /collections/tenis-adidas-con-cloudfoam-comfort | Collection/516423221471 | MenuItem/664460460255 |
| 2 | Tecnologías de tenis | PAGE | /pages/tecnologias-de-tenis | Page/134205145311 | MenuItem/664460493023 |
| 1 | Marcas | COLLECTIONS | /collections | — | MenuItem/626503418079 |
| 2 | PUMA | COLLECTION | /collections/puma | Collection/507399012575 | MenuItem/664460525791 |
| 2 | adidas | COLLECTION | /collections/adidas | Collection/507399209183 | MenuItem/664460558559 |
| 2 | Converse | COLLECTION | /collections/converse | Collection/507400061151 | MenuItem/664460591327 |
| 2 | Nike | COLLECTION | /collections/nike | Collection/507399831775 | MenuItem/664460624095 |
| 1 | Ofertas | COLLECTION | /collections/ofertas | Collection/507396358367 | MenuItem/626502893791 |
| 1 | Guías | PAGE | /pages/guias | Page/134211797215 | MenuItem/664460656863 |
| 2 | ¿Son originales? Revísalos | PAGE | /pages/verificador-tenis-originales | Page/164442144991 | MenuItem/664460689631 |
| 2 | Guías de originalidad | PAGE | /pages/guias-tenis-originales | Page/134204162271 | MenuItem/664460722399 |
| 2 | Tecnologías de tenis | PAGE | /pages/tecnologias-de-tenis | Page/134205145311 | MenuItem/664460755167 |
| 2 | Guía de tallas | PAGE | /pages/guia-de-tallas | Page/103310131423 | MenuItem/664460787935 |
| 2 | Cuidado de tenis | PAGE | /pages/cuidado-de-tenis | Page/134209143007 | MenuItem/664460820703 |

## Criterios

El menú aparece en todas las páginas: es el enlace interno con más autoridad del sitio. Por eso:

1. **Solo lleva tres tipos de destino:**
   - páginas que venden: colecciones de Hombre y Mujer, Ofertas y SoftFoam;
   - hubs que reparten autoridad a un grupo de guías;
   - nunca artículos sueltos.
2. **La etiqueta es la frase de búsqueda.** Por ejemplo, «Tenis cómodos» o «Tenis para correr».
3. **Un destino aparece una sola vez,** salvo el enlace «ver todo» al hub dentro de su propio submenú. En móvil el título del grupo solo abre el acordeón, así que ese enlace hace falta.
4. **Las marcas van ordenadas por inventario disponible.** Al 17-dic: PUMA 46, adidas 16, Reebok 12, Nike 5 y Converse 5.
5. **Sin URL de filtros** (`?filter…`): duplican páginas para Google.

## Cambios

- «Comodidad» pasa a llamarse **«Tenis cómodos»**. «Tecnologías de tenis» ya no se repite en Guías.
- **Marcas:**
  - el título enlaza al hub `/pages/marcas-de-tenis-origen-tecnologias-y-modelos` en lugar de `/collections`, que listaba colecciones vacías;
  - **se agregó Reebok**, con la colección nueva `/collections/reebok` (automática por proveedor `REEBOK`/`Reebok`, publicada en los mismos 7 canales que PUMA, con 12 productos con stock);
  - el orden de las marcas queda por inventario.
- **Guías** en columnas (mega menú del tema):
  - **Tenis según actividad:** Tenis para correr · Tenis para gym · Tenis para pádel.
  - **¿Son originales?:** Revísalos paso a paso.
  - **¿Qué talla eres?**
  - **Cuidado de tenis.**
- «Guía de tallas» (la tabla) sale del menú: la ficha de producto ya la enlaza.

### Ajuste para móvil (mismo día)

Al revisarlo en el celular, los títulos de los grupos («Marcas», «Guías», «Tenis según actividad», «¿Son originales?») resultaron ser acordeones (`<summary>`) y no enlaces. En móvil, que es casi todo el tráfico, no había forma de llegar a sus hubs.

Se agregó al final de cada grupo un enlace «ver todo» a su hub:

- «Todas las marcas»;
- «Todas las actividades»;
- «Guías por marca»;
- «Todas las guías».

«Tenis cómodos» ya tenía el suyo, «Todas las tecnologías».

## Verificación (17-dic)

- Los 24 enlaces del menú responden 200, incluida la colección nueva `/collections/reebok`, que muestra sus 12 productos.
- **Escritorio:** «Guías» abre tres columnas completas y «Marcas» lista PUMA, adidas, Reebok, Nike, Converse y «Todas las marcas».
- **Móvil:** el cajón llega a los seis hubs, el de «Tenis cómodos» incluido.

## Cómo revertir

1. Restaura los elementos del respaldo con `menuUpdate`, usando sus mismos ID.
2. La colección Reebok puede quedarse: no le hace daño a nada.
