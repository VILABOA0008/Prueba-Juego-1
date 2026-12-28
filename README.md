# Castillo: pruebas de estilo

Prueba visual para decidir el aspecto de un juego de **construir y defender un castillo** en pixel art isométrico. No es el juego (que se hará en Unity): sirve para ver, comparar y elegir.

**[Abrir la prueba](https://vilaboa0008.github.io/Prueba-Juego-1/)** (también funciona en el móvil)

![Castillo, estilo Medieval clásico con pixel art HD con luces](img/castillo-medieval-luces.png)

## Cómo verlo sin conexión

Descarga la carpeta y abre `index.html` con doble clic. No hay que instalar nada.

## Qué incluye

**3 vistas**

- **Combate:** el héroe defiende la puerta de una oleada. Se juega solo, pero también puedes manejar al héroe con clic o tocando la pantalla, o con WASD y espacio.
- **Castillo:** murallas, puerta, aldea y cuatro cultivos: trigo, zanahorias, calabazas y coles. Al pasar el ratón o tocar ves qué es cada cosa.
- **Tecnologías:** un árbol con 25 mejoras. Al investigarlas, crece una maqueta del castillo.

**8 estilos × 4 tipos de pixel art**

| | Qué decide | Opciones |
|---|---|---|
| **Estilo** | Arquitectura, vegetación, colores, menús y ambiente | Zomboid, Medieval clásico, Acogedor, Fantasía oscura, Retro extremo, Minimalista, HD moderno, Cómic |
| **Pixel art** | Resolución, contorno, tonos, luz y animación | Mini (16 px), Clásico 16 bits (32 px), Realista sucio (64 px), HD con luces (48 px) |

Se eligen por separado y se combinan: 32 mezclas. Además, cada estilo tiene su versión **original** y cada tipo de pixel art se puede ver **sin estilo**: 44 aspectos en total.

**Para elegir**

- 7 ambientes: día, atardecer, noche, lluvia, otoño, nieve y tinieblas.
- **Comparar** dos combinaciones lado a lado, o **ver todos** en una cuadrícula.
- Usar los colores de otro estilo.
- **Mi selección:** guarda lo que te guste, añade notas y copia un resumen para enviarlo. Se guarda solo en tu navegador.

La dirección de la página recuerda lo que estás viendo, así que puedes compartir el enlace de una combinación concreta.

| Acogedor + Mini | Acogedor + Realista sucio |
|---|---|
| ![](img/combate-acogedor-mini.png) | ![](img/combate-acogedor-realista.png) |

| Cómic + Clásico 16 bits | Fantasía oscura + HD con luces |
|---|---|
| ![](img/combate-comic-clasico.png) | ![](img/combate-oscura-luces.png) |

## Publicar cambios

La web se publica con GitHub Pages desde la rama `main`. Al subir un cambio a esa rama, se actualiza sola en un par de minutos.

## Cómo está hecho

HTML y JavaScript, sin librerías. No hay sprites dibujados a mano: cada objeto se modela con formas 3D simples y se convierte en pixel art. Por eso cada estilo cambia la resolución, el contorno y las proporciones, y no solo los colores.

| Archivo | Contenido |
|---|---|
| `js/estilos.js` | **Colores, proporciones y ajustes de cada estilo**, y cómo se cruzan con el pixel art. Lo primero que tocar para probar cambios |
| `js/figuras.js` | Personajes, poses y animales |
| `js/construcciones.js` | Murallas, casas, árboles, cultivos y objetos |
| `js/combate.js`, `castillo.js`, `tecnologias.js` | Las tres vistas |
| `js/motor.js`, `texturas.js`, `lienzo.js`, `mundo.js` | El motor de dibujo |
| `js/interfaz.js`, `iconos.js` | Menús e iconos del juego |
| `js/app.js`, `css/app.css` | La página |

Las imágenes de `img/` son fotos fijas. Si cambias un estilo, actualízalas con [Node.js](https://nodejs.org):

```
node herramientas/generar-imagenes.js
```
