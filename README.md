# Calabozos y Lenguajes (Dungeons & Languages) — Edición Karol

RPG de aventura en pixel art para **aprender coreano o inglés**, dentro de una consola portátil rosa.
Se juega en el navegador, en el celu o en la compu.

## Cómo jugar

Abrí `index.html` con cualquier servidor estático:

```
python3 -m http.server 8000
```

y entrá a `http://localhost:8000`.

**Controles:** cruz o flechas para caminar · **A** (Z / Espacio) hablar y elegir · **B** (X) volver o usar el poder del guardián · **C** poder del guardián · **MENÚ** (Enter) · **SONIDO** (M).

## Qué hay en el juego

- **Dos idiomas para aprender:** coreano o inglés. Se elige al empezar y se cambia en el menú. Unas 170 palabras por idioma, con voz.
- **Zonas:** pueblo, bosque, lago, playa, cueva oscura y el cuarto de Karol.
- **27 guardianes** para atrapar respondiendo palabras. Uno te acompaña: sube de nivel, evoluciona y en las peleas usa su poder (curar, golpe doble, pista o escudo).
- **Mazmorras con puzzles:** piedras sobre botones, puertas de palabras con llave y piso de hielo. Cada una tiene monstruos del Olvido, un cofre grande y un líder de gimnasio al fondo.
- **Armas:** palito, espada, hacha, arco, varita, lanza, martillo y katana. Con las de filo se cortan arbustos.
- **Final:** el Espíritu del Olvido te quita el arma y solo te quedan tus guardianes.
- **Además:** lecciones diarias, repaso de palabras falladas, pesca, huerta, cofres con acertijos, tienda, mueblería, ropa para Karol, mascotas que escarban tesoros, máquina de cartas coleccionables, favores de los vecinos, logros, asistencia diaria y clima.

## Archivos

- `index.html` — la consola y la interfaz.
- `js/words.js` — palabras en coreano y en inglés.
- `js/data.js` — guardianes, gimnasios, tienda, armas, misiones, logros…
- `js/maps.js` — las zonas y mazmorras.
- `js/game.js` — el motor del juego.
- `js/gfx.js` — la capa de luz (WebGL): sombras, relieve, agua, brillo y color según la hora.
- `assets/` — dibujos, música y sonidos.

## Créditos
- Katana en grande y estilo de dibujo de las armas en grande: [dotta-experiments](https://github.com/aimrdy/dotta-experiments), de aimrdy, licencia MIT (ver `assets/cel/LICENSE-katana.txt`).
- Arte: packs Cute Fantasy, de Kenmi (kenmi-art.itch.io), con licencia comprada. Prohibido redistribuir los archivos.
- Voces grabadas con Supertonic 3, de Supertone Inc. (código MIT, modelo OpenRAIL-M).

Arte y música: [Ninja Adventure](https://pixel-boy.itch.io/ninja-adventure-asset-pack), de Pixel-boy y AAA, licencia CC0 (ver `assets/LICENSE-ninja-adventure.txt`).
Palabras basadas en los Pokoreano anteriores (`pokoreano` y `pokoreano3d`).
