# 🎬 rolagem-cinema

[![Rolagem Cinema](guia/assets/banner-es.jpg)](https://inematds.github.io/rolagem-cinema/guia/es/)

**🇧🇷 [Português](README.md) · 🇺🇸 [English](README.en.md) · 🇪🇸 [Español](README.es.md)**

🔧 **Construir desde cero:** [PLAYBOOK.md](PLAYBOOK.md) (en portugués). De la carpeta vacía al sitio verificado.

## Qué es

Un kit para crear **sitios en los que el desplazamiento es la película**. Al desplazarse por la página, el video avanza al mismo ritmo. La apertura gana profundidad con varias capas, algunas secciones quedan fijas mientras cambia su contenido, las franjas se desplazan en horizontal, las cortinas revelan contenido y el fondo cambia de color. Todo ello con HTML real por encima y una verificación automática que recorre la página entera en busca de fallos.

Incluye una **skill** para Claude Code y Codex (las instrucciones que sigue el agente) y un **motor** propio en JavaScript puro, sin dependencias. Quien tenga dudas puede elegir en un **menú** de estructuras, estilos, formatos y generadores. Quien ya sepa lo que quiere puede pedirlo directamente («sitio de producto, cine oscuro, video con Agnes»).

## Empieza aquí pegando este pedido en tu IA

Abre Claude Code o Codex en una carpeta vacía y pega lo siguiente.

```text
Lee el repositorio https://github.com/inematds/rolagem-cinema (el README y la carpeta skill/rolagem-cinema, empezando por SKILL.md) y sigue la skill rolagem-cinema para crear un sitio para mí. Respóndeme en español. Empieza con una conversación inicial: pregúntame de qué trata el sitio, a quién va dirigido, qué acción debe realizar la persona al final y qué momento debería recordar. Si te digo que no sé qué estilo quiero, muéstrame el menú (formatos, estructuras, estilos visuales y posibles fuentes de imágenes) y dime qué me sugieres y por qué, con palabras sencillas. No generes imágenes, no gastes créditos en ningún generador ni instales nada hasta que te dé el visto bueno. Al final, ejecuta la prueba en escritorio, en móvil y sin movimiento, muéstrame las hojas de contacto y dime qué quedó verificado y qué quedó pendiente.
```

## 📖 Guía de uso

Guía completa con página de presentación y pasos detallados en **https://inematds.github.io/rolagem-cinema/guia/es/**

<!-- VIDEO: el video explicativo del proyecto se insertará aquí cuando se publique -->

## Ejemplos listos para explorar

| Ejemplo | Estructura | Recursos multimedia | Abrir |
|---|---|---|---|
| **Pausa** | cartel tipográfico | solo texto | [exemplos/pausa](https://inematds.github.io/rolagem-cinema/exemplos/pausa/) |
| **Fecha Mês** | escenario dividido | interfaz funcional con datos de ejemplo | [exemplos/fecha-mes](https://inematds.github.io/rolagem-cinema/exemplos/fecha-mes/) |
| **Mata Funda** | película continua | imágenes de Codex, video de Agnes | [exemplos/mata-funda](https://inematds.github.io/rolagem-cinema/exemplos/mata-funda/) |
| **Ateliê Norte** | galería / catálogo | imágenes de Codex; hecho por un agente nuevo solo con el kit, como prueba | [exemplos/atelie-norte](https://inematds.github.io/rolagem-cinema/exemplos/atelie-norte/) |

Todos son marcas ficticias. Cada ejemplo tiene un efecto distintivo. En Pausa, el ruido se detiene cuando aparece la palabra. En Fecha Mês, el divisor sigue el desplazamiento y se puede arrastrar. En Mata Funda, el fruto se abre y se convierte en chocolate.

---

## Instalación técnica

Aquí encontrarás los componentes técnicos que usa la IA. Para montar el kit desde cero, paso a paso, consulta [PLAYBOOK.md](PLAYBOOK.md) (en portugués).

## El menú

| Menú | Opciones |
|---|---|
| **Estructuras** | película continua · editorial por capítulos · superficie viva · mundo continuo · cartel tipográfico · galería/catálogo · escenario dividido · montaje rítmico |
| **Formatos** | producto físico · app/software · servicio · manifiesto · portafolio · carta · historia de origen · viaje/proceso · evento · comparación · curso · página personal |
| **Estilos visuales** | cine oscuro · editorial claro · documental · luz dura · macro · arquitectónico · nocturno · dibujo técnico · sin imágenes |
| **Generadores** | solo código · tus fotos · Codex · Agnes · Seedance · Kling · Veo · otro (con el mismo contrato) |

Más detalles en [`skill/rolagem-cinema/cardapio/`](skill/rolagem-cinema/cardapio/).

## El proceso, de principio a fin

Quién interviene en cada paso — 🧠 tú conversando con el agente · ⚙️ script · 🤖 el agente por su cuenta

| # | Paso | Comando | Quién |
|---|---|---|---|
| 1 | Instalar la skill | copia `skill/rolagem-cinema/` a `~/.claude/skills/` (Claude Code) o `.agents/skills/` (Codex) | 🧠 |
| 2 | Instalar el verificador (una sola vez) | `cd skill/rolagem-cinema && npm install` | ⚙️ |
| 3 | Conversación inicial sobre el sitio, el público, la acción final y el momento que debe quedar en la memoria. Si hay dudas, el agente muestra el menú. | dile al agente «quiero un sitio con desplazamiento para …» o ejecuta `node scripts/escolher.mjs` | 🧠 |
| 4 | Recorrido, estructura, efecto distintivo, evolución emocional y guion de efectos | el agente los escribe en `BRIEF.md` y `plano.json` | 🤖 |
| 5 | Control de repetición (4 de 6 aspectos deben diferir de cada sitio anterior) | `node scripts/impressao.mjs --plano <site>/plano.json --registro impressoes.json` | ⚙️ |
| 6 | Imágenes y videos con el generador elegido | `codex-imagem.sh`, el generador que elijas o `foto-em-filme.sh`. Después, `codificar.sh` | 🤖 / ⚙️ |
| 7 | Página HTML que usa el motor | `index.html` + `motor/` | 🤖 |
| 8 | Verificación en escritorio, en móvil y sin movimiento | `node scripts/verificar.mjs --url … [--largura 390 --altura 844] [--sem-movimento]` | ⚙️ |
| 9 | Revisar la hoja de contacto y comprobar que el sitio transmite la emoción buscada | abrir `conferencia/*/folha.png` | 🧠 / 🤖 |
| 10 | Añadir el sitio al registro de control de repetición y publicarlo | `impressao.mjs --registrar` y luego subir la carpeta a cualquier servicio de alojamiento estático | 🧠 |

## Estructura del repositorio

```
skill/rolagem-cinema/
  SKILL.md                 el guion que sigue el agente
  cardapio/                estructuras, efectos, estilos, formatos, generadores (+ cardapio.json)
  regras/                  acabado y efecto emocional
  motor/rolagem.js|css     el motor (data-rc-*, variables --p --q --v)
  modelos/pagina.html      página de partida
  scripts/                 escolher, impressao, servir, verificar, codificar, codex-imagem, foto-em-filme
exemplos/                  pausa, fecha-mes, mata-funda (+ impressoes.json)
guia/                      guía de uso (PT/EN/ES)
PLAYBOOK.md                de la carpeta vacía al kit en funcionamiento (en portugués)
```

## Requisitos

- Node 18 o posterior.
- `ffmpeg` para video (`codificar.sh`, `foto-em-filme.sh`).
- Un navegador Chromium para el verificador (`npm install` instala el controlador. Si Chromium no está instalado, ejecuta `npx playwright-core install chromium`).
- El generador de imágenes o videos es opcional.

## Licencia

MIT. Creado por [INEMA.CLUB](https://inema.club).

## Aprendizaje continuo

Cuando un agente comete un error o recibe una corrección en este proyecto, la lección se añade en una línea al principio de [`LESSONS.md`](LESSONS.md) (en portugués). Los fallos se registran en [`FALHAS.md`](FALHAS.md) (en portugués).