// This file is part of local_escuchar, a plugin for Moodle - https://moodle.org/
//
// This program is free software: you can redistribute it and/or modify it under the terms of the GNU General Public
// License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later
// version. See LICENSE and NOTICE.md.

/**
 * Lee en voz alta las lecciones (actividad «Página») con la voz del propio navegador.
 *
 * @copyright  2026 Impeesa Developers <https://github.com/Impeesa-Developers>
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
(() => {
const yo = document.currentScript, caja = document.querySelector('[role="main"] .generalbox');
if (!caja) return;
const T9 = JSON.parse(yo.dataset.textos), IDIOMA = (yo.dataset.idioma || 'en').slice(0, 2);
const S = window.speechSynthesis, sitio = 'sitio-' + yo.dataset.leccion;
const guarda = (k, v) => { try { localStorage.setItem('escuchar-' + k, v); } catch (e) { /* sin memoria */ } };
const lee = k => { try { return localStorage.getItem('escuchar-' + k); } catch (e) { return null; } };

const barra = document.createElement('section');
barra.id = 'esc-barra';
barra.setAttribute('aria-label', T9.barra);
const boton = (id, clase, dentro, mas = '') => `<button type="button" id="esc-${id}" class="btn btn-${clase}" ${mas}>${dentro}</button>`;
barra.innerHTML = `<div class="esc-fila">${boton('play', 'primary', '')}
${boton('atras', 'secondary', '◀︎<span></span>')}${boton('sig', 'secondary', '<span></span>▶︎')}
${boton('ver', 'secondary', '', 'aria-pressed="false" hidden')}${boton('mas', 'secondary', '', 'aria-expanded="false" aria-controls="esc-ajustes"')}
${boton('info', 'link', '<i class="icon fa fa-circle-info m-0" aria-hidden="true"></i>', 'aria-expanded="false" aria-controls="esc-creditos"')}</div>
<div class="esc-fila" id="esc-ajustes" hidden><label><span></span> <select id="esc-vel" class="form-select"><option value="0.8"></option><option value="1" selected></option><option value="1.2"></option><option value="1.45"></option></select></label>
<label><span></span> <select id="esc-voz" class="form-select"></select></label>${boton('ini', 'secondary', '')}</div>
<p id="esc-creditos" hidden></p><div id="esc-linea"><i></i></div><p id="esc-estado" role="status"></p>`;
caja.before(barra);
const $ = i => document.getElementById('esc-' + i);
// Los textos, siempre como texto y nunca como HTML.
$('atras').querySelector('span').textContent = ' ' + T9.anterior;
$('sig').querySelector('span').textContent = T9.siguiente + ' ';
$('atras').setAttribute('aria-label', T9.anterior_largo);
$('sig').setAttribute('aria-label', T9.siguiente_largo);
$('ver').textContent = T9.dibujo;
$('mas').textContent = T9.voz_velocidad;
$('ini').textContent = T9.principio;
$('info').title = T9.info;
$('info').setAttribute('aria-label', T9.info);
[T9.velocidad, T9.voz].forEach((t, i) => { $('ajustes').querySelectorAll('label > span')[i].textContent = t; });
[T9.lenta, T9.normal, T9.rapida, T9.muy_rapida].forEach((t, i) => { $('vel').options[i].textContent = t; });
$('creditos').append(T9.desarrollado + ' ');
[['Impeesa Developers', 'https://github.com/Impeesa-Developers'], ['GitHub', 'https://github.com/Impeesa-Developers/moodle-local_reader']].forEach(([t, u], i) => {
    const e = document.createElement('a');
    e.href = u; e.textContent = t; e.target = '_blank'; e.rel = 'noopener';
    $('creditos').append(i ? ' · ' : '', e);
});

// Lo que se dice en voz alta: en castellano, los signos con palabras.
const dicho = t => IDIOMA !== 'es' ? t.replace(/\s+/g, ' ').trim() : t.replace(/\s+/g, ' ').replace(/\*#06#/g, 'asterisco, almohadilla, cero, seis, almohadilla').replace(/https?:\/\//g, '')
    .replace(/(^|[\s«(])\/(\d+)/g, '$1barra $2').replace(/_+/g, ' ').replace(/ ?× ?/g, ' por ').replace(/ ?÷ ?/g, ' entre ').replace(/ ?= ?/g, ' igual a ')
    .replace(/\^/g, ' elevado a ').replace(/−\s?/g, ' menos ').replace(/ \+ /g, ' más ').replace(/ ?→ ?/g, ', ')
    .replace(/[«»()]/g, m => m === '(' || m === ')' ? ', ' : '').replace(/ ,/g, ',').replace(/,\s*([.,;:!?])/g, '$1').replace(/^[\s,]+/, '').trim();

// Trozos cortos: algunas voces se cortan con los textos largos.
function trozos(t) {
    const o = [];
    let a = '';
    for (const f of dicho(t).split(/(?<=[.!?:;])\s+/).flatMap(f => f.length > 160 ? f.split(/(?<=,)\s+/) : [f])) {
        if (a && (a + ' ' + f).length > 160) { o.push(a); a = f; } else a = a ? a + ' ' + f : f;
    }
    if (a) o.push(a);
    return o;
}
// El texto propio de cada pieza; lo que lleva dentro y se lee aparte (listas, párrafos) no se repite.
const texto = e => e.tagName === 'TR' ? [...e.cells].map(c => c.textContent.trim()).filter(Boolean).join(', ') + '.'
    : [...e.childNodes].filter(x => x.nodeType !== 8 && !/^(UL|OL|P|TABLE|DIV|DETAILS|FIGURE|BLOCKQUOTE|H[1-6]|SCRIPT|STYLE)$/.test(x.nodeName)).map(x => x.nodeName === 'BR' ? ' ' : x.textContent).join('');

const U = [...caja.querySelectorAll('h2,h3,h4,h5,h6,p,li,tr,summary,dt,dd,blockquote')].filter(e => texto(e).trim()
    && !e.closest('figure') && !(e.tagName !== 'TR' && e.closest('tr'))
    && !(/^H/.test(e.tagName) && e.nextElementSibling && e.nextElementSibling.tagName === 'FIGURE'));
if (!U.length) { barra.remove(); return; }
U.forEach(e => e.classList.add('esc-u'));

let n = Math.min(Math.max(0, parseInt(lee(sitio), 10) || 0), U.length - 1);
let leyendo = false, turno = 0, actual = null, voces = [], reloj = 0;

function pinta(marca = true, mover = true) {
    U.forEach((e, i) => e.classList.toggle('esc-ya', marca && i === n));
    const e = U[n];
    if (marca) {
        const d = e.closest('details');
        if (d && e.tagName !== 'SUMMARY') d.open = true;
        const r = e.getBoundingClientRect(), arriba = barra.getBoundingClientRect().bottom + 12;
        if (mover && (r.top < arriba || r.bottom > innerHeight - 40)) {
            e.style.scrollMarginTop = barra.offsetHeight + 100 + 'px';
            e.scrollIntoView({block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
        }
    }
    $('linea').firstChild.style.width = (U.length > 1 ? n / (U.length - 1) * 100 : 0) + '%';
    $('play').textContent = leyendo ? '⏸︎ ' + T9.pausa : '▶︎ ' + (n > 0 ? T9.seguir : T9.escuchar);
}
function calla() { turno++; clearTimeout(reloj); if (S) S.cancel(); }
function para() { leyendo = false; calla(); pinta(); }
function habla() {
    calla();
    const mio = turno, e = U[n], T = trozos(texto(e));
    let k = 0;
    leyendo = true;
    caja.classList.add('esc-activo');
    $('estado').textContent = '';
    guarda(sitio, n);
    pinta();
    const fin = () => {
        if (n < U.length - 1) {
            n++;
            // Tras una pregunta, un rato para pensarla antes de leer la respuesta.
            reloj = setTimeout(() => mio === turno && habla(), e.tagName === 'SUMMARY' ? 4000 : /^H/.test(e.tagName) ? 450 : 180);
            return;
        }
        leyendo = false; n = 0; guarda(sitio, 0); pinta(false);
        $('estado').textContent = T9.terminada + ' ';
        if (yo.dataset.sig) {
            const a = document.createElement('a');
            a.href = yo.dataset.sig; a.textContent = T9.ir_siguiente + ' ' + yo.dataset.sigNombre;
            $('estado').append(a);
        }
    };
    const uno = () => {
        if (mio !== turno) return;
        clearTimeout(reloj);
        if (k >= T.length) { fin(); return; }
        let hecho = false;
        const u = actual = new SpeechSynthesisUtterance(T[k++]), v = voces.find(v => v.voiceURI === $('voz').value);
        if (v) u.voice = v;
        u.lang = v ? v.lang : IDIOMA === 'es' ? 'es-ES' : IDIOMA;
        u.rate = +$('vel').value;
        u.onend = () => { if (!hecho) { hecho = true; uno(); } };
        u.onerror = x => {
            if (mio !== turno || hecho) return;
            para();
            $('estado').textContent = T9.parada + ' (' + x.error + ')';
        };
        S.speak(u);
        // Si la voz se queda colgada, se pasa al trozo siguiente.
        reloj = setTimeout(() => { if (mio === turno && !hecho) { hecho = true; S.cancel(); uno(); } }, 30000);
    };
    reloj = setTimeout(uno, 60);
}
function ve(i) { n = Math.max(0, Math.min(U.length - 1, i)); if (leyendo) habla(); else { guarda(sitio, n); pinta(); } }
function lasVoces() {
    const es = v => IDIOMA === 'es' ? /ES$/i.test(v.lang) : v.lang.toLowerCase() === navigator.language.toLowerCase(), buena = v => /natural|google/i.test(v.name), q = $('voz').value || lee('voz');
    voces = S.getVoices().filter(v => v.lang.slice(0, 2).toLowerCase() === IDIOMA).sort((a, b) => es(b) - es(a) || buena(b) - buena(a));
    $('voz').innerHTML = '';
    voces.forEach(v => $('voz').add(new Option(v.name.replace(/^Microsoft /, '').replace(/ - .*/, '') + (es(v) ? '' : ' (' + v.lang + ')'), v.voiceURI)));
    if (voces.some(v => v.voiceURI === q)) $('voz').value = q;
    if (!voces.length) $('voz').add(new Option(T9.voz_navegador, ''));
}

$('play').addEventListener('click', () => leyendo ? para() : habla());

// El dibujo de la lección, en un recuadro para tenerlo a la vista mientras se escucha.
const figura = caja.querySelector('figure');
if (figura) {
    const d = document.createElement('div');
    d.id = 'esc-dibujo'; d.hidden = true;
    const f = figura.cloneNode(true);
    f.querySelectorAll('figcaption').forEach(x => x.remove());
    d.append(f); document.body.append(d);
    $('ver').hidden = false;
    const pon = si => { d.hidden = !si; $('ver').setAttribute('aria-pressed', si); $('ver').textContent = si ? T9.quitar_dibujo : T9.dibujo; };
    $('ver').onclick = () => { pon(d.hidden); guarda('dibujo', d.hidden ? 0 : 1); };
    const hueco = () => document.documentElement.clientWidth - caja.getBoundingClientRect().right;
    // Se abre solo si cabe al lado sin tapar el texto.
    $('play').addEventListener('click', () => { if (leyendo && d.hidden && lee('dibujo') !== '0' && hueco() > 230) { d.style.width = Math.min(290, hueco() - 30) + 'px'; pon(true); } });
}

$('atras').onclick = () => ve(n - 1);
$('sig').onclick = () => ve(n + 1);
$('ini').onclick = () => { n = 0; habla(); };
$('mas').onclick = () => { const a = $('ajustes'); a.hidden = !a.hidden; $('mas').setAttribute('aria-expanded', !a.hidden); };
$('info').onclick = () => { const c = $('creditos'); c.hidden = !c.hidden; $('info').setAttribute('aria-expanded', !c.hidden); };
$('vel').onchange = () => { guarda('vel', $('vel').value); if (leyendo) habla(); };
$('voz').onchange = () => { guarda('voz', $('voz').value); if (leyendo) habla(); };
// Una vez en marcha, pulsar un párrafo lee desde ahí.
caja.addEventListener('click', e => {
    const u = e.target.closest('.esc-u');
    if (!u || !caja.classList.contains('esc-activo') || u.tagName === 'SUMMARY' || e.target.closest('a,button,input') || String(getSelection())) return;
    n = U.indexOf(u); habla();
});
addEventListener('pagehide', calla);
if (lee('vel')) $('vel').value = lee('vel');
if (S && window.SpeechSynthesisUtterance) {
    lasVoces();
    S.onvoiceschanged = lasVoces;
    pinta(false);
    if (n > 0) $('estado').textContent = T9.a_medias;
} else {
    barra.querySelectorAll('button,select').forEach(x => { x.disabled = true; });
    $('estado').textContent = T9.sin_voz;
}
})();