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
 * Settings.
 *
 * @package    local_escuchar
 * @copyright  2026 Impeesa Developers <https://github.com/Impeesa-Developers>
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

defined('MOODLE_INTERNAL') || die();

if ($hassiteconfig) {
    $settings = new admin_settingpage('local_escuchar', get_string('pluginname', 'local_escuchar'));

    if ($ADMIN->fulltree) {
        $logo = \core\output\html_writer::empty_tag('img', [
            'src' => (new \core\url('/local/escuchar/pix/impeesa.png'))->out(false),
            'alt' => 'Impeesa Developers', 'width' => 48, 'height' => 48, 'class' => 'me-3',
        ]);
        $settings->add(new admin_setting_heading('local_escuchar/creditos', '',
            \core\output\html_writer::div($logo . \core\output\html_writer::div(get_string('creditos', 'local_escuchar')),
                'd-flex align-items-center')));
        $settings->add(new admin_setting_configtext('local_escuchar/cursos',
            get_string('cursos', 'local_escuchar'), get_string('cursos_desc', 'local_escuchar'), '', PARAM_TEXT));
    }

    $ADMIN->add('localplugins', $settings);
}
