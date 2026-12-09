/* Encuesta Órbita · piloto UA
 * Las respuestas se cifran aquí, en el navegador, con la clave pública del equipo
 * (RSA-OAEP 3072 + AES-GCM 256). El servidor solo recibe texto cifrado.
 */
(() => {
  'use strict';

  const VERSION = 1;
  const CLAVE_ENVIADA = 'orbita-encuesta-enviada';

  /* ---------- Preguntas ---------- */

  const CENTROS = [
    'Escuela Politécnica Superior',
    'Facultad de Ciencias',
    'Facultad de Ciencias de la Salud',
    'Facultad de Ciencias Económicas y Empresariales',
    'Facultad de Derecho',
    'Facultad de Educación',
    'Facultad de Filosofía y Letras',
    'Otro centro',
  ];

  // Solo sugerencias: el alumno puede escribir cualquier titulación.
  const GRADOS = [
    'Administración y Dirección de Empresas', 'Arquitectura Técnica', 'Biología', 'Ciencias de la Actividad Física y del Deporte',
    'Ciencias del Mar', 'Criminología', 'Derecho', 'Economía', 'Enfermería', 'Estudios Ingleses', 'Física', 'Geografía y Ordenación del Territorio',
    'Geología', 'Gestión y Administración Pública', 'Historia', 'Humanidades', 'Ingeniería Civil', 'Ingeniería en Sonido e Imagen en Telecomunicación',
    'Ingeniería Informática', 'Ingeniería Multimedia', 'Ingeniería Química', 'Ingeniería Robótica', 'Marketing', 'Maestro en Educación Infantil',
    'Maestro en Educación Primaria', 'Matemáticas', 'Nutrición Humana y Dietética', 'Óptica y Optometría', 'Psicología',
    'Publicidad y Relaciones Públicas', 'Química', 'Relaciones Laborales y Recursos Humanos', 'Sociología', 'Trabajo Social',
    'Traducción e Interpretación', 'Turismo',
  ];

  const PASOS = [
    {
      titulo: 'Tú en la UA',
      sub: 'Para saber qué necesita cada carrera. No pedimos nombre, correo ni DNI.',
      preguntas: [
        { id: 'centro', tipo: 'uno', texto: '¿En qué centro estudias?', ops: CENTROS, req: true },
        { id: 'titulacion', tipo: 'texto', texto: '¿Qué titulación estudias?', ayuda: 'Escríbela o elígela de la lista. Por ejemplo: Ingeniería Civil.', lista: GRADOS, max: 80, req: true },
        { id: 'curso', tipo: 'uno', texto: '¿En qué curso estás?', ops: ['1º', '2º', '3º', '4º', '5º o 6º', 'Máster', 'Doctorado'], dos: true, req: true },
      ],
    },
    {
      titulo: 'Cuánto la usas',
      sub: 'Hablamos de UACloud (el portal de la UA donde están Materiales, Horarios, Anuncios…) y de Moodle (el aula virtual donde algunos profesores ponen tareas y cuestionarios), juntos.',
      preguntas: [
        { id: 'frecuencia', tipo: 'uno', texto: '¿Con qué frecuencia entras?', ops: ['Varias veces al día', 'Una vez al día', 'Varias veces por semana', 'Una vez por semana', 'Menos de una vez por semana'], req: true },
        { id: 'horas', tipo: 'uno', texto: '¿Cuánto tiempo pasas en ellas a la semana, más o menos?', ops: ['Menos de 30 minutos', 'Entre 30 minutos y 1 hora', 'Entre 1 y 2 horas', 'Entre 2 y 4 horas', 'Más de 4 horas'], req: true },
        { id: 'dispositivo', tipo: 'uno', texto: '¿Desde dónde entras sobre todo?', ops: ['Ordenador', 'Móvil', 'Tablet', 'Ordenador y móvil por igual'], dos: true, req: true },
        { id: 'navegador', tipo: 'uno', texto: '¿Qué navegador usas en el ordenador?', ayuda: 'El navegador es el programa con el que abres páginas web.', ops: ['Chrome', 'Edge', 'Firefox', 'Safari', 'Brave u otro', 'No uso ordenador', 'No lo sé'], dos: true, req: true },
        { id: 'movil', tipo: 'uno', texto: '¿Qué móvil tienes?', ops: ['Android', 'iPhone', 'Otro o ninguno'], req: true },
        { id: 'moodle', tipo: 'uno', texto: '¿Cuántas de tus asignaturas usan Moodle?', ayuda: 'Moodle (UAMoodle) es el aula virtual: una web aparte de UACloud donde algunos profesores organizan el curso por temas, piden entregas y hacen cuestionarios. Se entra desde UACloud o desde moodle.ua.es.', ops: ['Todas o casi todas', 'Algunas', 'Ninguna', 'No lo sé'], dos: true, req: true },
      ],
    },
    {
      titulo: 'Para qué la usas',
      preguntas: [
        { id: 'apps', tipo: 'varios', max: 5, texto: '¿Qué aplicaciones usas más?', ayuda: 'Elige hasta 5. Debajo de cada una te explicamos qué es.', ops: [
          ['Materiales', 'Apuntes y archivos que suben los profesores'],
          ['Horarios', 'Tus clases, exámenes y tutorías en un calendario'],
          ['Anuncios', 'Avisos de los profesores y de la facultad'],
          ['Moodle', 'Aula virtual con temas, entregas y cuestionarios'],
          ['Evaluación y notas', 'Tus calificaciones'],
          ['Cuestionarios', 'Encuestas y tests dentro de UACloud'],
          ['Tutorías', 'Mensajes privados con tus profesores'],
          ['Correo', 'El correo de la UA'],
          ['Expediente y matrícula', 'Asignaturas aprobadas, créditos y matrícula'],
          ['Secretaría virtual', 'Certificados, solicitudes y otros trámites'],
          ['Biblioteca', 'Buscar libros, préstamos y reservar salas'],
          ['Calendario', 'Calendario académico y festivos'],
        ], otro: true, dos: true, req: true },
        { id: 'tareas', tipo: 'varios', texto: '¿Para qué entras normalmente?', ayuda: 'Marca todas las que quieras.', ops: ['Descargar apuntes y materiales', 'Mirar el horario', 'Ver fechas de exámenes y entregas', 'Entregar trabajos o prácticas', 'Ver notas', 'Leer anuncios de profesores', 'Escribir a profesores', 'Hacer cuestionarios o tests', 'Trámites (matrícula, certificados…)'], otro: true, req: true },
        { id: 'dificultad', tipo: 'escala', texto: '¿Te cuesta encontrar lo que buscas?', bajo: 'Nada', alto: 'Mucho', req: true },
        { id: 'fechas', tipo: 'uno', texto: '¿Se te ha pasado alguna entrega o examen por no ver el aviso a tiempo?', ops: ['Nunca', 'Alguna vez', 'Varias veces'], req: true },
        { id: 'molesta', tipo: 'largo', texto: '¿Qué es lo que más te molesta de la web de la UA?', ayuda: 'Opcional.', max: 400 },
      ],
    },
    {
      titulo: 'Lo que te gustaría',
      sub: 'Órbita es una extensión: un pequeño añadido para el navegador (como los bloqueadores de anuncios) que, al entrar en UACloud, te muestra en una sola pantalla lo importante de UACloud y Moodle, ordenado según lo que más usas.',
      preguntas: [
        {
          id: 'utilidad', tipo: 'matriz', texto: '¿Cuánto te servirían estas funciones?', ayuda: '1 = nada, 5 = mucho.', req: true,
          filas: [
            ['radar', 'Todas las fechas de exámenes y entregas en una sola lista'],
            ['horario', 'Horario de la semana con la próxima clase'],
            ['nuevos', 'Aviso de materiales nuevos en cada asignatura'],
            ['detectar', 'Fechas detectadas en los anuncios de profesores'],
            ['juntos', 'UACloud y Moodle juntos en una sola página'],
            ['buscador', 'Buscador rápido de materiales y anuncios'],
            ['descarga', 'Descargas ordenadas en carpetas por asignatura'],
          ],
        },
        { id: 'orden', tipo: 'uno', texto: '¿Cómo preferirías que se ordenara esa pantalla?', ops: ['Solo, según lo que más uso', 'Prefiero ordenarlo yo', 'Me da igual'], req: true },
        { id: 'instalaria', tipo: 'uno', texto: '¿Instalarías una extensión así en tu navegador?', ayuda: 'Se instala con un clic desde la tienda de extensiones de Chrome, Edge o Firefox.', ops: ['Sí', 'Quizá', 'No'], req: true },
        { id: 'idioma', tipo: 'uno', texto: '¿En qué idioma la preferirías?', ops: ['Castellano', 'Valenciano', 'Inglés'], req: true },
        { id: 'propuesta', tipo: 'largo', texto: '¿Qué te gustaría que hiciera?', ayuda: 'Opcional. No escribas tu nombre ni datos que te identifiquen.', max: 600 },
        {
          id: 'permiso_lucro', tipo: 'casilla', req: true, texto: 'Permiso de uso de tus respuestas',
          ayuda: 'Obligatorio para enviar la encuesta. Tus respuestas siguen siendo anónimas.',
          etiqueta: 'Autorizo al equipo de Órbita a usar las respuestas anónimas que he dado en esta encuesta para desarrollar, promocionar y comercializar Órbita, también con fines lucrativos.',
        },
      ],
    },
  ];

  /* ---------- Estado ---------- */

  const resp = {};
  let paso = -1; // -1 = portada
  let errores = {};
  const inicio = Date.now();
  const app = document.getElementById('app');
  const barra = document.getElementById('barra');

  /* ---------- Utilidades ---------- */

  function el(tag, attrs, ...hijos) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (v === true) n.setAttribute(k, '');
      else n.setAttribute(k, v);
    }
    for (const h of hijos.flat()) if (h != null) n.append(h);
    return n;
  }

  const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const desdeB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

  function progreso() {
    const pct = paso < 0 ? 0 : paso >= PASOS.length ? 100 : Math.round((paso / PASOS.length) * 100);
    barra.style.width = pct + '%';
    barra.parentElement.setAttribute('aria-valuenow', String(pct));
  }

  function irA(n) {
    paso = n;
    errores = {};
    pintar();
    window.scrollTo({ top: 0 });
    app.focus({ preventScroll: true });
  }

  /* ---------- Pantallas ---------- */

  function portada() {
    const acepto = el('input', { type: 'checkbox', id: 'acepto' });
    const err = el('p', { class: 'msg-error', hidden: true }, 'Marca la casilla para empezar.');
    return [
      el('h1', null, '¿Cómo usas la web de la UA?'),
      el('p', { class: 'sub' }, 'Somos dos estudiantes de la UA preparando Órbita, una herramienta para que la web de la universidad sea más fácil de usar y se adapte a lo que estudia y usa cada alumno. Antes de seguir queremos saber qué necesitas tú. Son unos 4 minutos.'),
      el('div', { class: 'tarjeta' },
        el('p', null, el('strong', null, 'Qué datos recogemos')),
        el('ul', { class: 'lista-datos' },
          el('li', null, el('strong', null, 'Anónima: '), 'no pedimos nombre, correo, DNI ni número de expediente.'),
          el('li', null, el('strong', null, 'Solo lo necesario: '), 'tu centro, titulación y curso, y cómo usas la web.'),
          el('li', null, el('strong', null, 'Cifrada: '), 'tus respuestas se cifran en este navegador y solo el equipo de Órbita puede leerlas.'),
          el('li', null, el('strong', null, 'Sin rastreo: '), 'esta web no usa cookies, analítica ni servicios de terceros.'),
          el('li', null, el('strong', null, 'Para qué: '), 'decidir cómo se adapta Órbita a cada carrera. Publicaremos solo resultados agregados. Al final te pediremos permiso para usar tus respuestas también con fines lucrativos.'),
        ),
      ),
      el('div', { class: 'tarjeta' },
        el('p', null, el('strong', null, 'Palabras que usamos')),
        el('ul', { class: 'lista-datos' },
          el('li', null, el('strong', null, 'UACloud: '), 'el portal de la UA donde están Materiales, Horarios, Anuncios, Tutorías, notas y trámites.'),
          el('li', null, el('strong', null, 'Moodle: '), 'el aula virtual. Es otra web, donde algunos profesores organizan la asignatura por temas, piden entregas y ponen cuestionarios.'),
          el('li', null, el('strong', null, 'Navegador: '), 'el programa con el que abres páginas web, como Chrome, Edge, Firefox o Safari.'),
          el('li', null, el('strong', null, 'Extensión: '), 'un pequeño añadido que se instala en el navegador para darle funciones nuevas, como un bloqueador de anuncios.'),
        ),
      ),
      el('div', { class: 'tarjeta' },
        el('label', { class: 'consent', for: 'acepto' }, acepto,
          el('span', null, 'Estudio en la Universidad de Alicante y acepto responder a esta encuesta anónima.')),
        err,
      ),
      el('div', { class: 'botones' },
        el('button', {
          class: 'prim', type: 'button', onclick: () => {
            if (!acepto.checked) { err.hidden = false; acepto.focus(); return; }
            irA(0);
          },
        }, 'Empezar'),
      ),
    ];
  }

  function yaEnviada() {
    return [
      el('div', { class: 'fin' },
        el('div', { class: 'ico', 'aria-hidden': 'true' }, '✓'),
        el('h1', null, 'Ya has respondido'),
        el('p', { class: 'sub' }, 'Desde este navegador ya se envió una respuesta. ¡Gracias!'),
        el('button', {
          class: 'enlace', type: 'button', onclick: () => { try { localStorage.removeItem(CLAVE_ENVIADA); } catch (_) { /* nada */ } irA(-1); },
        }, 'Es un ordenador compartido: responder de nuevo'),
      ),
    ];
  }

  function gracias() {
    return [
      el('div', { class: 'fin' },
        el('div', { class: 'ico', 'aria-hidden': 'true' }, '✓'),
        el('h1', null, '¡Gracias!'),
        el('p', { class: 'sub' }, 'Tu respuesta se ha enviado cifrada. Si conoces a alguien de otra carrera, pásale el enlace: necesitamos opiniones de todas las facultades.'),
      ),
    ];
  }

  function pantallaPaso() {
    const p = PASOS[paso];
    const ultimo = paso === PASOS.length - 1;
    const aviso = el('p', { class: 'aviso', hidden: true });
    const btnSig = el('button', { class: 'prim', type: 'button' }, ultimo ? 'Enviar respuestas' : 'Siguiente');
    btnSig.addEventListener('click', async () => {
      if (!validar(p)) {
        pintar();
        const primero = app.querySelector('fieldset.mal');
        if (primero) { primero.scrollIntoView({ block: 'center', behavior: 'smooth' }); const i = primero.querySelector('input,textarea'); if (i) i.focus({ preventScroll: true }); }
        return;
      }
      if (!ultimo) return irA(paso + 1);
      btnSig.disabled = true;
      btnSig.textContent = 'Cifrando y enviando…';
      try {
        await enviar();
        try { localStorage.setItem(CLAVE_ENVIADA, '1'); } catch (_) { /* modo privado */ }
        irA(PASOS.length);
      } catch (e) {
        aviso.textContent = 'No se ha podido enviar (' + (e && e.message ? e.message : 'error') + '). Comprueba tu conexión y vuelve a intentarlo: tus respuestas siguen aquí.';
        aviso.hidden = false;
        btnSig.disabled = false;
        btnSig.textContent = 'Enviar respuestas';
      }
    });

    return [
      el('div', { class: 'paso-n' }, `Paso ${paso + 1} de ${PASOS.length}`),
      el('h2', null, p.titulo),
      p.sub ? el('p', { class: 'sub' }, p.sub) : el('div', { class: 'espacio' }),
      p.preguntas.map(pregunta),
      aviso,
      el('div', { class: 'botones' },
        el('button', { class: 'sec', type: 'button', onclick: () => irA(paso - 1) }, 'Atrás'),
        // trampa para bots: invisible para personas
        el('input', { type: 'text', name: 'web', id: 'web', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true', class: 'trampa' }),
        btnSig,
      ),
    ];
  }

  /* ---------- Preguntas ---------- */

  function pregunta(q) {
    const idAyuda = q.ayuda ? 'ay-' + q.id : null;
    const fs = el('fieldset', { class: 'preg' + (errores[q.id] ? ' mal' : ''), 'aria-describedby': idAyuda },
      el('legend', null, q.texto, q.req ? el('span', { class: 'req', 'aria-label': 'obligatoria' }, '*') : null),
      q.ayuda ? el('p', { class: 'ayuda', id: idAyuda }, q.ayuda) : null,
    );

    let cuerpo = [];
    if (q.tipo === 'uno' || q.tipo === 'varios') cuerpo = opciones(q);
    else if (q.tipo === 'escala') cuerpo = [escala(q.id, resp[q.id], (v) => { resp[q.id] = v; limpiar(fs, q); }), el('div', { class: 'extremos' }, el('span', null, '1 · ' + q.bajo), el('span', null, '5 · ' + q.alto))];
    else if (q.tipo === 'matriz') cuerpo = matriz(q, fs);
    else if (q.tipo === 'texto') cuerpo = texto(q, fs);
    else if (q.tipo === 'largo') cuerpo = largo(q);
    else if (q.tipo === 'casilla') cuerpo = casilla(q, fs);
    fs.append(...[].concat(cuerpo));

    if (errores[q.id]) fs.append(el('p', { class: 'msg-error', role: 'alert' }, errores[q.id]));
    return fs;
  }

  function limpiar(fs, q) {
    if (!errores[q.id]) return;
    delete errores[q.id];
    fs.classList.remove('mal');
    const m = fs.querySelector('.msg-error');
    if (m) m.remove();
  }

  function opciones(q) {
    const multi = q.tipo === 'varios';
    const caja = el('div', { class: 'ops' + (q.dos ? ' dos' : '') });
    const valor = () => (multi ? (resp[q.id] || []) : resp[q.id]);

    const otroTxt = q.otro ? el('input', {
      type: 'text', class: 'otro-txt', maxlength: '60', placeholder: 'Escribe cuál', 'aria-label': 'Otra opción: escribe cuál',
      value: resp[q.id + '_otro'] || '',
    }) : null;
    if (otroTxt) {
      otroTxt.hidden = !(multi ? valor().includes('Otra') : valor() === 'Otra');
      otroTxt.addEventListener('input', () => { resp[q.id + '_otro'] = otroTxt.value.trim(); });
    }

    const lista = q.otro ? [...q.ops, 'Otra'] : q.ops;
    const todas = lista.map((o) => (Array.isArray(o) ? o[0] : o));
    const descs = lista.map((o) => (Array.isArray(o) ? o[1] : null));
    const inputs = [];

    const actualizarLimite = () => {
      if (!multi || !q.max) return;
      const lleno = valor().length >= q.max;
      for (const i of inputs) i.disabled = lleno && !i.checked;
    };

    todas.forEach((op, i) => {
      const inp = el('input', {
        type: multi ? 'checkbox' : 'radio', name: q.id, value: op,
        checked: multi ? valor().includes(op) : valor() === op,
      });
      inputs.push(inp);
      inp.addEventListener('change', () => {
        if (multi) {
          const v = new Set(valor());
          inp.checked ? v.add(op) : v.delete(op);
          resp[q.id] = todas.filter((o) => v.has(o));
          actualizarLimite();
        } else {
          resp[q.id] = op;
        }
        if (otroTxt) {
          const visible = multi ? resp[q.id].includes('Otra') : resp[q.id] === 'Otra';
          otroTxt.hidden = !visible;
          if (visible && inp.value === 'Otra' && inp.checked) otroTxt.focus();
          if (!visible) delete resp[q.id + '_otro'];
        }
        limpiar(caja.parentElement, q);
      });
      caja.append(el('label', { class: 'op' + (multi ? ' cuadro' : '') }, inp, el('span', { class: 'marca-op', 'aria-hidden': 'true' }), el('span', null, op, descs[i] ? el('span', { class: 'op-desc' }, descs[i]) : null)));
    });
    actualizarLimite();
    return otroTxt ? [caja, otroTxt] : caja;
  }

  function casilla(q, fs) {
    const c = el('input', { type: 'checkbox', id: 'c-' + q.id, checked: resp[q.id] === 'Sí' });
    c.addEventListener('change', () => { if (c.checked) { resp[q.id] = 'Sí'; limpiar(fs, q); } else delete resp[q.id]; });
    return el('label', { class: 'consent', for: 'c-' + q.id }, c, el('span', null, q.etiqueta));
  }

  function escala(nombre, actual, alCambiar, etiqueta) {
    const caja = el('div', { class: 'escala', role: 'radiogroup', 'aria-label': etiqueta || null });
    for (let n = 1; n <= 5; n++) {
      const inp = el('input', { type: 'radio', name: nombre, value: String(n), checked: actual === n, 'aria-label': String(n) });
      inp.addEventListener('change', () => alCambiar(n));
      caja.append(el('label', { class: 'op' }, inp, el('span', { class: 'marca-op' }), el('span', { 'aria-hidden': 'true' }, String(n))));
    }
    return caja;
  }

  function matriz(q, fs) {
    resp[q.id] = resp[q.id] || {};
    return q.filas.map(([clave, txt]) => el('div', { class: 'fila-matriz' },
      el('div', { class: 'txt' }, txt),
      escala(q.id + '_' + clave, resp[q.id][clave], (v) => {
        resp[q.id][clave] = v;
        if (q.filas.every(([c]) => resp[q.id][c])) limpiar(fs, q);
      }, txt),
    ));
  }

  function texto(q, fs) {
    const idLista = 'lista-' + q.id;
    const inp = el('input', { type: 'text', maxlength: String(q.max || 80), list: q.lista ? idLista : null, autocomplete: 'off', value: resp[q.id] || '' });
    inp.addEventListener('input', () => { resp[q.id] = inp.value.trim(); if (resp[q.id]) limpiar(fs, q); });
    const out = [inp];
    if (q.lista) out.push(el('datalist', { id: idLista }, q.lista.map((g) => el('option', { value: g }))));
    return out;
  }

  function largo(q) {
    const max = q.max || 400;
    const ta = el('textarea', { maxlength: String(max) });
    ta.value = resp[q.id] || '';
    const cont = el('div', { class: 'contador' }, `${ta.value.length} / ${max}`);
    ta.addEventListener('input', () => { resp[q.id] = ta.value.trim(); cont.textContent = `${ta.value.length} / ${max}`; });
    return [ta, cont];
  }

  /* ---------- Validación ---------- */

  function validar(p) {
    errores = {};
    for (const q of p.preguntas) {
      if (!q.req) continue;
      const v = resp[q.id];
      if (q.tipo === 'matriz') {
        const faltan = q.filas.filter(([c]) => !(v && v[c])).length;
        if (faltan) errores[q.id] = faltan === 1 ? 'Falta valorar 1 función.' : `Faltan por valorar ${faltan} funciones.`;
      } else if (q.tipo === 'varios') {
        if (!v || !v.length) errores[q.id] = 'Elige al menos una opción.';
        else if (v.includes('Otra') && !resp[q.id + '_otro']) errores[q.id] = 'Escribe cuál es la otra opción.';
      } else if (q.tipo === 'casilla') {
        if (v !== 'Sí') errores[q.id] = 'Marca la casilla para poder enviar.';
      } else if (!v) {
        errores[q.id] = q.tipo === 'texto' ? 'Escribe tu titulación.' : 'Elige una opción.';
      } else if (v === 'Otra' && q.otro && !resp[q.id + '_otro']) {
        errores[q.id] = 'Escribe cuál es la otra opción.';
      }
    }
    return Object.keys(errores).length === 0;
  }

  /* ---------- Cifrado y envío ---------- */

  async function cifrar(texto) {
    if (!window.ORBITA_CLAVE_PUBLICA) throw new Error('falta la clave pública');
    if (!window.crypto || !crypto.subtle) throw new Error('el navegador no permite cifrar');
    const pub = await crypto.subtle.importKey('spki', desdeB64(window.ORBITA_CLAVE_PUBLICA), { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']);
    const aes = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aes, new TextEncoder().encode(texto));
    const k = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, pub, await crypto.subtle.exportKey('raw', aes));
    return { k: b64(k), iv: b64(iv), ct: b64(ct) };
  }

  async function enviar() {
    // Solo se guardan las respuestas. Sin hora exacta, sin datos del navegador.
    const hoy = new Date();
    const datos = { version: VERSION, mes: `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`, respuestas: resp };
    const sobre = await cifrar(JSON.stringify(datos));
    const trampa = document.getElementById('web');
    const r = await fetch('/api/enviar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      body: JSON.stringify({ v: VERSION, ...sobre, t: Math.round((Date.now() - inicio) / 1000), hp: trampa ? trampa.value : '' }),
    });
    if (!r.ok) throw new Error('el servidor respondió ' + r.status);
  }

  /* ---------- Pintado ---------- */

  function pintar() {
    progreso();
    let vista;
    if (paso === -1) { let ya = false; try { ya = !!localStorage.getItem(CLAVE_ENVIADA); } catch (_) { /* sin almacenamiento */ } vista = (ya ? yaEnviada : portada)(); }
    else if (paso >= PASOS.length) vista = gracias();
    else vista = pantallaPaso();
    app.replaceChildren(...vista.flat());
  }

  window.addEventListener('beforeunload', (e) => {
    if (paso >= 0 && paso < PASOS.length && Object.keys(resp).length) { e.preventDefault(); e.returnValue = ''; }
  });

  pintar();
})();
