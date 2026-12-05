/* Jorge Viteri · portafolio. Interacción de la página y conexión con la API (mismo contrato que VIXA, Django REST). */

/* =================== CONFIGURACIÓN =================== */
const CONFIG = {
  // API de cuentas y contacto (Django REST). Vacío = usa la misma dirección que VIXA:
  // '/api' si la sirve Django en el puerto 8000; si no, http://127.0.0.1:8000/api
  apiBase: '',
  // Formulario de contacto SIN servidor (opcional). Si lo llenas, se usa en lugar de la API:
  //   Formspree:  'https://formspree.io/f/XXXXXXXX'
  //   Web3Forms:  'https://api.web3forms.com/submit'  (y pon tu clave en contactAccessKey)
  contactEndpoint: '',
  contactAccessKey: ''
};

/* =================== OBRAS =================== */
/* Para agregar una obra: copia su foto a img/ y añade una línea aquí.
   categoria: "dibujo" | "pintura" | "instalaciones" */
const CATS = [['todas', 'Todas'], ['dibujo', 'Dibujo'], ['pintura', 'Pintura'], ['instalaciones', 'Instalaciones']];
const NOMBRE = { dibujo: 'Dibujo', pintura: 'Pintura', instalaciones: 'Instalación' };
const OBRAS = [
  { id: 'el-campanero', titulo: 'El Campanero', categoria: 'pintura', tecnica: 'Acrílico sobre lienzo', medidas: '100 × 140 cm', anio: 2026, img: 'img/el-campanero.jpg', w: 909, h: 1266, alt: 'Escena nocturna en una calle de pueblo con un diablo bailando entre músicos y vecinos' },
  { id: 'estructura-vernacula', titulo: 'Estructura Vernácula', categoria: 'pintura', tecnica: 'Acrílico sobre lienzo', medidas: '140 × 170 cm', anio: 2026, img: 'img/estructura-vernacula.jpg', w: 1046, h: 1279, alt: 'Palo encebado cubierto de cuerpos que trepan, frente a casas de colores y cielo azul' },
  { id: 'roduendeo', titulo: 'Roduendeo', categoria: 'pintura', tecnica: 'Acrílico sobre lienzo', medidas: '140 × 160 cm', anio: 2026, img: 'img/roduendeo.jpg', w: 1394, h: 1038, alt: 'Caballo encabritado bajo la luna en un paisaje rural nocturno' },
  { id: 'autorretrato', titulo: 'Autorretrato: El Cuentacuentos', categoria: 'pintura', tecnica: 'Acrílico sobre lienzo', medidas: '50 × 80 cm', anio: 2026, img: 'img/autorretrato-cuentacuentos.jpg', w: 1017, h: 1423, alt: 'Autorretrato del artista con una lámpara de kerosene encendida' },
  { id: 'montuvio', titulo: 'Montuvio: 1°27\'0"S y 79°28\'0"W', categoria: 'instalaciones', tipo: 'Instalación escultórica', tecnica: 'Técnica mixta: caña, cacao, maíz, petate, yute, yeso, zinc', medidas: '93 × 60 × 58 cm', anio: 2026, img: 'img/montuvio.jpg', w: 1072, h: 1430, alt: 'Escultura de caña y petate atada con yute sobre un piso de ajedrez' },
  { id: 'memorias', titulo: 'Memorias de Ventanas que no se volvieron a abrir', categoria: 'instalaciones', tipo: 'Instalación mixta', tecnica: 'Instalación mixta', medidas: 'Dimensiones variables', anio: 2026, img: 'img/memorias-ventanas.jpg', w: 1075, h: 1434, alt: 'Cortinas claras anudadas que enmarcan una instalación de fotografías y objetos' },
  { id: 'topografia', titulo: 'Topografía Montuvia', categoria: 'instalaciones', tipo: 'Técnica mixta', tecnica: 'Técnica mixta: metal, cacao y maíz', medidas: '90 × 75 cm', anio: 2026, img: 'img/topografia-montuvia.jpg', w: 812, h: 1024, alt: 'Rejilla metálica cubierta de granos de maíz y cacao formando dos zonas diagonales' }
];

/* =================== INTERACCIÓN DE LA PÁGINA =================== */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  root.classList.add('js-ok'); // desde aquí las animaciones de entrada pueden ocultar/mostrar contenido

  /* ---------- Tema día / noche ---------- */
  var btn = $('#tema'), mq = matchMedia('(prefers-color-scheme: dark)');
  var actual = function () { return root.getAttribute('data-theme') || (mq.matches ? 'dark' : 'light'); };
  var pintaTema = function () { var d = actual() === 'dark'; btn.setAttribute('aria-pressed', d); btn.setAttribute('aria-label', d ? 'Cambiar a modo día' : 'Cambiar a modo noche'); };
  btn.addEventListener('click', function () {
    var n = actual() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', n);
    try { localStorage.setItem('jv-tema', n); } catch (e) {}
    pintaTema();
  });
  mq.addEventListener('change', pintaTema); pintaTema();

  /* ---------- Intro animada ---------- */
  var intro = $('#intro'), skip = $('#introSkip'), replay = $('#replayIntro'), timer = null;
  function heroStart() { root.classList.add('fx-go'); }
  function finish() {
    clearTimeout(timer);
    intro.classList.add('out');
    try { sessionStorage.setItem('jvIntro', '1'); } catch (e) {}
    setTimeout(function () {
      root.classList.remove('intro-on');
      intro.classList.remove('out', 'play');
      heroStart();
    }, 700);
  }
  function startIntro() {
    intro.classList.remove('play'); void intro.offsetWidth; intro.classList.add('play');
    timer = setTimeout(finish, 4200);
    skip.focus({ preventScroll: true });
  }
  skip.addEventListener('click', finish);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('intro-on')) finish(); });
  replay.addEventListener('click', function () {
    window.scrollTo(0, 0);
    root.classList.add('intro-on'); root.classList.remove('fx-go');
    startIntro();
  });
  if (root.classList.contains('intro-on')) startIntro(); else heroStart();

  /* ---------- Movimiento sutil de la obra de portada con el puntero ---------- */
  var fig = $('.hero figure');
  if (!reduce && fig && matchMedia('(pointer:fine)').matches) {
    window.addEventListener('pointermove', function (e) {
      fig.style.setProperty('--mx', ((e.clientX / innerWidth) * 2 - 1).toFixed(3));
      fig.style.setProperty('--my', ((e.clientY / innerHeight) * 2 - 1).toFixed(3));
    }, { passive: true });
  }

  /* ---------- Obras: galería con filtros, destacadas y visor (solo en las páginas que las tienen) ---------- */
  var tabs = $('#tabs'), grid = $('#grid'), vacio = $('#vacio'), feat = $('#featured'), filtro = 'todas';
  function tarjeta(o, i) {
    return '<button class="card" type="button" data-i="' + i + '" data-c="' + o.categoria + '"><div class="im"><img src="' + o.img + '" alt="' + esc(o.alt) + '" loading="' + (i < 3 ? 'eager' : 'lazy') + '" width="' + o.w + '" height="' + o.h + '"></div><strong>' + esc(o.titulo) + '</strong><span>' + esc(o.tecnica) + ' · ' + o.anio + '</span><em class="cat" style="font-style:normal">' + NOMBRE[o.categoria] + '</em></button>';
  }
  if (feat) feat.innerHTML = OBRAS.slice(0, 3).map(function (o) { return tarjeta(o, OBRAS.indexOf(o)); }).join('');
  if (tabs && grid) {
    tabs.innerHTML = CATS.map(function (c) {
      var n = c[0] === 'todas' ? OBRAS.length : OBRAS.filter(function (o) { return o.categoria === c[0]; }).length;
      return '<button class="tab" role="tab" type="button" data-k="' + c[0] + '" aria-selected="' + (c[0] === filtro) + '">' + c[1] + '<small>' + n + '</small></button>';
    }).join('');
    grid.innerHTML = OBRAS.map(tarjeta).join('');
    var aplica = function () {
      var n = 0;
      grid.querySelectorAll('.card').forEach(function (c) { var ok = filtro === 'todas' || c.dataset.c === filtro; c.hidden = !ok; if (ok) n++; });
      vacio.hidden = n > 0;
      tabs.querySelectorAll('.tab').forEach(function (t) { t.setAttribute('aria-selected', t.dataset.k === filtro); });
    };
    tabs.addEventListener('click', function (e) { var t = e.target.closest('.tab'); if (!t) return; filtro = t.dataset.k; aplica(); });
    tabs.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var t = Array.prototype.slice.call(tabs.children), i = t.indexOf(document.activeElement);
      if (i < 0) return;
      var j = (i + (e.key === 'ArrowRight' ? 1 : -1) + t.length) % t.length;
      t[j].focus(); t[j].click(); e.preventDefault();
    });
    aplica();
  }

  var dlg = $('#view'), im = $('#vimg'), cur = 0;
  if (dlg) {
    var todas = function () { return OBRAS.map(function (o, i) { return i; }); };
    var visibles = function () { return todas().filter(function (i) { return filtro === 'todas' || OBRAS[i].categoria === filtro; }); };
    var muestra = function (i) {
      cur = i; var o = OBRAS[i];
      im.src = o.img; im.alt = o.alt;
      $('#vcat').textContent = o.tipo || NOMBRE[o.categoria];
      $('#vtit').textContent = o.titulo; $('#vtec').textContent = o.tecnica;
      $('#vmed').textContent = o.medidas; $('#vani').textContent = 'Año ' + o.anio;
    };
    var abre = function (i) { muestra(i); dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''); };
    var mueve = function (d) {
      var v = visibles(); if (v.indexOf(cur) < 0) v = todas();
      muestra(v[(v.indexOf(cur) + d + v.length) % v.length]);
    };
    [grid, feat].forEach(function (g) {
      if (g) g.addEventListener('click', function (e) { var c = e.target.closest('.card'); if (c) abre(+c.dataset.i); });
    });
    document.querySelectorAll('[data-obra]').forEach(function (b) {
      b.addEventListener('click', function () { var id = b.dataset.obra; abre(OBRAS.findIndex(function (o) { return o.id === id; })); });
    });
    $('#close').addEventListener('click', function () { dlg.close(); });
    $('#dprev').addEventListener('click', function () { mueve(-1); });
    $('#dnext').addEventListener('click', function () { mueve(1); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { mueve(1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { mueve(-1); e.preventDefault(); }
    });
  }

  /* ---------- Las secciones aparecen al hacer scroll ---------- */
  var sel = '.band h2,.band .kicker,.band .rule,.band .lead,.stmt p,.card,.tabs-f,.bio img,.bio p,.fgrid figure,details,.msg .form,.foot .ct';
  var items = Array.prototype.slice.call(document.querySelectorAll(sel));
  if (!reduce && 'IntersectionObserver' in window) {
    items.forEach(function (el) {
      el.classList.add('rv');
      var sib = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty('--d', Math.min(sib % 6, 5) * 0.07 + 's');
    });
    var ro = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { ro.observe(el); });
  }
})();


/* =================== API (mismo contrato que VIXA) =================== */
// Si la sirve Django (puerto 8000) usa la misma dirección; si no (Live Server o hosting estático), apunta a CONFIG.apiBase o al backend local.
const API_URL = CONFIG.apiBase || (location.port === '8000' ? '/api' : 'http://127.0.0.1:8000/api');

function getToken() {
  try { return sessionStorage.getItem('token'); } catch (e) { return null; }
}

// Convierte los errores de Django REST Framework en un texto legible
function textoError(datos, porDefecto) {
  if (!datos || typeof datos !== 'object') return porDefecto;
  const nombres = { username: 'Usuario', email: 'Correo', password: 'Contraseña', name: 'Nombre', message: 'Mensaje' };
  const partes = [];
  for (const campo in datos) {
    const valor = Array.isArray(datos[campo]) ? datos[campo].join(' ') : String(datos[campo]);
    partes.push(campo === 'non_field_errors' || campo === 'detail' ? valor : (nombres[campo] || campo) + ': ' + valor);
  }
  return partes.join(' · ') || porDefecto;
}

async function pedir(ruta, opciones) {
  const respuesta = await fetch(API_URL + ruta, opciones);
  let datos = null;
  try { datos = await respuesta.json(); } catch (e) {}
  return { ok: respuesta.ok, status: respuesta.status, datos: datos };
}

function estado(form, texto, tipo) {
  const p = form.querySelector('.status');
  p.textContent = texto;
  p.className = 'status' + (tipo ? ' ' + tipo : '');
}

function ocupado(form, si) {
  form.querySelector('button[type=submit]').disabled = si;
}


/* ---------- Enviar mensaje ---------- */
async function enviarMensaje(nombre, email, mensaje) {
  // Opción sin servidor (Formspree / Web3Forms)
  if (CONFIG.contactEndpoint) {
    const cuerpo = { name: nombre, email: email, message: mensaje, subject: 'Mensaje desde el portafolio de Jorge Viteri' };
    if (CONFIG.contactAccessKey) cuerpo.access_key = CONFIG.contactAccessKey;
    const r = await fetch(CONFIG.contactEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(cuerpo)
    });
    let datos = null;
    try { datos = await r.json(); } catch (e) {}
    return { ok: r.ok && !(datos && datos.success === false), status: r.status, datos: datos };
  }
  // Por defecto: la API Django
  return pedir('/contact/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: nombre, email: email, message: mensaje })
  });
}


/* ---------- Registro, inicio de sesión y perfil ---------- */
async function registrarCliente(username, email, password) {
  return pedir('/register/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: username, email: email, password: password })
  });
}

async function iniciarSesion(username, password) {
  const r = await pedir('/login/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: username, password: password })
  });
  if (r.ok && r.datos && r.datos.token) sessionStorage.setItem('token', r.datos.token);
  return r;
}

async function consultarPerfil() {
  const token = getToken();
  if (!token) return null;
  try {
    const r = await pedir('/me/', { headers: { Authorization: 'Token ' + token } });
    if (r.ok) return r.datos;
    if (r.status === 401) sessionStorage.removeItem('token');
  } catch (e) {
    console.error(e);
  }
  return null;
}

function cerrarSesion() {
  const token = getToken();
  sessionStorage.removeItem('token');
  // Avisa al servidor para invalidar el token (si falla, igual se cerró la sesión en este navegador)
  if (token) fetch(API_URL + '/logout/', { method: 'POST', headers: { Authorization: 'Token ' + token } }).catch(function () {});
}


/* ---------- Conexión con la interfaz ---------- */
(function () {
  const acctBtn = document.getElementById('acctBtn');
  const acctLabel = document.getElementById('acctLabel');
  const dlg = document.getElementById('account');
  const guest = document.getElementById('acctGuest');
  const user = document.getElementById('acctUser');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const tabLogin = document.getElementById('tabLogin');
  const tabRegister = document.getElementById('tabRegister');
  const contactForm = document.getElementById('contactForm');

  function pintarUsuario(perfil) {
    if (perfil) {
      acctLabel.textContent = perfil.username;
      acctBtn.setAttribute('aria-label', 'Mi cuenta: ' + perfil.username);
      acctBtn.classList.add('on');
      document.getElementById('acctName').textContent = perfil.username;
      document.getElementById('acctEmail').textContent = perfil.email || '';
      guest.hidden = true;
      user.hidden = false;
      // Rellena el formulario de contacto con los datos del usuario
      if (contactForm) {
        if (!contactForm.elements['name'].value) contactForm.elements['name'].value = perfil.username;
        if (!contactForm.email.value && perfil.email) contactForm.email.value = perfil.email;
      }
    } else {
      acctLabel.textContent = 'Mi cuenta';
      acctBtn.setAttribute('aria-label', 'Mi cuenta');
      acctBtn.classList.remove('on');
      guest.hidden = false;
      user.hidden = true;
    }
  }

  function pestana(cual) {
    const login = cual === 'login';
    tabLogin.setAttribute('aria-selected', String(login));
    tabRegister.setAttribute('aria-selected', String(!login));
    loginForm.hidden = !login;
    registerForm.hidden = login;
    (login ? loginForm : registerForm).querySelector('input').focus();
  }
  tabLogin.addEventListener('click', function () { pestana('login'); });
  tabRegister.addEventListener('click', function () { pestana('register'); });

  acctBtn.addEventListener('click', function () { dlg.showModal(); });
  document.getElementById('acctClose').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  loginForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    const u = loginForm.username.value.trim(), p = loginForm.password.value;
    if (!u || !p) return estado(loginForm, 'Escribe tu usuario y contraseña', 'err');
    ocupado(loginForm, true);
    estado(loginForm, 'Entrando…');
    try {
      const r = await iniciarSesion(u, p);
      if (!r.ok) return estado(loginForm, 'Usuario o contraseña incorrectos', 'err');
      pintarUsuario(await consultarPerfil());
      loginForm.reset();
      estado(loginForm, '');
    } catch (err) {
      console.error(err);
      estado(loginForm, 'No se pudo conectar con el servidor', 'err');
    } finally {
      ocupado(loginForm, false);
    }
  });

  registerForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    const u = registerForm.username.value.trim(), m = registerForm.email.value.trim(), p = registerForm.password.value;
    if (!u || !m || !p) return estado(registerForm, 'Completa todos los campos', 'err');
    if (p.length < 8) return estado(registerForm, 'La contraseña debe tener al menos 8 caracteres', 'err');
    ocupado(registerForm, true);
    estado(registerForm, 'Creando tu cuenta…');
    try {
      const r = await registrarCliente(u, m, p);
      if (!r.ok) return estado(registerForm, textoError(r.datos, 'No se pudo completar el registro'), 'err');
      // Con la cuenta creada, inicia sesión de una vez
      await iniciarSesion(u, p);
      pintarUsuario(await consultarPerfil());
      registerForm.reset();
      estado(registerForm, '');
    } catch (err) {
      console.error(err);
      estado(registerForm, 'No se pudo conectar con el servidor', 'err');
    } finally {
      ocupado(registerForm, false);
    }
  });

  document.getElementById('logoutBtn').addEventListener('click', function () {
    cerrarSesion();
    pintarUsuario(null);
    pestana('login');
  });

  if (contactForm) contactForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    const n = contactForm.elements['name'].value.trim(), m = contactForm.email.value.trim(), t = contactForm.message.value.trim();
    if (!n || !m || !t) return estado(contactForm, 'Completa tu nombre, correo y mensaje', 'err');
    if (!contactForm.email.checkValidity()) return estado(contactForm, 'Revisa que el correo esté bien escrito', 'err');
    ocupado(contactForm, true);
    estado(contactForm, 'Enviando…');
    try {
      const r = await enviarMensaje(n, m, t);
      if (r.ok) {
        contactForm.message.value = '';
        estado(contactForm, '¡Gracias! Recibí tu mensaje y te responderé pronto.', 'ok');
      } else {
        estado(contactForm, textoError(r.datos, 'Revisa los datos del formulario'), 'err');
      }
    } catch (err) {
      console.error(err);
      estado(contactForm, 'No se pudo enviar. Escríbeme por WhatsApp mientras lo resolvemos.', 'err');
    } finally {
      ocupado(contactForm, false);
    }
  });

  consultarPerfil().then(pintarUsuario);
})();
