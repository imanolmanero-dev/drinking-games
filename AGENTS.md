<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

# BeberGames — Reglas del Proyecto para Agentes IA

Este documento es OBLIGATORIO para cualquier agente IA que trabaje en este repositorio.
Léelo COMPLETO antes de escribir una sola línea de código o contenido.

Para selección de modelo, eficiencia de prompts y estrategia de uso de Codex, consultar `docs/codex-workflow.md`.

---

## 🔴 REGLA CRÍTICA #1: Anti-Stuttering en Contenido MDX

**CONTEXTO:** En abril de 2026 se produjo un incidente grave donde un modelo generó texto corrupto ("stuttering") en 4 archivos MDX del blog. El contenido spam resultante (bloques de palabras sin sentido repetidas cientos de veces) provocó el rechazo de Google AdSense por "Low Value Content" y puso en riesgo la indexación de todo el dominio.

### Obligaciones al generar/editar contenido MDX:

1. **NUNCA generar listas de más de 15 ítems en una sola operación de escritura.** Dividir en bloques de 10-15 ítems máximo.
2. **Después de cada bloque escrito, VERIFICAR visualmente** que no haya:
   - Palabras repetidas sin sentido
   - Frases incoherentes o sin estructura gramatical
   - Bloques de texto que parezcan aleatorios
3. **Si detectas repetición de palabras o incoherencia, PARA inmediatamente.** Borra el bloque corrupto y reescríbelo desde cero.
4. **Cada pregunta/ítem de lista debe ser una frase clara de 1-2 líneas máximo.** Sin adjetivos redundantes excesivos.
5. **Siempre verificar que el número total de ítems coincida con lo prometido en el título.** Si el título dice "80 preguntas", el archivo debe contener exactamente 80.
6. **En listas mixtas, contar preguntas y retos por separado.** No llamar «preguntas» al total de ambos tipos. Verificar también los conteos y niveles del producto antes de escribir su descripción; el copy sigue al inventario real.

---

## 📝 REGLA #2: Estándares de Contenido MDX del Blog

### Estructura obligatoria de cada post:
```
---
title: "Título SEO (incluir keyword principal)"
excerpt: "Descripción de 1-2 frases para meta description"
date: "YYYY-MM-DD"
author: "BeberGames"
tags: ["tag1", "tag2", ...]
---

Introducción (2-3 párrafos)

---

## H2 Sección (con emoji opcional)

Contenido...

---

## 🎮 CTA Final con links internos
```

> ⚠️ **NO incluir `# H1` en el MDX.** El template `app/blog/[slug]/page.tsx` ya renderiza `<h1>{post.metadata.title}</h1>` automáticamente. Si pones `# Título` en el MDX, la página tendrá dos H1 idénticos, lo cual penaliza en SEO.

### Requisitos de calidad:
- **Idioma:** Español castellano informal pero correcto
- **Tono:** Divertido, cercano, como hablar con amigos en una previa
- **Extensión:** Mínimo 800 palabras, máximo 1500 por post
- **Links internos:** Incluir al menos 3 links a juegos de BeberGames donde sea natural
- **Autor:** Siempre "BeberGames" (nunca "Beber Games", "beber games", ni variantes)
- **Fechas:** Formato ISO `YYYY-MM-DD`
- **Reglas caseras:** Una consecuencia opcional debe seguir siendo opcional en el artículo, la FAQ visible/schema y el copy del juego. Separar la dinámica básica de las variantes acordadas; no convertirlas en obligaciones universales.
- **Coherencia de Yo Nunca:** Validar todas las instrucciones visibles, incluida la tarjeta de juego, y todas sus FAQ; no comprobar solo el bloque del creador. Los tests deben rechazar consumo obligatorio, penalizaciones por pasar, cantidades acumuladas y relatos forzados, aunque otro párrafo diga «opcional».

### Cosas PROHIBIDAS en contenido:
- ❌ Texto placeholder o lorem ipsum
- ❌ Contenido en inglés (todo debe ser en español)
- ❌ Copiar/pegar contenido de otros sitios
- ❌ Repetir la misma pregunta con diferentes palabras en la misma lista
- ❌ Ítems genéricos sin personalidad ("¿Cuál es tu color favorito?" en un post +18)

---

## 🏗️ REGLA #3: Arquitectura del Código

### Stack (NO cambiar sin aprobación explícita del usuario):
- Next.js 16 (App Router + Turbopack)
- React 19
- TypeScript (strict)
- Tailwind CSS v4
- Framer Motion para animaciones
- MDX con gray-matter + next-mdx-remote v6

### Infraestructura (Doble CDN Vercel + Cloudflare):
- **Hosting:** Vercel (Plan Hobby)
- **Proxy/Caché:** Cloudflare (Plan Free) con nube naranja activada (Proxied).
- **SSL:** Modo Full (strict) en Cloudflare.
- **Regla estricta:** Antes de sugerir cambios de DNS, caché o rutas dinámicas, tener en cuenta que Cloudflare está absorbiendo las peticiones estáticas antes de que lleguen a Vercel. NO desactivar la nube naranja ni cambiar los nameservers.

### Exportación estática a Cloudflare Pages:
- **Hosting previsto:** Cloudflare Pages mediante `output: "export"` en `next.config.ts`; Vercel se conserva como rollback.
- **Build y publicación:** ejecutar `npm run build` y publicar exclusivamente el directorio `out`.
- **Configuración de Pages:** las redirecciones viven en `public/_redirects` y los headers en `public/_headers`.
- **Rutas de metadata:** `app/robots.ts`, `app/sitemap.ts` y `app/opengraph-image.tsx` deben conservar `dynamic = "force-static"`.
- **Vercel Analytics:** mantener `@vercel/analytics` y renderizar `<Analytics />` solo cuando `process.env.VERCEL === "1"`.
- **Rollback técnico:** el stash `wip: OpenNext Workers migration` conserva la alternativa OpenNext. NO recuperarlo ni eliminarlo hasta verificar el dominio en producción sobre Cloudflare Pages.

### Convenciones de archivos:
```
app/                    → CSS, metadata global y global-not-found.tsx
  (spanish)/            → Root español y TODAS las rutas públicas actuales
    juegos/[slug]/      → Páginas de juego
    juegos/[slug]/reglas/ → Páginas de reglas (SEO)
    blog/[slug]/        → Posts del blog (exportados estáticamente)
  (english)/layout.tsx  → Root futuro en-US, sin páginas públicas en Fase 1
components/
  layout/               → Navbar, Footer, GameLayout
  seo/                  → JsonLd y schemas
  ui/                   → Componentes reutilizables
content/blog/           → Archivos .mdx del blog
lib/
  AppContext.tsx         → Estado global (sonido, vibración, jugadores)
  blog.ts               → Utilidades de lectura MDX
  data/                 → Datos estáticos de juegos (9 archivos)
```

### Roots por idioma (Fase 1):
- No crear `app/layout.tsx`: cada route group tiene su propio `<html>` y `<body>`. Los grupos no cambian las 70 URLs españolas ni añaden `/es` o `/en`.
- AdSense, AppProvider, Navbar/Footer y PWA permanecen en el root español. El root inglés solo importa el CSS común; no debe importar el shell español ni heredar sus anuncios o manifest. La prohibición de contenido inglés del blog sigue aplicándose a `content/blog/`; esta fase solo prepara un layout, sin publicar contenido inglés.
- `global-not-found.tsx` compone el root y el not-found españoles. `experimental.globalNotFound` es necesario en Next.js 16.2.12: sin él, el export usa el 404 por defecto y pierde la baseline española. Su título absoluto incluye la marca porque no tiene un layout padre que aplique el template.
- `icon.png`, `apple-icon.png`, `opengraph-image.tsx`, `robots.ts` y `sitemap.ts` permanecen en `app/`. El root español conserva mediante `generateMetadata` el descriptor y la query de la imagen global, aplicando `metadataBase`. No fijar `twitter.images`: debe seguir derivándose de la metadata final de cada página. Si no hay imagen heredada, omitir la propiedad `images` para permitir la convención de archivo del 404.
- Tras mover rutas, regenerar los tipos con `next typegen`. Si `.next/dev/types` conserva imports antiguos, retirar únicamente esos tipos generados. Verificar los 12 tests originales de exportación, los tests de roots y la auditoría sin cambiar fixtures.

### English foundation (Fase 2, fuera de main hasta añadir King's Cup)

- La Fase 2 amplía la preparación de Fase 1: `app/(english)/en/` contiene exactamente siete páginas: `/en`, `/en/games`, `/en/about`, `/en/contact`, `/en/legal/privacy`, `/en/legal/cookies`, `/en/legal/terms`. Los fixtures ES originales siguen inmutables; `tests/fixtures/en-routes.json` mantiene un contrato EN independiente.
- `lib/i18n/` define locales, IDs conceptuales, publicación por locale y metadata. Toda navegación, catálogo, sitemap EN y hreflang deben filtrar publicación. Reservar una ruta no la publica. Las equivalencias de futuros juegos requieren revisión editorial al publicarlos.
- El root EN usa navegación/footer propios y fuentes comunes. No importa AppProvider español, anuncios, analytics, CMP ni PWA. El selector de idioma solo se monta en EN en esta fase para conservar el contenido visible ES.
- `terms` y `legal-notice` son conceptos relacionados, no equivalentes. Solo home, games-hub, about, contact, privacy y cookies reciben hreflang recíproco `es`/`en-US`, sin `x-default`. Sus adiciones ES se documentan como `DELIBERATE SEO ADDITION`.
- El layout bajo `/en` permite heredar el descriptor de la imagen OG inglesa generada en build. Next añade un sufijo a las imágenes dentro de route groups: NO fijar `/en/opengraph-image` ni su hash. Usar la URL resuelta del padre, conservar descriptor/query, aplicar el dominio y verificar que el archivo exportado existe. Twitter deriva la imagen de la metadata final.
- El único 404 estático continúa siendo español, incluido su shell de anuncios/PWA; también puede responder a URLs EN inexistentes. No introducir runtime ni `/en/404` para resolverlo en esta fase.
- Privacidad, cookies y términos EN requieren revisión humana/legal antes de monetizar. No extrapolar configuración remota desde el repositorio. Revisar CMP y mensajes de estados de EE. UU. antes de añadir publicidad EN.

### King's Cup EN (Fase 3, todavía sin publicar)

- El contrato actual amplía la Fase 2 a 70 ES + 8 EN = 78 páginas públicas. La única ruta nueva es `/en/games/kings-cup`; no crear reglas, blog ni variantes EN como URLs separadas. Home y catálogo solo enlazan juegos publicados en el registry.
- `app/(english)/en/games/kings-cup/page.tsx` conserva metadata, reglas, tabla de 13 rangos y FAQ en HTML estático. `components/games/kings-cup/KingsCupGame.tsx` es la única entrada cliente EN autorizada en esta fase. Los tests de aislamiento siguen prohibiendo anuncios, CMP, PWA y AppProvider español.
- `lib/games/kings-cup.ts` comparte las reglas entre tabla y juego y define un reducer con etapas de robo, revelación y avance. Repetir un evento no debe consumir otra carta ni saltar turnos. El temporizador de revelación se cancela al salir de su etapa; pausar bloquea robos y avanzar, y terminar invalida revelaciones tardías.
- El cuarto Rey EN revela una despedida de grupo opcional y permite continuar hasta las 52 cartas. No importar reglas de consumo españolas. Los jugadores EN se identifican por número, sin nombres, persistencia, cookies, audio ni vibración.
- Alineación de intención de King's Cup EN (sustituye la despedida de Fase 3): Ace = Waterfall; los tres primeros Reyes invitan a añadir una cantidad pequeña y opcional a una copa física central. El cuarto invita a un sorbo pequeño opcional o pasar, retirar la copa y desechar el resto; permite terminar o continuar el mazo. Nunca exigir vaciarla bebiendo. 5/6 usan jugadores impares/pares, Mate se recuerda en la mesa hasta el siguiente 8 y Queen usa Questions durante esa carta. No añadir estado digital para obligaciones físicas ni cambiar hreflang sin revisión de equivalencia.
- La revisión editorial mantiene `kings-cup` como `unpaired`: la adaptación EN cambia reglas centrales respecto a Rey de la Copa ES. No añadir hreflang entre ellos ni con Ring of Fire; el selector ofrece un enlace explícito a la home del otro idioma. Se conservan únicamente las seis parejas de Fase 2.
- `lib/games/shuffle.ts` extrae solo Fisher–Yates. `shuffleDeck(Carta[])` conserva su API, orden de llamadas a Math.random, copia de array y referencias de cartas. Antes de cambiar primitivas compartidas, ejecutar la caracterización contra `18837ef`; componentes, reglas, metadata y flujo de ambos juegos ES permanecen intactos.
- `GameJsonLd` permite locale opcional: por defecto mantiene exactamente ES/EUR; EN usa en-US/USD. La FAQ estructurada debe proceder de las mismas preguntas/respuestas que se muestran en la página.
- Esta fase sigue local, sin monetización. Requiere auditoría combinada de Fases 2 y 3 antes de push, merge o publicación.

### English visual parity (Fase 4, revisión local)

- La base EN v1 está publicada en `dbc8595`. Esta fase cambia únicamente presentación EN; conserva las 70 páginas ES, 8 EN, 78 URLs del sitemap, copy, metadata y lógica de King's Cup.
- `EnglishDesign.module.css` se importa solo en el root EN. Todos sus selectores deben quedar bajo `.root`, incluidos responsive y reduced motion. No trasladar overrides de prosa a `globals.css`: sus enlaces naranjas pertenecen también a ES.
- `EnglishArtwork.tsx` contiene únicamente SVG/CSS decorativo con `aria-hidden`, sin dependencias ni servicios. Los botones EN comparten clases `en-button` con variantes primary y danger; los controles principales mantienen al menos 48 px de alto.
- El mock de layouts en `tests/locale-root-layouts.test.mjs` debe resolver el export default de los CSS Modules además de los imports CSS sin valor. No eliminar las comprobaciones de aislamiento para adaptar un cambio visual.
- Comparar el HTML exportado con un build del HEAD inicial: metadata completa, headings, enlaces y contenido ES. Los hashes de assets y payloads de Next pueden variar entre builds; no equivalen por sí solos a cambios de contenido.
- El sitemap ES existente usa fechas de build en `lastModified` salvo en los posts. Al comparar exports, conservar la comprobación de URLs, prioridades, frecuencias y fechas editoriales; separar únicamente las fechas generadas por `new Date()`.

### English guide (Fase 5, implementación local)

- Phase 4 está cerrada y verificada en producción sobre `e707c88`. Phase 5 añade solo `/en/blog/drinking-games-for-2`: 70 ES + 9 EN, 79 URLs públicas y de sitemap. El concepto sigue siendo `drinking-games-for-two`, `kind: guide`, publicado EN y `unpaired`; no emparejarlo con los artículos ES de dos personas o parejas. El selector ofrece `/` y se conservan las seis parejas hreflang sin `x-default`.
- La guía es una ruta literal Server Component, independiente de MDX y `lib/blog.ts`. No crear `/en/blog`, slug alternativo, enlaces a guías futuras ni Blog en navbar/footer. Home y Games enlazan un bloque editorial breve, fuera del catálogo `game`. El sitemap ya deriva EN de `publishedRoutes`.
- `englishArticleMetadata` compone la herencia OG inglesa. La guía tiene un único `BlogPosting`, breadcrumb Home → artículo y FAQ visible sin `FAQPage`. No modificar `ArticleJsonLd` español ni fijar el path/hash OG.
- `lib/data/drinking-games-for-2-editorial.ts` centraliza la fecha editorial fija prevista para el lanzamiento, actualmente `2026-09-21`; el mismo valor alimenta la fecha visible, OpenGraph y `BlogPosting`. Phase 5 sigue local: esta fecha no confirma un despliegue en producción. No usar el reloj del build ni publicar `dateModified` sin una actualización editorial real. Reconfirmar la fecha inmediatamente antes del deploy; si el lanzamiento se retrasa, ajustarla mediante un commit dedicado y revisado.
- Mantener exactamente siete juegos, turnos y finales claros, alcohol opcional y pasar sin penalización. Revisar semánticamente el contenido además de las regex. Estilos solo bajo `.root` en el módulo EN, TOC de anchors nativos y ninguna nueva entrada cliente, persistencia, publicidad, CMP, PWA ni dependencia.
- La alineación editorial posterior de la guía para dos amplía el contrato histórico de siete a diez juegos. Una guía titulada «drinking games» debe explicar un desencadenante real para un sorbo pequeño y opcional en cada juego, además de cómo jugar y terminar. Pasar o rechazar un Truth/Dare nunca desencadena beber; no acumular sorbos ni convertir cantidades, rapidez o consumo en puntuación. Mantener alternativas sin alcohol. La FAQ visible y `FAQPage` reutilizan los mismos datos; conservar la publicación real y añadir `dateModified` solo por una actualización editorial real, nunca por el build.
- Los enlaces entrantes a guías con listas ampliables usan texto sin una cantidad total. Si se autoriza corregir solo sus anchors, comprobar el resto de cada página contra la baseline; no excluir páginas completas de la comparación. Los conteos de subgrupos dentro de la guía siguen siendo válidos.
- Antes de entrega, ejecutar tests unitarios, typegen, TypeScript, build, tests de exportación y auditoría; comparar las 70 páginas ES con el export inicial (metadata, headings, enlaces, JSON-LD y texto). QA visual pendiente no equivale a PASS. Requiere auditoría separada antes de push.

### Truth or Dare EN (Fase 6, implementación local)

- Phase 6 añade solo `/en/games/truth-or-dare`: 70 ES + 10 EN = 80 páginas públicas y URLs de sitemap. `publishedRoutes` suministra el sitemap; no duplicar la ruta en `app/sitemap.ts`. El juego sigue `unpaired` respecto a Verdad o Reto ES; se conservan las seis parejas hreflang existentes.
- La ruta EN es Server Component con contenido estático y `GameJsonLd` en-US. `components/games/truth-or-dare/TruthOrDareGame.tsx` es la segunda entrada cliente EN, junto a King's Cup. `lib/games/truth-or-dare.ts` contiene transiciones puras y reutiliza `lib/games/shuffle.ts`; `lib/data/truth-or-dare-prompts.ts` contiene 30 Truth y 30 Dare originales.
- El juego EN usa 2–12 jugadores numerados, una pantalla y un modo. Cada conjunto se baraja por separado, no repite prompts antes de agotarse y deshabilita su elección al agotarse. Skip consume solo el prompt mostrado y avanza un turno; Finish y Restart son explícitos. No importar el juego ni los prompts ES, AppContext, almacenamiento, audio, vibración, anuncios, CMP, Analytics o PWA al grafo EN.
- La mejora posterior de Truth or Dare conserva los 30 Truth + 30 Dare originales como Classic y añade 50 + 50 Party. Las únicas selecciones son Classic (default), Party y Both. Filtrar antes de barajar; Both combina los conjuntos por tipo, sin elegir una categoría por turno. La identidad sigue siendo el texto único del prompt. Los contadores derivan del pool activo; Play again conserva jugadores/categoría y Change setup permite cambiarlos con pools nuevos. No añadir nombres, categorías Adult/Spicy ni persistencia.
- Home, hub, King's Cup y la guía para dos enlazan el juego de forma contextual. La home orienta sobre BeberGames; el hub compara juegos; la ruta nueva responde a jugar online; la guía mantiene intención editorial. Estilos nuevos solo bajo `.root` en `EnglishDesign.module.css`. Phase 6 requiere auditoría independiente antes de push o integración.

### Contrato visual compartido de juegos EN

- Phase 8D.2 aplica V6.1 a la presentación de Truth or Dare EN. Solo este juego usa un stepper de 2–12 (valor inicial 4), radios Classic/Party/Both y las caras SVG aprobadas. El motor y los inventarios siguen en sus módulos existentes. Tras revelar, enfocar el prompt. En las demás transiciones, enfocar el encabezado si ya se inició una sesión y ajustar el scroll solo si queda fuera del viewport.
- `EnglishFrame` recibe un ID publicado para colocar el enlace de idioma en More, con el destino equivalente o el fallback ya definido por el registro. Home y hub empiezan con Truth or Dare. Las guías del hub aparecen directamente debajo del catálogo.
- El directorio local `build/` contiene laboratorios y copias archivadas de la aplicación para comparativas. Excluirlo del TypeScript de producción evita validar archivos antiguos contra los módulos actuales.

- Phase 8D.1 aplica Dark Color Pop V6.1 a la cabecera y el pie EN, `/en` y `/en/games`. Los tokens de descubrimiento viven en `EnglishDesign.module.css` bajo `.root`. No aplicar el nuevo fondo a los juegos, guías ni páginas legales. Sus interiores mantienen el contrato visual anterior.
- `EnglishCatalog` comparte las portadas SVG locales de `public/en/art/` y filtra con el registro EN publicado. Cada ficha es un solo enlace. Home destaca cuatro accesos y el CTA al hub. El hub empieza con Truth or Dare. La navegación More y las guías del hub usan `details` nativo.
- Para comparar con exports de fases históricas, proyectar únicamente los fragmentos validados por hash. Para la revisión actual, comparar las 87 URLs con un export previo a Phase 8D.1 y medir la primera pantalla a 320, 390, 768 y 1440 px.

- Landings Halloween 2026: `/juegos-para-halloween` y `/en/halloween-drinking-games` son Server Components con contenido en `lib/data/halloween.ts`. Inventario: 71 ES + 11 EN = 82 URLs; séptima pareja hreflang `es`/`en-US`, sin `x-default`. El contrato ES histórico permanece intacto; nuevas rutas ES en `tests/fixtures/es-additional-routes.json`.
- Las variantes Halloween se juegan en la mesa: no prometer packs temáticos ni personalización de ruleta inexistentes. EN solo enlaza sus juegos publicados. Los enlaces estacionales de ambas homes son discretos y retirables; no modificar su metadata/H1. La fecha editorial del sitemap es fija.

- Las páginas de juegos EN deben seguir [docs/en-game-design-system.md](docs/en-game-design-system.md), única especificación visual detallada.
- Artwork, acentos y mecánicas mantienen la identidad de cada juego; setup, jerarquía de acciones y responsive siguen los patrones compartidos.
- Reutilizar los patrones existentes antes de introducir nuevos shells o componentes. Documentar las excepciones justificadas en el documento de fase.
- Comparar los juegos EN nuevos o modificados con las referencias aprobadas a 320, 390, 768 y 1440 px antes de publicar.
- Phase 8D.3 extiende Dark Color Pop a King's Cup, Never Have I Ever y Most Likely To solo en EN. Conserva los motores, los inventarios y la mecánica de mesa. La introducción pasa debajo del juego; las reglas y FAQ mantienen el HTML editorial. Never Have I Ever conserva Classic y Party con radios nativos; King's Cup mantiene el selector 2–12. La validación y las excepciones están en `build/phase8d3-review/REVIEW.md`.
- Phase 8D.4 sustituye el selector de King's Cup por `PlayerStepper`, compartido con Truth or Dare, con límites 2–12 y valor inicial 4. Never Have I Ever separa visualmente la frase inicial sin cambiar el texto completo. La cuenta 1–2–3 de Most Likely To solo ilustra la instrucción verbal. Las páginas de lectura EN comparten la paleta y conservan contenido y markup editorial. El informe de 8E está en `build/phase8-final-review/REVIEW.md`.

### Reglas de código:

- **Foco tras cambios de estado:** `focus({ preventScroll: true })` no garantiza visibilidad tras cambiar la altura del contenido. En King's Cup EN, comprobar la geometría del encabezado enfocado y ajustar el scroll solo si queda recortado o fuera del viewport, sin animación ni temporizadores adicionales. Probar inicio, revelación, salto, pausa/reanudación, final, repetición y vuelta al setup.

- **Scripts que modifican el DOM:** AdSense tiene un único propietario en el root español: `next/script`, ID `spanish-adsense`, estrategia `lazyOnload`. No volver a emitir su script nativo `async` ni cargarlo desde slots manuales: Auto Ads puede insertar nodos antes de hidratar y provocar React #418. `afterInteractive` no garantiza la hidratación completa. Al cambiar esta secuencia, ejecutar mediante Playwright MCP `tests/browser/adsense-hydration.mjs` con Next retrasado y un mock publicitario inmediato; el control negativo debe reproducir #418 y los artículos corregidos deben hidratar antes de la inserción. Revalidar si se añaden nuevas fronteras Suspense o carga diferida en el shell/blog. Los slots manuales encolan `adsbygoogle.push` y EN permanece aislado.

- **AudioContext:** Existe UN SOLO singleton en `lib/AppContext.tsx`. NUNCA crear instancias adicionales de AudioContext en otros componentes.
- **Sonido/Vibración:** Siempre usar `useApp().playSound()` y `useApp().vibrateDevice()`. NUNCA acceder directamente a Web Audio API desde componentes.
- **Brand name:** Siempre "BeberGames" (una palabra, camelCase). La única excepción es el array `alternateName` en `JsonLd.tsx` para SEO.
- **Sitemap:** El archivo `app/sitemap.ts` debe incluir TODAS las rutas públicas. Al añadir una nueva página, actualizar el sitemap.
- **Build:** Siempre ejecutar `npm run build` antes de dar por terminada una tarea. El build DEBE pasar sin errores.

---

## 🔍 REGLA #4: SEO y AdSense

### Contexto:
- Dominio: bebergames.com (hosting en Vercel)
- AdSense en proceso de aprobación — CADA CAMBIO impacta la revisión
- Anteriormente rechazado por "Low Value Content" (2 veces: abril 2026)

### Obligaciones SEO:
- Cada página debe tener `title` y `meta description` únicos
- Estructura de headings: un solo `<h1>` por página, jerarquía H2→H3
- HTML semántico obligatorio
- Todos los elementos interactivos deben tener IDs únicos
- Páginas legales (privacidad, cookies, aviso legal) NO se tocan sin aprobación
- Página `/sobre-nosotros` es CRÍTICA para E-E-A-T — mantener actualizada

### 🔴 Regla de títulos (CRÍTICA — causó bug en producción):
- El root `layout.tsx` tiene `template: "%s | BeberGames"`. Esto añade `" | BeberGames"` automáticamente al final de TODOS los títulos.
- **NUNCA incluir `"| BeberGames"` en el `title` de una página individual.** Si lo haces, el resultado será `"Título | BeberGames | BeberGames"` (marca duplicada).
- Correcto: `title: "Juegos para Beber Online — 12 Juegos Gratis"`
- Incorrecto: `title: "Juegos para Beber Online | BeberGames"`

### Regla de categorías:
- Cada página de categoría (`/juegos/categorias/*`) DEBE tener:
  1. `export const metadata: Metadata` con `title` y `description` únicos
  2. Un bloque de texto SEO visible (~200-300 palabras) debajo de la grid de juegos
  3. Links internos al blog y a los juegos de esa categoría
- Una categoría sin texto SEO es "thin content" para Google y perjudica AdSense.

### Regla anti-canibalización:
- **Alias de búsqueda:** Cuando la evidencia para cambiar un título o una URL sea débil, explicar primero el alias en el contenido, vinculado a la mecánica real y sin presentarlo como nombre universal. Conservar títulos y canonicals establecidos; distinguir variantes cuando sus reglas cambien.
- Si existe tanto un post de blog (`/blog/reglas-de-X`) como una página de reglas (`/juegos/X/reglas`) para el mismo juego:
  - El post del blog debe cubrir: guía extensa, estrategias, variantes, contexto cultural
  - La página de reglas debe cubrir: cómo jugar paso a paso (resumen rápido)
  - El post del blog DEBE incluir un banner al inicio: `> 🎴 **¿Buscas las reglas rápidas?** → [Ver reglas paso a paso](/juegos/X/reglas)`

### 🔴 Alerta "Rastreada, actualmente sin indexar" en Search Console:
- Si Search Console marca páginas con este error, suele ser consecuencia directa de incumplir las **Reglas #1 (Stuttering)**, **#6 (Prosa Inflada)** o por tener "thin content". 
- La solución obligatoria es reescribir el contenido manteniendo un tono conversacional natural y directo, eliminando repeticiones algorítmicas y asegurando suficiente longitud de texto (~300 palabras mínimo).

### 🤖 Bucle de Optimización Automatizada:
- El proyecto cuenta con un sistema de extracción automática de datos desde la API de Search Console. 
- **OBLIGACIÓN:** Antes de proponer crear nuevos juegos, posts, o estrategias SEO, debes leer siempre el archivo `SEO_DATA.md` situado en la raíz del proyecto para basar tus decisiones en métricas reales recientes.
- Los periodos del reporting deben contener exactamente 7 fechas inclusivas, excluir el día actual y no solaparse. Para totales del sitio, usar consultas de Search Console sin dimensiones; nunca sumar un top dimensional ni calcular la posición global desde sus filas.
- Si el valor anterior de una métrica es 0, `percentDelta` debe ser `null`. No representar ese caso como `+100%`.
- El límite visible del dashboard y el límite de descarga de Search Console deben ser independientes. Alcanzar el límite visible no implica truncamiento del informe recuperado.
- En comparativas dimensionales, una identidad ausente solo equivale a cero si el informe anterior terminó por debajo del límite real de descarga. Si alcanzó ese límite, `previous`, `difference` y `percentDelta` deben quedar como desconocidos (`null`) y la fila debe marcarse explícitamente.
- `queryPages` es únicamente el dataset compacto de display. Los análisis por URL deben usar `queryPagesFull`, que conserva la unión determinista current + previous completa recuperada. Nunca limitar datos de análisis con `displayLimit`.
- `pageQueryCoverage` compara las filas query + page visibles con los totales del informe page. Una cobertura inferior al 100 % puede deberse a consultas anonimizadas por Search Console; nunca reconstruir ni inventar esas consultas.
- Reporting SEO: capturar un instante, resolver la fecha en `America/Los_Angeles` y elegir dos semanas completas lunes-domingo cuyo domingo actual sea el último <= D−7. Las métricas usan `final`; declarar `mature_lag`, nunca finalización verificada por el margen. Hacer un solo sondeo advisory: metadata ausente/inválida no bloquea ni provoca retry; un corte válido solo puede desplazar semanas hacia atrás. Mantener v3/v4 históricos legibles y los estados null/zero; fallos reales de métricas dan exit 1. Ver `docs/seo-reporting.md`.
- El schema v4 exige `dataQuality.dateCoverage` con una política temporal explícita y estados globales explícitos. Un informe global fallido, vacío o inválido produce métricas `null`, nunca ceros; si falta cualquiera de los periodos, diferencia y porcentaje son `null`. Solo una fila válida de la API puede acreditar tráfico cero. Los lectores y renderers deben aceptar v3 como histórico no verificado, sin mutarlo, reescribirlo ni inventar evidencia v4.
- Validar el envelope de métricas antes de normalizar filas: objeto no null ni array; `rows` puede omitirse, pero si está presente debe ser array. Fallos de petición, envelope o filas dan `METRIC_REPORT_FAILURE`, exit 1 y ninguna escritura de artifacts; conservar las métricas parciales/null solo en memoria.
- La extensión opcional `english` de v4 usa el mismo patrón de URL absoluta para filtros API y locales, y el inventario de `publishedRoutes('en-US')`. Las páginas EN proceden de los informes page completos antes del top visible; queries usan `queryPagesFull.sourcePage` para conservar el origen. Solo los dos totales filtrados requieren peticiones nuevas; conservar su agregación y no equipararla a la global por propiedad.
- En la presentación EN, una URL ausente es `no_observation`, nunca cero confirmado. No mostrar los ceros/deltas sintetizados de `known_absent` como tráfico EN real. Con fuentes fallidas, inválidas o truncadas, conservar estados explícitos y métricas desconocidas; evidencia query/page sin fila page no permite reconstruir sus totales. Ver `docs/seo-reporting.md`.
- Descartar filas page/query-page malformadas invalida la certeza de ausencia también en los datasets genéricos: conservar observaciones válidas, pero representar identidades ausentes de esa fuente como `unknown_report_unavailable`, sin ceros ni deltas sintetizados. El validator EN debe cruzar observaciones con filas recuperadas y exigir `page_row_missing` ante evidencia query/page sin observación page cuando la fuente page es usable.
- En `queryPagesFull`, un current desconocido conserva las cuatro métricas actuales en `null` y `difference`/`percentDelta` como `null`, aunque haya observación previous. El validator debe aceptar exactamente ese contrato y rechazar valores o deltas inventados; probar también la validación completa de fuentes current fallidas/truncadas.

### Regla de canonical URLs:
- Cada página DEBE tener un `alternates.canonical` que apunte a **su propia URL**, NO a otra página.
- **Bug real encontrado (julio 2026):** `/juegos` tenía `canonical: "https://bebergames.com"` en vez de `canonical: "https://bebergames.com/juegos"`, lo cual le decía a Google que era un duplicado de la homepage.
- Al crear o editar metadata, verificar siempre que el canonical coincide con la URL real de la página.

### Regla de separadores en títulos:
- Usar SIEMPRE `—` (em dash) como separador en títulos, NUNCA `|` (pipe).
- El template ya añade `| BeberGames` al final. Si el título usa `|` como separador interno, el resultado será `"Título | Cómo Jugar | BeberGames"` (doble pipe, aspecto poco profesional).
- Correcto: `title: "Reglas de X — Cómo Jugar"`
- Incorrecto: `title: "Reglas de X | Cómo Jugar"`

### Prohibiciones:
- ❌ NO eliminar páginas existentes sin aprobación (afecta indexación)
- ❌ NO cambiar URLs/slugs de posts ya indexados
- ❌ NO modificar el schema JSON-LD sin entender el impacto
- ❌ NO deployar contenido incompleto o placeholder a producción
- ❌ NO incluir `"| BeberGames"` en títulos de página (el template ya lo hace)

---

## ✅ REGLA #5: Checklist Obligatorio Pre-Entrega

Antes de considerar una tarea como completada, verificar TODOS estos puntos:

- [ ] `npm run build` pasa sin errores
- [ ] Si se editó contenido MDX: verificar que no hay stuttering ni texto corrupto
- [ ] Si se editó contenido MDX: verificar que el número de ítems coincide con el título
- [ ] Si se añadió una nueva página: verificar que está en `app/sitemap.ts`
- [ ] Si se tocó código de componentes: verificar que no hay errores de TypeScript
- [ ] Brand name consistente ("BeberGames")
- [ ] No se rompieron links internos existentes
- [ ] **Si se corrigió un bug o descubrió un patrón nuevo: actualizar AGENTS.md** (ver REGLA #7)

---

## ✍️ REGLA #6: Calidad de Prosa (Anti-Inflado)

**CONTEXTO:** En abril y junio de 2026 se descubrió que varios posts del blog tenían prosa extremadamente artificial e inflada, con frases ininteligibles que Google clasificó directamente como contenido de baja calidad o spam generado por IA. Esto causó rechazos de AdSense y que Google marcara múltiples URLs como "Rastreadas: actualmente sin indexar", negándose a mostrarlas en búsquedas. La prosa inflada es letal para el SEO de este proyecto.

### Obligaciones:
1. **Escribir en tono conversacional y directo.** Como si le explicaras algo a un amigo en una previa.
2. **Frases cortas y claras.** Máximo 2 líneas por frase. Si una frase necesita punto y coma, probablemente debería ser dos frases.
3. **Evitar adjetivos redundantes y encadenados.** ❌ "La sincronización rítmica del trabajo en equipo y el consumo festivo de alcohol" → ✅ "El trabajo en equipo y el alcohol"
4. **Los links internos deben tener anchor text natural y descriptivo.**
   - ❌ `[Afrontar Extremas Elecciones con "Yo Prefiero: 60 Dilemas Letales"](/juegos/yo-prefiero)`
   - ✅ `[Yo Prefiero](/juegos/yo-prefiero) — 60 dilemas donde la minoría bebe.`
5. **Las secciones CTA al final del post deben ser breves** — máximo 1 párrafo de intro + lista de 3-5 links con descripción de 1 línea cada uno.
6. **Después de escribir un párrafo, releerlo.** Si suena a discurso de graduación o a abogado, reescribirlo más sencillo.

### Señales de alerta (si ves esto en un texto, está mal):
- Frases de más de 3 líneas sin punto
- Más de 3 adjetivos seguidos
- Palabras como "inquebrantable", "irrevocable", "pernicioso", "egregio" en un blog de juegos para beber
- Anchor text de links que ocupa más de 10 palabras
- Párrafos que no tienen sentido si los lees en voz alta

---

## 🔄 REGLA #7: Protocolo de Auto-Actualización de este Documento

**Este archivo es un documento vivo.** Debe mantenerse siempre actualizado con las lecciones aprendidas de cada sesión de trabajo.

### Cuándo actualizar AGENTS.md (OBLIGATORIO):

1. **Al corregir un bug que se podría haber evitado con una regla.** Si arreglas algo y piensas "esto no debería haber pasado", añade una regla que lo prevenga.
2. **Al descubrir un patrón nuevo del codebase** que no está documentado (ej: un componente que tiene restricciones no obvias).
3. **Al añadir una nueva página, juego o funcionalidad** — actualizar la sección de Arquitectura si cambia la estructura de archivos.
4. **Al resolver un incidente** — siempre añadir una fila nueva a la tabla de Historial de Incidentes.

### Cómo actualizar:

- **Reglas nuevas:** Añadir en la sección que corresponda. Si no encaja en ninguna, crear una subsección nueva dentro de la regla más cercana.
- **Incidentes:** Añadir al final de la tabla con formato `| YYYY-MM-DD | Descripción breve | Archivos | Cómo se resolvió |`.
- **NO borrar reglas antiguas** aunque parezcan obvias — existen porque algún agente anterior cometió ese error exacto.

### Formato del commit:

Al actualizar este archivo, el mensaje del commit o la descripción del cambio debe empezar con `[AGENTS]` para que sea fácil de rastrear. Ejemplo: `[AGENTS] Añadida regla anti-duplicación de títulos`.

### Validación rápida:

Antes de dar por terminada CUALQUIER tarea, pregúntate:
> "¿He hecho algo hoy que un agente futuro podría hacer mal si no lo sabe?"

Si la respuesta es sí → actualiza este archivo.

---

## 📋 Historial de Incidentes

| Fecha | Incidente | Archivos afectados | Resolución |
|---|---|---|---|
| 2026-04-15 | Stuttering en MDX por generación de listas largas | 4 archivos blog | Reescritura completa con bloques de ≤15 ítems |
| 2026-04-17 | `verdad-o-reto` prometía 80 ítems pero tenía 70 | `verdad-o-reto-preguntas-buenas.mdx` | Añadidos 10 ítems faltantes |
| 2026-04-27 | Títulos duplicados `"\| BeberGames \| BeberGames"` en 6 páginas | juegos, sobre-nosotros, contacto, 3 legales | Eliminado `"\| BeberGames"` del title local; el template ya lo añade |
| 2026-04-27 | H1 duplicado en 18 posts del blog | 18 archivos `.mdx` | Eliminada línea `# H1` del MDX; el template `[slug]/page.tsx` ya renderiza el H1 |
| 2026-04-27 | Prosa corrupta/ininteligible en 3 posts del blog | `ring-of-fire-reglas-cartas`, `juegos-para-beber-sin-cartas`, `juegos-de-mesa-para-beber` | Reescritura completa de secciones corruptas con prosa natural |
| 2026-04-27 | 4 categorías con "thin content" (~30 palabras) | cartas, dados, preguntas, sin-materiales | Añadido metadata + bloque SEO (~250 palabras) con links internos |
| 2026-05-19 | Falso positivo de corrección: Títulos duplicados `"\| BeberGames"` persistían en 18 archivos `layout.tsx` | `app/juegos/*/layout.tsx`, `app/not-found.tsx`, `app/blog/page.tsx` | Eliminado de todos los archivos afectados; la regla original solo se aplicó a "6 páginas" en lugar de buscar globalmente. |
| 2026-06-11 | 7 páginas desindexadas por GSC ("Rastreada, sin indexar") por prosa inflada/stuttering | 6 posts del blog + la-bomba reglas | Reescritura completa con tono conversacional y expansión de thin content |
| 2026-06-28 | Error al extraer datos SEO en GitHub Actions (Premature close / fetch error con Node 24) | `.github/workflows/seo-automation.yml` | Cambiar la versión de Node de 24 a 20 LTS en el workflow, eliminar FORCE_JAVASCRIPT_ACTIONS_TO_NODE24 y usar tsx en lugar de ts-node para evitar el error de Unknown file extension |
| 2026-07-07 | Canonical URL de `/juegos` apuntaba a homepage (`bebergames.com` en vez de `bebergames.com/juegos`) | `app/juegos/page.tsx` | Corregido canonical a URL correcta. Añadida regla de canonical URLs a AGENTS.md |
| 2026-07-07 | 5 páginas de reglas usaban `\|` como separador en títulos (doble pipe con template) | 5× `app/juegos/*/reglas/page.tsx` | Cambiado `\|` por `—` en la-ruleta, QEMP, ring-of-fire, triman, verdad-o-reto. Añadida regla de separadores |
| 2026-07-07 | Auditoría masiva: 3 count mismatches, 2 posts con prosa inflada, 2 posts con <3 links, 5 posts con listas >15 ítems, 1 post con word count <800 | 15 archivos MDX del blog | Correcciones individuales por archivo. La-bomba mencionaba "Next.js" en contenido de usuario |
| 2026-07-08 | Exceso de cuota de Vercel (Edge Requests al 96% y Speed Insights al 290%) | `app/layout.tsx`, `app/opengraph-image.tsx`, `package.json` | Eliminado `@vercel/speed-insights` y eliminado `runtime="edge"` de opengraph-image para optimizar la cuota gratuita |
| 2026-07-26 | 9 posts del blog con emojis corruptos (`??`) en headers y CTAs — contenido visible para Googlebot como "Low Value Content" | 9 archivos MDX del blog (`como-organizar-fiesta`, `juegos-para-beber-con-cartas`, `juegos-para-beber-con-dados`, `juegos-para-beber-rapidos`, `juegos-para-cumpleanos-adultos`, `preguntas-quien-es-mas-probable`, `preguntas-yo-nunca-parejas`, `verdad-o-reto-preguntas-buenas`, `yo-nunca-preguntas-picantes-18`) | Reemplazados todos los `??` por emojis correctos según contexto. Verificación global con script Node. Total 0 `??` restantes |
| 2026-07-26 | Preparación para aprobación de Google AdSense: CookieBanner custom no cumplía IAB TCF v2.3, faltaba script AdSense, faltaban bots de AdSense en robots.ts, 2 posts bajo 800 palabras, legales sin links de opt-out | `app/layout.tsx`, `app/robots.ts`, `app/legal/privacidad/page.tsx`, `app/legal/cookies/page.tsx`, `components/layout/GameLayout.tsx`, `content/blog/rey-de-la-copa-reglas.mdx`, `content/blog/beer-pong-reglas-completas.mdx` | Eliminado CookieBanner custom; añadido script AdSense + meta tag; añadidos Mediapartners-Google y AdsBot-Google a robots.ts; creado componente AlcoholDisclaimer en todos los juegos; links de opt-out en privacidad y cookies; posts expandidos a >850 palabras |
| 2026-08-27 | Reporting SEO etiquetaba como 7 días rangos de 8 fechas, limitaba snapshots a 15 filas y carecía de totales globales y desgloses de mercado | `scripts/fetch-seo-data.ts`, `scripts/seo-reporting.mjs`, `seo-data.json`, `SEO_DATA.md` | Implementados periodos 7/7 sin solapamiento, schema v2, totales sin dimensiones, top 50, países, dispositivos, query + page, calidad de datos y pruebas deterministas |
| 2026-08-27 | Comparativas schema v2 convertían en cero las identidades ausentes del top anterior aunque el informe estuviera truncado | `scripts/seo-reporting.mjs`, `tests/seo-reporting.test.mjs`, `SEO_DATA.md` | Separados `displayLimit` y `fetchLimit`; previous desconocido se representa con `null` y canibalización analiza todas las filas recuperadas |
| 2026-09-04 | El artifact descartaba query + page fuera del top 50 aunque la API recuperaba miles de filas | `scripts/seo-reporting.mjs`, `scripts/fetch-seo-data.ts`, `tests/seo-reporting.test.mjs` | Schema v3 conserva la unión current + previous completa, añade cobertura por URL y mantiene separado el display compacto |
| 2026-09-13 | El primer build local EN exportó la imagen OG con un sufijo de route group que no coincidía con la URL fijada en metadata | `lib/i18n/metadata.ts`, `app/(english)/en/layout.tsx`, tests EN | Heredado el descriptor resuelto por Next, conservando sufijo/query y verificando la existencia del PNG exportado; corregido antes de publicar |
| 2026-09-29 | Reporting llamaba completos a periodos sin verificar disponibilidad y convertía fallos globales en cero tráfico | `scripts/seo-reporting.mjs`, `scripts/fetch-seo-data.ts`, tests SEO | Schema v4 con totales no disponibles como null; el control inicial por filas diarias fue sustituido tras revisión |
| 2026-09-30 | La revisión detectó que los días sin actividad podían bloquear el reporting y que los helpers rechazaban v3 | Reporting SEO, tests y documentación | Corte por metadata opcional con fallback explícito; compatibilidad histórica v3 sin certificar su cobertura |
| 2026-10-01 | El validator rechazaba comparaciones query/page con current desconocido y previous observado | `scripts/seo-reporting.mjs`, tests SEO | Exigido el contrato de métricas y deltas null para current fallido/truncado, sin relajar las observaciones válidas |
| 2026-10-02 | King's Cup EN sustituía Waterfall y la copa central por actividades que no respondían a la intención del juego | Datos, página y cliente King's Cup EN | Reglas reconocibles EN con copa física, sorbos opcionales, 5/6 sin género y pruebas de coherencia entre juego y contenido |
| 2026-10-02 | La guía EN «Drinking Games for 2» eliminaba las mecánicas de beber de sus siete juegos | Guía para dos, datos editoriales y tests EN | Diez juegos con sorbos pequeños opcionales, desencadenantes claros y pasar sin consecuencia; FAQ visible y schema comparten datos |
| 2026-10-04 | Auto Ads insertaba nodos antes de hidratar el blog español y provocaba React #418 | Root español y tests de carga/export | Carga única con `lazyOnload`; regresión con publicidad inmediata y Next retrasado, sin cambiar ajustes de AdSense |
| 2026-10-05 | La FAQ de Yo Nunca exigía una consecuencia que el artículo marcaba como opcional | Artículo, FAQ y copy de Yo Nunca | Regla del creador opcional coherente, explicación sin alcohol y tests de semántica compartida |
| 2026-10-05 | La revisión ES-02 detectó consumo y relatos obligatorios fuera del bloque del creador | Copy de juego/reglas/artículo y tests Yo Nunca | Correcciones puntuales y validación de superficies completas con casos negativos de coerción |
| 2026-11-20 | Las tarjetas de portada y categoría anunciaban penalizaciones y la ruleta exigía beber al pasar | Portada, categoría de preguntas, ruleta y reglas ES | Revisados los enlaces de entrada y sus descripciones estructuradas junto con las casillas, el resultado, la FAQ y las reglas del juego. |
| 2026-11-21 | Tres casillas de la ruleta conservaban el símbolo de su acción anterior | Ruleta ES | Cuando el disco muestra solo emojis, comprobar cada símbolo junto con el texto del resultado que representa. |
| 2026-11-21 | Las guías de mesa y sus FAQ podían atribuir a una app reglas que solo se habían adaptado en el artículo | Guías ES con juegos enlazados | Verificar qué muestra la app, identificar la variante de mesa y contrastar sus reglas con la FAQ visible y estructurada. |
| 2026-11-23 | La variante de Beer Pong con agua remitía a otras reglas como continuación de la partida | Guía de diez juegos ES y su FAQ | Al enlazar otra variante, indicar qué mecánica se toma de ella. Comprobar cada ejemplo de puntuación de la FAQ contra las reglas del artículo. |
| 2026-11-25 | El árbitro de Beer Pong mostraba en el resumen los vasos perdidos como aciertos propios | Beer Pong, Medusa y Tabú ES | Comprobar el marcador desde ambos equipos, las tarjetas aleatorias, el resultado y la revancha al revisar las reglas. Distinguir las variantes de mesa de los controles reales. Probar dos clics en la misma confirmación de ronda antes de comprobar los puntos y el siguiente turno. |
| 2026-11-25 | Seis guías de fiesta mantenían consumo por tiempo, apuestas acumuladas o vasos enteros como resultado de juego | Blog ES, extractos y FAQ | Revisar el artículo entero, incluida cada variante, y comprobar que los temporizadores, apuestas y resultados se resuelven dentro del juego. Verificar extractos, FAQ visible y schema, y conservar anclas, inventarios y reglas de las apps enlazadas. |
| 2026-11-26 | Seis guías penalizaban pasar, exigían revelar historias o presentaban adaptaciones para parejas como modos de la app | Blog ES, FAQ y metadatos | Verificar el derecho a pasar en cada variante y reto. Distinguir el mínimo de jugadores de la app y las reglas de mesa. Registrar cada cambio de pregunta o reto y contar preguntas y retos por separado. |
| 2026-11-24 | Dos listas enlazadas desde Preguntas exigían beber, contar anécdotas o exponer contenido privado al pasar | Listas de Yo Nunca y Verdad o Reto y sus FAQ | Se revisaron las instrucciones, los retos y las FAQ visibles y estructuradas conservando los inventarios. |
| 2026-11-28 | Copy heredado de Cartas, Dados y reglas de La Ruleta atribuía consumo o castigos al azar | Dos categorías y reglas de La Ruleta ES | Se ajustó el texto visible a las reglas actuales. El estado del aviso y los criterios de restauración de exclusiones constan en el registro del incidente. |
| 2026-11-30 | Tres informes semanales SEO fallaron al recibir enlaces a secciones en Search Console | Extractor, validador y snapshots SEO | Se conservaron las URLs con fragmentos como observaciones distintas. Actions completó 14 de 14 informes con las ventanas maduras y regeneró los dos artifacts. |

### English guide without cards
- `/en/blog/drinking-games-without-cards` añade solo una guía Server Component con ocho juegos manuales y enlaces desde home, hub y guía para dos. Inventario: 71 ES + 12 EN = 83. Sin índice, navegación nueva ni juegos nuevos; concepto `unpaired`.
- La fecha fija en `lib/data/drinking-games-without-cards.ts` es una fecha prevista local, no prueba de publicación. Reconfirmarla antes del deploy; no inventar antigüedad ni `dateModified`.
- Los guards históricos proyectan únicamente los cambios exactos de `tests/fixtures/no-cards-source.json`; conservar pruebas negativas y comprobar el resto de cada página completa.

### Shared EN setup

- Phase 9 añade solo `/en/games/would-you-rather`: 71 ES + 17 EN = 88 rutas. Phase 9C empareja únicamente las rutas jugables Would You Rather y `/juegos/yo-prefiero` con alternates `es`/`en-US` y selectores recíprocos. La página ES de reglas conserva su canonical y queda fuera de esta relación. Inventario original Funny/Hard de 30 por deck; Mixed combina los 60 y es el valor inicial. Phase 9B.1 reutiliza las tarjetas de categoría de Truth or Dare. Barajar el pool activo y seleccionar 20 dilemas distintos por sesión. El voto ocurre en la mesa y el reducer solo registra el avance. El catálogo incluye los cinco juegos.
- Al consolidar setup, conservar la regla de gameplay de Truth or Dare para todos los estados fuera de setup: máximo 752 px, centrado y fondo sólido. Verificar elección, Truth, Dare y final además del formulario.
- King's Cup, Never Have I Ever y Most Likely To usan `GameSetup` para composición. King's Cup y Truth or Dare comparten `PlayerStepper` con botones de 48 px. Los campos pertenecen al juego. Conservar reducers, foco y artwork propios.

### Historical report guards
- Search Console puede devolver enlaces a secciones con fragmentos en page y query/page. Conservarlos en las observaciones y omitirlos al detectar canibalización entre documentos. Los diagnósticos de fallo identifican el informe y el motivo sin registrar filas ni errores privados.
- Generated SEO snapshots evolve through automated commits. Historical source guards must keep production sources pinned while explicitly checking the two report artifacts against a reviewed preflight commit. Never restore older reports or exclude their paths to satisfy a guard. Add negative mutation tests when updating this pin.

### Never Have I Ever EN
- En el catálogo EN, limitar cada artwork al área reservada y centrarlo; comprobar sus límites y la separación del título a 320 y 390 px. Las dimensiones intrínsecas de un SVG pueden exceder un wrapper móvil aunque no haya overflow horizontal.
- /en/games/never-have-i-ever: unpaired; 71 ES + 13 EN = 84 URLs.
- GameSetup sin PlayerCountField: 2–12 es orientación estática. Classic/Party: 60 declaraciones cada una; sesiones de 20, todos responden juntos.
- Filtrar antes de shuffle; reducer sin azar y avances con ID esperado. Skip cambia la declaración del grupo; pasar personalmente no requiere botón.
- Sin respuestas digitales, identidades, consumo registrado ni persistencia. No repetir dentro de sesión; se permiten repeticiones entre sesiones. Conservar variantes manuales en guías.

### EN participation decision guide
- `/en/blog/how-to-choose-a-drinking-game` añade una guía Server Component, `unpaired`: 71 ES + 14 EN = 85 URLs. Resuelve participación y encaje social, sin duplicar reglas ni crear `/en/guides` o navegación nueva.
- Solo home EN y hub EN reciben un párrafo de descubrimiento. Los guards revierten exclusivamente los snapshots completos de `tests/fixtures/choice-source.json` antes de los guards históricos y rechazan mutaciones adicionales.
- `decisionEditorial.datePublished` permanece null durante revisión local. Fijar la fecha real al integrar, sin backdating ni `dateModified` de build. BlogPosting y OG omiten la fecha hasta entonces.

### EN Guides directory
- `/en/guides` es un índice estático `page`, EN y `unpaired`: 71 ES + 15 EN = 86 rutas. Agrega tres guías permanentes y Halloween sin migrar URLs ni reescribir artículos.
- Header EN: Home, Games, Guides, About, Contact. Se conserva la ausencia actual de estado activo por ruta; no añadir una isla cliente solo para marcarlo. Los iconos decorativos se ocultan hasta 480 px para mantener las cinco etiquetas legibles.
- `tests/fixtures/guides-source.json` autoriza snapshots completos exactos antes de los guards históricos. No ignorar headers completos: comparar las 85 páginas anteriores retirando exclusivamente el enlace Guides y validar el resto del header.

### Navegación de artículos MDX
- Usar clases CSS estáticas para el margen de scroll de las anclas y verificar el HTML exportado: las expresiones JSX pueden omitirse. El índice también cambia la lectura estimada de su tarjeta en /blog; validar ese efecto derivado sin modificar el cálculo compartido ni ampliar excepciones históricas.

### Verdad o Reto ES
- Pasar cualquier tarjeta avanza al siguiente jugador sin beber, justificar la decisión ni confirmar cumplimiento. Comprobar preparación, revelación, retos, reglas enlazadas y descripciones públicas específicas cuando cambie esta mecánica.

- Al revisar recomendaciones de un juego, comprobar también sus enlaces de salida en el HTML exportado. Una tarjeta puede seguir exigiendo beber aunque el juego enlazado ya permita pasar.
- En las listas de preguntas, revisar por separado las instrucciones de cada nivel, los retos y las FAQ. Pasar termina el turno sin exigir otra acción. Los retos se pueden jugar sin usar cuentas, conversaciones ni fotos privadas.
- La Bomba conserva un temporizador por ronda. Identificar al portador al detonar, también tras varios pases, y comprobar quién abre la ronda siguiente.
- Al retirar una consecuencia de un juego, buscar referencias a su desenlace también en otros juegos y en el blog. Para Rey de la Copa, probar con un rey como carta inicial y comprobar el contador al volver a barajar.
- En guías de fiesta, revisar también la compra, el horario de cierre y las variantes que siguen entre partidas. Las puntuaciones y temporizadores deben terminar dentro de una ronda. Para una videollamada, indicar cómo jugar por voz o chat con la cámara apagada y cómo se controla la app desde un solo navegador.

- En el índice del blog, contrastar cada extracto MDX con las instrucciones del artículo. Una promesa de consumo o de revelar secretos aparece también en la tarjeta y en los metadatos derivados.
- Al verificar los destinos de Preguntas, leer también la descripción de `WebApplication` en el juego y en sus reglas. Revisar los enlaces a otros juegos que se muestran junto al anuncio manual.
