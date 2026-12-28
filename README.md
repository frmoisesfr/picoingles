<img src="iconos/logo.svg" width="110" alt="Logotipo de Pico Inglés">

# Pico Inglés

App gratuita para aprender inglés con pictogramas y audio, con el español como apoyo. Está pensada para niños pequeños, también para quienes todavía no leen, y para usarse en móvil y tableta.

**Abrir la app:** https://frmoisesfr.github.io/picoingles/

## Qué incluye

- 150 palabras en 9 temas: cuerpo humano, colegio y clase, comida, animales terrestres, animales acuáticos, colores, emociones, juego y favoritos.
- Tres pasos siempre iguales: **Escucha**, **Encuentra** y **Dilo**. Sin cronómetro ni penalización por error.
- **Frases:** el niño une pictogramas para decir lo que quiere, como "I want" + "water". Tiene 8 comienzos y casi 350 frases, sin puntuación.
- Un tablero **Hablar** con 12 frases útiles de clase.
- Ajustes del docente, con 4 perfiles sin nombres. Se abren manteniendo pulsada la rueda dos segundos.
- **Premios:** cada grupo tiene 3 estrellas y cada 12 estrellas Pico gana una pluma. Nada se pierde y se pueden desactivar.
- **Repaso:** vuelven antes las palabras que más cuestan.
- **Dificultad automática:** entre 2 y 4 opciones según los aciertos. Solo cambia entre partidas.
- Los ajustes y el progreso se guardan solo en el dispositivo.
- Funciona sin conexión después de abrirla una vez.

## Instalarla en la pantalla de inicio

- **iPhone y iPad:** ábrela en Safari, pulsa Compartir y después "Añadir a pantalla de inicio".
- **Android:** ábrela en Chrome, abre el menú y elige "Instalar app" o "Añadir a pantalla de inicio".

La voz inglesa está grabada dentro de la app, con acento americano. En los ajustes se puede cambiar al británico, que también cambia palabras como "cookie" por "biscuit". El apoyo en español usa la voz del dispositivo.

## Añadir palabras

1. Busca el pictograma en [ARASAAC](https://arasaac.org) y copia su número.
2. Añade una línea al tema en `js/contenido.js`, en inglés americano. Si en británico se dice de otra forma, añádelo también a `BRIT`.
3. Ejecuta `python3 herramientas/pictos.py` para descargar el pictograma (necesita Python con Pillow).
4. Graba los audios nuevos con `herramientas/voces.py`, que explica cómo al principio del archivo. Hasta entonces, esa palabra suena con la voz del dispositivo.

`python3 herramientas/archivo_unico.py salida.html` genera la app en un solo archivo.

## Créditos y licencias

- **Pictogramas:** autor Sergio Palao. Procedencia: [ARASAAC](https://arasaac.org). Licencia: [CC BY-NC-SA](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es). Propiedad: Gobierno de Aragón. Redimensionados y convertidos a WebP. No se permite su uso comercial.
- **Voz inglesa:** generada con [Kokoro](https://github.com/hexgrad/kokoro), modelo abierto con licencia Apache 2.0.
- **Letra:** Andika, de SIL International, con licencia [OFL](fuentes/OFL.txt).
