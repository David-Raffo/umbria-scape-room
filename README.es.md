<div align="center">

# Umbría

[English](README.md) · **Español**

**Un escape room en 3D y primera persona que se juega en el navegador.**
Una carta le pide a Nuria que restaure la maqueta de un hotel de montaña cerrado desde 1958. Tiene que ser esta noche, y la maqueta es algo más que una maqueta.

### [▶ Juega en umbria.raffo.dev](https://umbria.raffo.dev)

![Three.js](https://img.shields.io/badge/Three.js-r170-000000?logo=threedotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/Vanilla%20JS-sin%20compilaci%C3%B3n-F7DF1E?logo=javascript&logoColor=black)
![WebGL2](https://img.shields.io/badge/WebGL-2-990000?logo=webgl&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-listo-2496ED?logo=docker&logoColor=white)
[![CI](https://github.com/David-Raffo/umbria-scape-room/actions/workflows/ci.yml/badge.svg)](https://github.com/David-Raffo/umbria-scape-room/actions/workflows/ci.yml)
![Licencia](https://img.shields.io/badge/licencia-MIT-blue)

<img alt="Pantalla de inicio de Umbría" src="docs/capturas/inicio.jpg" width="100%">

</div>

---

> [!NOTE]
> Esta página no tiene spoilers. Las soluciones, la historia y las notas de diseño están en [docs/SPOILERS.md](docs/SPOILERS.md), y también en el código y en las pruebas. Termina el juego antes de abrirlos.

## Descripción general

Eres Nuria y restauras maquetas. Recorres el Gran Hotel La Umbría, lees lo que dejó su gente y averiguas qué pasó allí una noche de invierno. Es un juego más largo y más difícil que [Albor](https://github.com/David-Raffo/albor-scape-room): tres actos, diez salas, diecisiete puzles y dos finales. Calcula una hora la primera vez, de un tirón o en varios ratos.

No hay nada que instalar ni que descargar. Todas las texturas, los modelos y los sonidos se generan con código al cargar la página. Hasta las fotografías que encuentras se hacen dentro del juego mientras arranca.

> Se juega en ordenador con teclado y ratón, en móvil y tablet con controles táctiles, o con mando.

## Funcionalidades

- **Una maqueta que mueve el edificio.** Lo que haces en el hotel pequeño pasa en el grande, y en cada acto se usa de una forma nueva.
- **Puzles para pensar.** La información está repartida por las salas, y hay que encontrarla, entenderla y aplicarla. El juego nunca te da la respuesta.
- **Dos o tres puzles abiertos a la vez**, para dejar uno y volver luego.
- **Una historia contada por su gente**: un conserje, una cocinera, un ascensorista, un arquitecto y alguno más, cada uno con su manera de hablar.
- **Cuaderno** que guarda todos los papeles, dibujos y fotografías.
- **Pistas en tres pasos**, de un empujón a la solución, y solo si las pides.
- **Guardado automático** en el navegador, con un resumen corto de lo que sabes al volver.
- **Ayuda ajustable**: señalar lo que se puede usar siempre, solo si lo pides o nunca.
- **Nada depende solo del color o del sonido**: cada pista se puede leer de otra forma.
- **Controles táctiles** en móvil y tablet, y **mando** en ordenador y Android con los nombres de los botones de Xbox, PlayStation o Nintendo.

<table>
  <tr>
    <td width="50%"><img src="docs/capturas/vestibulo.jpg" alt="El vestíbulo"><p align="center"><sub>El vestíbulo</sub></p></td>
    <td width="50%"><img src="docs/capturas/maqueta.jpg" alt="La maqueta"><p align="center"><sub>La maqueta</sub></p></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/capturas/salon.jpg" alt="El salón de baile"><p align="center"><sub>El salón de baile</sub></p></td>
    <td width="50%"><img src="docs/capturas/cocina.jpg" alt="La cocina"><p align="center"><sub>La cocina</sub></p></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/capturas/planta.jpg" alt="La primera planta"><p align="center"><sub>La primera planta</sub></p></td>
    <td width="50%"><img src="docs/capturas/cuaderno.jpg" alt="El cuaderno"><p align="center"><sub>El cuaderno</sub></p></td>
  </tr>
</table>

## Controles

| Tecla | Acción |
|---|---|
| <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> | Caminar (<kbd>Mayús</kbd> para ir más rápido) |
| Ratón | Mirar alrededor |
| Clic o <kbd>E</kbd> | Usar lo que tienes en el centro de la pantalla |
| Clic en una pieza y luego en un sitio | Coger la pieza y ponerla ahí |
| <kbd>Espacio</kbd> | Mantener para ver todo lo que se puede usar |
| Clic derecho o <kbd>Q</kbd> | Alejarte de un mecanismo |
| <kbd>R</kbd> | Recolocar los muebles del salón (en la maqueta) |
| <kbd>F</kbd> | Cuaderno |
| <kbd>H</kbd> | Pistas |
| <kbd>Esc</kbd> | Pausa y ajustes |

### En móvil o tablet

<img src="docs/capturas/movil.jpg" alt="Controles táctiles en un móvil" width="100%">

| Gesto | Acción |
|---|---|
| Pulgar izquierdo | Caminar. Cuanto más lejos lo arrastres, más rápido |
| Pulgar derecho | Mirar alrededor |
| Un toque | Usar lo que tocas, si estás cerca |
| Tocar una pieza y luego un sitio | Coger la pieza y ponerla ahí |
| Deslizar sobre una rueda o un mueble | Girarla o empujarlo |
| Botones de arriba | Señalar objetos, cuaderno, pistas y pausa |

Es mejor jugar en horizontal. En Android el juego se pone a pantalla completa al girar el móvil; en iPhone, añádelo a la pantalla de inicio para jugar sin las barras del navegador.

### Con mando

| Botón | Acción |
| --- | --- |
| Stick izquierdo | Caminar; a fondo, más rápido |
| Stick derecho | Mirar |
| A / ✕ | Usar |
| B / ○ | Volver o cerrar |
| Y / △ | Mantener para ver todo lo que se puede usar. En la maqueta del salón, recolocar los muebles |
| X / □ | Cuaderno |
| LB RB / L1 R1 | Pestañas y, en los puzles, pieza anterior o siguiente |
| Vista / Create | Pistas |
| Menú / Options | Pausa |
| Cruceta | Elegir pieza, girar ruedas y empujar muebles |

## Cómo funciona

**Todo es procedural.** El papel pintado, el parqué, el mármol y el latón se pintan al cargar, a partir de motivos y capas de ruido. Los muebles, las lámparas y las personas se construyen con primitivas, extrusiones y piezas torneadas. La música y los efectos se sintetizan con la Web Audio API.

**Los mismos muebles en dos tamaños.** La maqueta y el hotel comparten el código que los construye y el estado de la partida. Un aparador de la maqueta es el de verdad a una vigésima parte, así que siempre coinciden.

**Fotografías hechas al arrancar.** Antes de la pantalla de inicio, el juego prepara la escena, coloca a la gente, hace cada foto con su propia cámara y la revela con grano, tono y viñeta.

**Pensado para ir fluido.** Cada sala se fusiona en unas pocas mallas, una por material, y solo se dibuja lo que se ve desde donde estás. Seis luces se reparten entre las lámparas más cercanas con un fundido. Si bajan los fotogramas, el juego reduce primero la resolución y después la calidad.

**Puzles comprobados.** Las reglas están en `logic.js`, separadas de los gráficos. `tests/puzles.mjs` recorre todas las combinaciones y demuestra que cada cerradura tiene una sola respuesta. `tests/partida.mjs` juega la partida entera en un navegador real, con teclado, táctil o mando, desde la primera carta hasta el final.

## Empezar

```bash
git clone https://github.com/David-Raffo/umbria-scape-room.git
cd umbria-scape-room
cp .env.example .env
docker compose up -d --build
```

Abre <http://localhost:8080>.

No hay paso de compilación. Sin Docker sirve cualquier servidor de archivos estáticos:

```bash
python3 -m http.server 8080 -d public
```

| Variable | Por defecto | Descripción |
|---|---|---|
| `BIND` | `127.0.0.1` | Interfaz en la que se publica el contenedor. |
| `PORT` | `8080` | Puerto publicado. |

El contenedor solo sirve archivos estáticos, corre sin root y con el sistema de archivos en solo lectura, y está pensado para ir detrás de un proxy inverso con TLS.

## Pruebas

```bash
npm install
npx playwright install chromium
npm test
npm run test:partida
npm run test:movil
npm run test:mando
```

Con `FINAL=aquella` se juega el otro final, y con `CAPTURAS=/una/carpeta` se guarda una captura de cada paso.

## Estructura del proyecto

```
umbria-scape-room/
├── public/
│   ├── index.html     # Interfaz, menús y estilos
│   ├── main.js        # Motor, controles, cuaderno, pistas y final
│   ├── logic.js       # Reglas de los puzles, sin gráficos
│   ├── puzles.js      # Puzles conectados a la escena
│   ├── text.js        # Historia, papeles, pensamientos y pistas
│   ├── estado.js      # Estado de la partida y guardado
│   ├── level.js       # Constructor de salas, colisiones y luces
│   ├── planta0.js     # Planta baja
│   ├── planta1.js     # Primera planta
│   ├── planta3.js     # Tercera planta
│   ├── muebles.js     # Muebles, personas y dibujos
│   ├── fotos.js       # Fotografías y papeles ilustrados
│   ├── mats.js        # Materiales
│   ├── util.js        # Texturas y geometría
│   ├── audio.js       # Música y efectos sintetizados
│   ├── touch.js       # Controles táctiles
│   ├── pad.js         # Mando
│   ├── fuentes/       # Alegreya, Caveat, Marcellus (OFL)
│   └── vendor/three/  # Three.js r170 (MIT)
├── tests/
│   ├── puzles.mjs     # Comprobador de puzles
│   ├── partida.mjs    # Partida completa
│   └── navegador.mjs  # Navegador que usa la partida
├── docs/
│   ├── capturas/
│   └── SPOILERS.md    # Diseño, soluciones e historia
├── nginx.conf
├── Dockerfile
└── docker-compose.yml
```

## Contribuir

Las contribuciones son bienvenidas. Lee [CONTRIBUTING.md](CONTRIBUTING.md) antes de abrir un pull request y avisa de los problemas de seguridad como se explica en [SECURITY.md](SECURITY.md). Las notas de cada versión están en [CHANGELOG.md](CHANGELOG.md).

## Licencia

Publicado con la [licencia MIT](LICENSE).
Incluye [Three.js](https://github.com/mrdoob/three.js) (MIT) y las tipografías Alegreya, Caveat y Marcellus (SIL Open Font License).

<div align="center"><sub>Hecho por <a href="https://github.com/David-Raffo">David Raffo</a></sub></div>
