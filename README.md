# Listen to lessons for Moodle (local_escuchar)

Reads the lessons of a course (the *Page* activity) aloud with the voice of the browser itself.

*[En castellano, más abajo](#escuchar-las-lecciones-de-moodle).*

- Marks the paragraph being read and scrolls along. Click a paragraph to read from there.
- Speed and voice to choose, and it remembers where each person stopped.
- Keeps the picture of the lesson in view while listening, and offers the next lesson at the end.
- After a question it waits a few seconds before reading the answer.
- Uses the colours of the site, in light and in dark mode.
- Stores nothing on the server. Some browser voices work online: in that case the browser sends the text to the maker
  of the voice.

## Install

1. Copy this folder to `public/local/escuchar`. The folder must be called `escuchar`.
2. Go to *Site administration > Notifications*, or run `php admin/cli/upgrade.php`.
3. In *Site administration > Plugins > Local plugins > Listen to lessons*, type `all` or the ids of the courses.

It reads in the language of the course, or of the site if the course has none. Signs such as `=` or `×` are turned into
words only in Spanish. Tested on Moodle 5.2 with Boost.

## License

GNU GPL v3 or later, keeping the credits: see `LICENSE` and `NOTICE.md`. The logo is not under the GPL: all rights reserved.

---

# Escuchar las lecciones de Moodle

Lee en voz alta las lecciones de un curso (la actividad *Página*) con la voz del propio navegador.

- Señala el párrafo que va leyendo y mueve la página. Al pulsar un párrafo, lee desde ahí.
- Velocidad y voz a elegir, y recuerda por dónde iba cada persona.
- Tiene a la vista el dibujo de la lección mientras se escucha y, al final, ofrece la siguiente.
- Tras una pregunta espera unos segundos antes de leer la respuesta.
- Usa los colores del sitio, en modo claro y en oscuro.
- No guarda nada en el servidor. Algunas voces del navegador funcionan por internet: en ese caso, el navegador envía el
  texto al fabricante de la voz.

**Instalar:** copia esta carpeta en `public/local/escuchar` (tiene que llamarse `escuchar`), entra en *Administración del
sitio > Notificaciones* y, en *Extensiones > Extensiones locales > Escuchar las lecciones*, escribe `todos` o los números
de los cursos.

**Licencia:** GNU GPL v3 o posterior, conservando los créditos (`LICENSE` y `NOTICE.md`). El logotipo no entra en esa licencia: todos los derechos
reservados.