# Musica Lab · Design System

**Regla:** toda pantalla nueva o cambio visual usa **solo** los tokens y componentes de `css/ds.css`. No se inventan colores, sombras, radios, tamaños de letra ni estilos de botón/card sueltos. Si algo no existe, se agrega primero al sistema (acá y en `ds.css`) y después se usa. Cambiar un componente lo cambia en todas las pantallas.

Muestrario en vivo: `#sistema` dentro de la app.

Estética: instrumento físico (Teenage Engineering / Nothing). Plástico con textura, teclas con relieve que se hunden, pantallas oscuras con matriz de puntos, acento naranja.

## 1. Tokens

| Grupo | Tokens |
|---|---|
| Color (semántico) | `--c-bg` `--c-surface` `--c-sunken` `--c-ink` `--c-mute` `--c-line` `--c-accent` (#ff5a1f) `--c-on-accent` `--c-ok` `--c-bad` `--c-warn` |
| Color de ruta | `--c-theory` `--c-acoustic` `--c-guitar` `--c-piano` `--c-comp` (solo vía `--tc`, para identificar la ruta) |
| Pantalla | `--screen` `--screen-ink` `--screen-mute` |
| Espaciado | `--sp-1`…`--sp-7` = 4 8 12 16 24 32 48 px |
| Radios | `--r-sm` 8 · `--r-md` 12 · `--r-lg` 20 · `--r-pill` |
| Tipografía | `--f-display` Sora (títulos) · `--f-body` Inter · `--f-mono` Space Mono (etiquetas) · `--f-dot` Doto (números en pantalla) |
| Tamaños | `--t-xs` 12 · `--t-sm` 14 · `--t-md` 16 · `--t-lg` 20 · `--t-xl` · `--t-2xl` |
| Sombras | `--sh-raised` (tecla) · `--sh-pressed` (tecla hundida) · `--sh-panel` (card) · `--sh-sunken` (hueco) · `--sh-accent` / `--sh-accent-pressed` (primary) |
| Líneas | `--hairline` (separador fino) · `--rule` (línea fuerte de tabla) |

Modo claro y oscuro: mismos tokens, otra paleta (`:root[data-theme=dark]`).

## 2. Componentes

### Botón — `.btn` (un solo componente)
| Estado | Clase | Se ve |
|---|---|---|
| Secundario (default) | `.btn` | tecla clara con relieve |
| Primary | `.btn.primary` | tecla naranja; **una por pantalla** (la acción principal) |
| Activo / seleccionado | `.on` o `aria-pressed="true"` | tecla hundida, pantalla oscura, texto naranja + LED |
| Deshabilitado | `disabled` | plano, 40 % de opacidad |
| Fantasma | `.btn.ghost` | solo texto (acciones terciarias: Saltar, Volver) |
| Peligro | `.btn.danger` | borrar datos |
| Tamaños | `.sm` · `.lg` | |

Al tocar, todos se hunden igual (`:active`). Los grupos de selección (`.segmented`, raíces, tipos, tonos) usan el mismo estado activo. Botón de ícono: `.icon-btn`. Estado chico: `.pill`.

### Card — `.card` (un solo estilo)
Panel con relieve (`--sh-panel`, `--r-lg`, LED de esquina). Variante de layout: `.quick-card` (card-enlace con título, texto y →). No hay otras cards.

### Pantalla — `.screen`
Display oscuro para datos vivos: "Seguí donde quedaste", puntaje, BPM, afinador, pregunta del gimnasio, compases de la base.

### Progreso
`.bar` (continua, XP) · `.seg-bar` (una celda por lección) · `.mini-bar` (mejor puntaje).

### Etiqueta — `.tag` / `.tag--accent`; estrellas `.stars3`.

### Desplegable — `<details class="disclosure">`
Todo lo secundario va acá (ayuda, ajustes, "Para saber más", listas largas). Un `<small>` en el summary muestra el conteo.

### Listas
`.lessons` + `.lesson` (fila editorial, `.next` resaltada) · `.trow` (ruta con barra) · tiles `.track` en grilla con líneas finas.

### Otros
Campos (`select`, fader `input[type=range]`, `.wx-chk`) · `.opt` (respuesta grande con LED verde/rojo) · `.fb.ok/.bad`, toast, aviso de actualización · `.goal` ("Vas a poder").

## 3. Reglas de uso
1. Una acción primary por pantalla. Lo demás, secundario o fantasma.
2. Lo que no es indispensable va en un `.disclosure`.
3. Toda ruta/lección muestra su progreso (`.seg-bar`).
4. Áreas táctiles de al menos 44 px (iPad 11" horizontal es el dispositivo principal).
5. Solo naranja como acento. Los colores de ruta solo identifican la ruta.
6. Nada de estilos inline de color/sombra en JS; si hace falta, se crea un token o componente.
