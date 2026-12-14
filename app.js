(function () {
  document.documentElement.classList.add('js');
  var WA = 'https://wa.me/34613533236';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var escritorio = window.matchMedia('(min-width: 900px)');

  /* ---------- archivo: el scroll elige el diseño; la página se tiñe y la foto sube ---------- */
  var archivo = document.querySelector('.archivo');
  var cuerpo = document.querySelector('.archivo-cuerpo');
  var disenos = document.querySelectorAll('.diseno');
  var fotos = document.querySelectorAll('.visor img');
  var n = disenos.length, actual = 0;

  function activa(i) {
    if (i === actual) return;
    archivo.setAttribute('data-tono', i);
    disenos.forEach(function (d) { d.classList.toggle('activo', +d.dataset.i === i); });
    fotos.forEach(function (img) {
      var k = +img.dataset.i;
      if (k === i && img.loading === 'lazy') img.loading = 'eager';
      img.classList.toggle('antes', k === actual);
      img.classList.toggle('activa', k === i);
    });
    actual = i;
  }

  function paso() { return window.innerHeight * 0.62; }
  function alScroll() {
    if (!escritorio.matches) return;
    var y = -cuerpo.getBoundingClientRect().top;
    var i = Math.min(n, Math.max(1, Math.floor(y / paso() + 0.5) + 1));
    activa(i);
  }
  var pendiente = false;
  window.addEventListener('scroll', function () {
    if (pendiente) return; pendiente = true;
    requestAnimationFrame(function () { pendiente = false; alScroll(); });
  }, { passive: true });
  escritorio.addEventListener('change', alScroll);
  activa(1); alScroll();

  document.querySelectorAll('[data-ir]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      if (!escritorio.matches) return;
      e.preventDefault();
      var top = cuerpo.getBoundingClientRect().top + window.scrollY + (+b.dataset.ir - 1) * paso();
      window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* ---------- pide tu diseño: el muestrario completa la frase ---------- */
  var form = document.querySelector('[data-form]');
  var frase = form.querySelector('.frase');
  var dis = form.querySelector('[data-dis]');
  var precio = form.querySelector('[data-precio]');
  var wa = form.querySelector('[data-wa]');
  var grande = document.querySelector('.pide-foto img');

  var mide = document.createElement('span');
  mide.setAttribute('aria-hidden', 'true');
  mide.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;left:-9999px;top:0';
  frase.appendChild(mide);

  function compone() {
    var d = form.querySelector('input[name="diseno"]:checked');
    var t = form.tecnica.options[form.tecnica.selectedIndex];
    var q = form.quien.value, dia = form.dia.value, fr = form.franja.value;
    var tecnica = t.value ? ' en ' + t.value : '';

    form.querySelectorAll('select').forEach(function (s) {
      s.classList.toggle('elegido', !!s.value);
      mide.textContent = s.options[s.selectedIndex].text;
      s.style.width = Math.ceil(mide.getBoundingClientRect().width + 2) + 'px';
    });

    var antes = dis.textContent;
    if (!d) { dis.textContent = 'uno de estos diseños'; dis.classList.add('vacio'); }
    else { dis.textContent = d.value === 'foto' ? 'el diseño de mi foto' : d.value; dis.classList.remove('vacio'); }
    if (!reduce && antes !== dis.textContent) { frase.classList.remove('cambia'); void frase.offsetWidth; frase.classList.add('cambia'); }

    var tn = form.querySelector('.frase-tono');
    var src = d && d.parentNode.querySelector('.tono');
    if (src) tn.setAttribute('style', src.getAttribute('style'));
    tn.classList.toggle('vis', !!src);

    var k = d && d.dataset.img;
    if (grande && k && grande.dataset.k !== k) {
      grande.classList.add('cambia');
      setTimeout(function () {
        grande.src = 'img/' + k + '-1200.webp'; grande.dataset.k = k;
        grande.onload = function () { grande.classList.remove('cambia'); };
      }, reduce ? 0 : 180);
    }

    var partes = [];
    if (!d) partes.push('Hola, quiero pedir cita para hacerme las uñas' + tecnica + '.');
    else if (d.value === 'foto') partes.push('Hola, tengo una foto del diseño que quiero y os la paso por aquí. Lo querría' + (tecnica || ' como me aconsejéis') + '.');
    else partes.push('Hola, quiero pedir cita para el diseño ' + d.value + tecnica + '.');
    if (d && !tecnica && d.value !== 'foto') partes.push('No sé qué técnica me va mejor, me aconsejáis?');
    if (q) partes.push('Con ' + q + ', si puede ser.');
    var cuando = (dia ? 'el ' + dia : '') + (fr ? (dia ? ' ' : '') + fr : '');
    partes.push(cuando ? 'Me iría bien ' + cuando + '.' : 'Me va bien cuando tengáis hueco.');
    partes.push('Lo he visto en vuestra web.');

    precio.textContent = t.dataset.desde
      ? 'Desde ' + t.dataset.desde + ' € en ' + t.value + ', más la decoración (desde 0,50 € por uña).'
      : 'El precio depende de la técnica: desde 16 € en semipermanente, más la decoración.';
    wa.href = WA + '?text=' + encodeURIComponent(partes.join(' '));
  }

  form.addEventListener('change', compone);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  compone();
  if (document.fonts) document.fonts.ready.then(compone);
  if (grande) { grande.src = 'img/carey-1200.webp'; grande.dataset.k = 'carey'; }

  /* ---------- móvil: botón fijo de WhatsApp tras la portada, oculto en Pide y en Dónde ---------- */
  var fijo = document.querySelector('.wa-fijo');
  if (fijo && 'IntersectionObserver' in window) {
    var dentro = { portada: true, pide: false, visita: false };
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { dentro[e.target.dataset.fijo] = e.isIntersecting; });
      fijo.classList.toggle('vis', !dentro.portada && !dentro.pide && !dentro.visita);
    }, { rootMargin: '0px 0px -12% 0px' });
    [['portada', '.portada'], ['pide', '#pide'], ['visita', '#visita']].forEach(function (k) {
      var el = document.querySelector(k[1]); el.dataset.fijo = k[0]; io.observe(el);
    });
  }

  document.querySelectorAll('.quiero').forEach(function (b) {
    b.addEventListener('click', function () {
      var r = form.querySelector('input[name="diseno"][value="' + b.dataset.d + '"]');
      if (r) { r.checked = true; compone(); }
      document.getElementById('pide').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });
})();
