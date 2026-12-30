<?php
// This file is part of local_escuchar, a plugin for Moodle - https://moodle.org/
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with this program.  If not, see <https://www.gnu.org/licenses/>.

/**
 * Loads the reader in the lessons.
 *
 * @package    local_escuchar
 * @copyright  2026 Impeesa Developers <https://github.com/Impeesa-Developers>
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

namespace local_escuchar;

/** Carga el lector en las lecciones (actividad «Página») de los cursos elegidos. */
class cabecera {
    /** Textos que usa escuchar.js. */
    private const TEXTOS = [
        'a_medias',
        'anterior',
        'anterior_largo',
        'barra',
        'desarrollado',
        'dibujo',
        'escuchar',
        'info',
        'ir_siguiente',
        'lenta',
        'muy_rapida',
        'normal',
        'parada',
        'pausa',
        'principio',
        'quitar_dibujo',
        'rapida',
        'seguir',
        'siguiente',
        'siguiente_largo',
        'sin_voz',
        'terminada',
        'velocidad',
        'voz',
        'voz_navegador',
        'voz_velocidad',
    ];

    public static function poner(\core\hook\output\before_standard_head_html_generation $hook): void {
        global $CFG, $PAGE;
        if (during_initial_install() || $PAGE->pagetype !== 'mod-page-view' || !$PAGE->cm) {
            return;
        }
        if (!self::activo((string) get_config('local_escuchar', 'cursos'), (int) $PAGE->course->id)) {
            return;
        }
        $v = (string) filemtime(dirname(__DIR__) . '/escuchar.js') . '-' . filemtime(dirname(__DIR__) . '/escuchar.css');
        $textos = [];
        foreach (self::TEXTOS as $texto) {
            $textos[$texto] = get_string('js_' . $texto, 'local_escuchar');
        }
        $datos = ['defer' => 'defer', 'data-leccion' => $PAGE->cm->id,
            'data-idioma' => $PAGE->course->lang ?: $CFG->lang, 'data-textos' => json_encode($textos),
            'src' => (new \moodle_url('/local/escuchar/escuchar.js', ['v' => $v]))->out(false)];
        if ($sig = self::siguiente($PAGE->cm)) {
            $datos['data-sig'] = $sig->url->out(false);
            $datos['data-sig-nombre'] = $sig->get_formatted_name(['escape' => false]);
        }
        $hook->add_html(\html_writer::empty_tag('link', ['rel' => 'stylesheet',
            'href' => (new \moodle_url('/local/escuchar/escuchar.css', ['v' => $v]))->out(false)])
            . \html_writer::tag('script', '', $datos));
    }

    /** El ajuste es «todos» o una lista de números de curso: «59, 60». */
    public static function activo(string $ajuste, int $curso): bool {
        return in_array(\core_text::strtolower(trim($ajuste)), ['todos', 'all'], true)
            || in_array((string) $curso, preg_split('/\D+/', $ajuste), true);
    }

    /** La lección que va detrás de esta en el curso, si la persona puede verla. */
    private static function siguiente(\core_course\cm_info $cm): ?\core_course\cm_info {
        $modinfo = $cm->get_modinfo();
        $pasada = false;
        foreach ($modinfo->get_sections() as $ids) {
            foreach ($ids as $id) {
                $otra = $modinfo->get_cm($id);
                if ($pasada && $otra->modname === 'page' && $otra->uservisible && $otra->url) {
                    return $otra;
                }
                $pasada = $pasada || (int) $id === (int) $cm->id;
            }
        }
        return null;
    }
}