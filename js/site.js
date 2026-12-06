// Mech · interações do site
(function () {
  var semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mouseFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* topo, voltar ao topo e barra de progresso */
  var topo = $('#topo-site'), subir = $('#subir'), barra = $('#progresso'), agendado = false;
  function aoRolar() {
    agendado = false;
    var y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
    if (topo) topo.classList.toggle('rolou', y > 10);
    if (subir) subir.classList.toggle('ver', y > 900);
    if (barra) barra.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
  }
  window.addEventListener('scroll', function () { if (!agendado) { agendado = true; requestAnimationFrame(aoRolar); } }, { passive: true });
  window.addEventListener('resize', aoRolar);
  aoRolar();
  if (subir) subir.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: semMovimento ? 'auto' : 'smooth' }); });

  /* menu do celular */
  var hamb = $('#hamb'), gav = $('#gaveta');
  if (hamb && gav) {
    var fechar = function () { gav.classList.remove('aberta'); hamb.setAttribute('aria-expanded', 'false'); hamb.setAttribute('aria-label', 'Abrir menu'); hamb.innerHTML = '<svg><use href="#i-menu"/></svg>'; };
    hamb.addEventListener('click', function () {
      if (gav.classList.contains('aberta')) return fechar();
      gav.classList.add('aberta'); hamb.setAttribute('aria-expanded', 'true'); hamb.setAttribute('aria-label', 'Fechar menu'); hamb.innerHTML = '<svg><use href="#i-x"/></svg>';
    });
    $$('a', gav).forEach(function (a) { a.addEventListener('click', fechar); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fechar(); });
  }

  /* título entrando palavra por palavra */
  var titulo = $('#titulo');
  if (titulo) {
    if (semMovimento) titulo.classList.add('pronto');
    var i = 0;
    var quebrar = function (no) {
      Array.prototype.slice.call(no.childNodes).forEach(function (filho) {
        if (filho.nodeType === 3) {
          var frag = document.createDocumentFragment();
          filho.textContent.split(/(\s+)/).forEach(function (parte) {
            if (!parte) return;
            if (/^\s+$/.test(parte)) { frag.appendChild(document.createTextNode(' ')); return; }
            var pal = document.createElement('span'); pal.className = 'pal';
            var dentro = document.createElement('span'); dentro.textContent = parte;
            dentro.style.setProperty('--d', (0.15 + i * 0.07).toFixed(2) + 's'); i++;
            pal.appendChild(dentro); frag.appendChild(pal);
          });
          no.replaceChild(frag, filho);
        } else if (filho.nodeType === 1) { quebrar(filho); }
      });
    };
    titulo.setAttribute('aria-label', titulo.textContent.replace(/\s+/g, ' ').trim());
    quebrar(titulo);
    $$('.pal', titulo).forEach(function (p) { p.setAttribute('aria-hidden', 'true'); });
  }

  /* revelar blocos ao rolar */
  var itens = $$('.rv');
  if ('IntersectionObserver' in window && !semMovimento) {
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vis'); obs.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    itens.forEach(function (el) { obs.observe(el); });
  } else { itens.forEach(function (el) { el.classList.add('vis'); }); }

  /* números contando */
  var contas = $$('.conta');
  function contar(el) {
    var alvo = Number(el.dataset.alvo), ini = null, dur = 1700;
    function passo(t) {
      if (ini === null) ini = t;
      var p = Math.min(1, (t - ini) / dur), suave = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(alvo * suave);
      if (p < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }
  if ('IntersectionObserver' in window && !semMovimento) {
    contas.forEach(function (el) { el.textContent = '0'; });
    var obsN = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { contar(e.target); obsN.unobserve(e.target); } });
    }, { threshold: 0.6 });
    contas.forEach(function (el) { obsN.observe(el); });
  }

  /* recursos: celular fixo trocando de tela */
  var artigos = $$('.recurso[data-i]'), telas = $$('#telas img'), pontos = $$('#rec-pontos span');
  var num = $('#rec-num'), nome = $('#rec-nome');
  var nomes = ['Pedir ajuda', 'Buscar e comparar', 'Acompanhar e conversar', 'Código de chegada'];
  function ativar(n) {
    artigos.forEach(function (a, k) { a.classList.toggle('ativo', k === n); });
    telas.forEach(function (t, k) { t.classList.toggle('ativa', k === n); });
    pontos.forEach(function (p, k) { p.classList.toggle('ativo', k === n); });
    if (num) num.textContent = '0' + (n + 1);
    if (nome) nome.textContent = nomes[n];
  }
  if (artigos.length && 'IntersectionObserver' in window) {
    var obsR = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) ativar(Number(e.target.dataset.i)); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    artigos.forEach(function (a) { obsR.observe(a); });
  }

  /* hero: celular inclina com o mouse e os cards ganham profundidade */
  var palco = $('#palco'), hero = $('#inicio');
  if (palco && hero && mouseFino && !semMovimento) {
    var camadas = $$('.camada', palco), alvoX = 0, alvoY = 0, x = 0, y = 0, rodando = false;
    var animar = function () {
      x += (alvoX - x) * 0.08; y += (alvoY - y) * 0.08;
      camadas.forEach(function (c) {
        var p = Number(c.dataset.p);
        if (c.classList.contains('cel-camada')) c.style.transform = 'rotateY(' + (x * 10).toFixed(2) + 'deg) rotateX(' + (-y * 8).toFixed(2) + 'deg)';
        else c.style.transform = 'translate3d(' + (x * p).toFixed(1) + 'px,' + (y * p).toFixed(1) + 'px,0)';
      });
      if (Math.abs(alvoX - x) > 0.001 || Math.abs(alvoY - y) > 0.001) requestAnimationFrame(animar); else rodando = false;
    };
    var mexer = function () { if (!rodando) { rodando = true; requestAnimationFrame(animar); } };
    camadas.forEach(function (c) { c.style.transition = 'none'; });
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      alvoX = (e.clientX - r.left) / r.width * 2 - 1; alvoY = (e.clientY - r.top) / r.height * 2 - 1; mexer();
    });
    hero.addEventListener('mouseleave', function () { alvoX = 0; alvoY = 0; mexer(); });
  }

  /* botões magnéticos */
  if (mouseFino && !semMovimento) {
    $$('.mag').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        b.style.transform = 'translate(' + (dx * 0.22).toFixed(1) + 'px,' + (dy * 0.32).toFixed(1) + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }

  /* galeria: setas e arrastar com o mouse */
  var gal = $('#galeria');
  if (gal) {
    $$('.seta').forEach(function (b) {
      b.addEventListener('click', function () { gal.scrollBy({ left: Number(b.dataset.dir) * 280, behavior: semMovimento ? 'auto' : 'smooth' }); });
    });
    var pegando = false, iniX = 0, iniScroll = 0, moveu = 0, vel = 0, ultX = 0;
    gal.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      pegando = true; moveu = 0; iniX = ultX = e.clientX; iniScroll = gal.scrollLeft; vel = 0;
      gal.classList.add('pegando'); gal.setPointerCapture(e.pointerId);
    });
    gal.addEventListener('pointermove', function (e) {
      if (!pegando) return;
      var dx = e.clientX - iniX; moveu = Math.max(moveu, Math.abs(dx));
      vel = e.clientX - ultX; ultX = e.clientX;
      gal.scrollLeft = iniScroll - dx;
    });
    var soltar = function () {
      if (!pegando) return; pegando = false;
      var inercia = -vel * 12;
      gal.classList.remove('pegando');
      if (Math.abs(inercia) > 4 && !semMovimento) gal.scrollBy({ left: inercia, behavior: 'smooth' });
    };
    gal.addEventListener('pointerup', soltar); gal.addEventListener('pointercancel', soltar);
    gal.addEventListener('click', function (e) { if (moveu > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
    gal.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') gal.scrollBy({ left: 280, behavior: 'smooth' });
      if (e.key === 'ArrowLeft') gal.scrollBy({ left: -280, behavior: 'smooth' });
    });
  }
})();
