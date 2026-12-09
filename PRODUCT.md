# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

BeberGames está pensado para grupos de amigos adultos que se reúnen en persona. El momento principal es una previa, una cena o una fiesta en la que alguien saca el móvil y propone jugar. También llega gente que prepara una reunión o busca las reglas de un juego concreto.

## Product Purpose

La prioridad es que el grupo empiece a jugar en el momento. Desde el móvil, quien propone el juego debe poder elegir uno que encaje con la mesa, explicar cómo se empieza y poner en marcha la primera ronda. El catálogo, los buscadores y las guías ayudan a descubrir los juegos. Una visita desde una guía también debe ofrecer un camino claro hacia la partida cuando exista una versión jugable.

## Positioning

BeberGames es un producto de entretenimiento gratuito que reúne juegos de fiesta en el navegador y reglas que se pueden consultar en la mesa. El grupo puede empezar sin cuenta ni descarga. Según el juego, la pantalla aporta una carta, una pregunta, un dilema o un turno. La conversación y las decisiones ocurren entre las personas presentes.

## Operating Context

El móvil suele compartirse, leerse en voz alta o pasarse de mano en mano. Puede haber poca luz y música alta. En cada ronda tiene que entenderse qué acaba de pasar y qué puede hacer el grupo a continuación. Las reglas completas deben seguir a mano para quien necesite resolver una duda.

## Capabilities and Constraints

- **Ediciones.** El español es la base de BeberGames, la edición más madura y, actualmente, la principal fuente de tráfico e ingresos. El inglés crece con adaptaciones para su mercado y tiene libertad para desarrollar un catálogo y una identidad visual propios. Ambas ediciones comparten la marca, el acceso inmediato al juego y la libertad de participación.
- **Alcance de los cambios.** Cualquier modificación de la edición española requiere autorización explícita. Esto incluye cambios compartidos que afecten a su presentación o comportamiento.
- **Método de diseño.** Se decide en cada proyecto. Para ajustes pequeños y funcionalidades concretas se prefiere trabajar directamente en código. Para un rediseño importante se exploran varias propuestas en prototipos interactivos independientes antes de modificar la implementación de producción.

## Brand Commitments

La marca se escribe **BeberGames**. La identidad debe ser divertida, juvenil, enérgica, reconocible y atractiva para un público adulto. Cada juego tiene personalidad propia. El color y la composición deben ayudar a reconocerlo y a encontrar la acción principal. Una interfaz genérica de SaaS desentona con el contexto de una fiesta.

En español, las preguntas y las reglas deben sonar naturales al leerlas en voz alta entre amigos. En inglés, el vocabulario, las referencias y las reglas se adaptan al público de esa edición.

## Product Principles

1. **Diseñar primero para el móvil.** Evaluar cada decisión desde la situación de quien sostiene el teléfono y tiene al grupo esperando.
2. **Dar prioridad al juego.** Al abrir una página jugable, debe ser fácil encontrar cómo empezar. Durante la partida, la carta, la pregunta o la decisión del turno merece la mayor atención.
3. **Reducir la densidad visual conservando el contenido SEO.** Ordenar reglas, ejemplos y preguntas frecuentes para poder consultarlos cuando hagan falta. Una explicación extensa puede seguir siendo accesible sin retrasar la primera ronda.
4. **Respetar la decisión de cada persona.** Beber alcohol es opcional. Se puede pasar, omitir una pregunta o dejar la partida sin penalización ni necesidad de justificarse. Las reglas, las guías y el juego deben comunicar la misma libertad.

## Accessibility & Inclusion

La claridad, la accesibilidad y el rendimiento forman parte de la experiencia de juego. El texto y los controles deben poder leerse y usarse en una pantalla pequeña. Mantener el foco visible, los controles etiquetados y un orden de navegación comprensible. Los cambios de turno deben entenderse con el sonido desactivado y con movimiento reducido. La presentación debe conservar una carga ágil en el móvil.

## Evidence on Hand

- Las páginas `/sobre-nosotros` y `/en/about` recogen el origen del proyecto, su contexto de uso y sus compromisos de participación.
- El catálogo y las rutas por idioma se pueden contrastar con `app/(spanish)/juegos/` y `lib/i18n/routes.ts`. Antes de describir una mecánica, comprobar la versión jugable en ese idioma.
- `docs/en-game-design-system.md` documenta los patrones aprobados para las páginas de juego inglesas. `AGENTS.md` recoge las restricciones de contenido, accesibilidad, aislamiento entre idiomas y exportación estática.
