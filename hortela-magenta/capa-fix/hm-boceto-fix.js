/* Hortelã Magenta · correções sobre o boceto (versão móvel até 767 px). Sem dependências.
   1. Menu móvel: marca a página atual (e a secção a que pertence); Serviços e Projetos dobrados, com botão + para abrir.
   2. Textos laterais dos blocos fixados (data-marca / data-device): visíveis como fundo decorativo também no telemóvel.
   3. Painéis de processo (data-step-v): a troca é suave, como no computador (o painel aberto fecha-se enquanto o conteúdo
      se desvanece; o novo abre-se com a imagem a entrar e o texto a subir).
   4-8 (2026-11-05): opiniões com a cortada esbatida, carrossel de rótulos, cortinas horizontais (Camolas),
      pré-carga dos vídeos e barra «Neste projeto» no telemóvel.
   9-11 (2026-11-05, 3.ª ronda): vídeos e capturas leves no telemóvel, barra «Pedir orçamento · Ligar», fotografias
      variadas na galeria filtrada de Projetos.
   12 (2026-11-05, 4.ª ronda): setas nas opiniões e nos filtros de Projetos; pósteres e versões leves de todos os vídeos. */
(function () {
  if (window.__hmFix) return; window.__hmFix = 1;
  var D = document, W = window;
  var MQ = W.matchMedia ? W.matchMedia('(max-width: 767px)') : { matches: W.innerWidth <= 767 };
  var RED = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASE = 'cubic-bezier(.76,0,.24,1)';
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function sm(x) { return x * x * (3 - 2 * x); }

  /* 1. menu móvel */
  var here = location.pathname.replace(/\/?$/, '/');
  here = { '/inicio/': '/', '/quanto-custa-um-site/': '/blog/quanto-custa-um-site/' }[here] || here;
  var secM = here.match(/^\/[^\/]+\//), sec = secM ? secM[0] : '';
  function markMenu() {
    var m = D.querySelector('[data-mobile]'); if (!m || here === '/') return;
    m.querySelectorAll('nav a[href]').forEach(function (a) {
      var h = (a.getAttribute('href') || '').replace(/^([^#?]*?)\/?([#?].*)?$/, '$1/'), cur = h === here || (h === sec && a.parentElement && a.parentElement.tagName === 'NAV');
      if (cur && !a.hasAttribute('data-hm-cur')) { a.setAttribute('data-hm-cur', ''); if (h === here) a.setAttribute('aria-current', 'page'); }
      else if (!cur && a.hasAttribute('data-hm-cur')) a.removeAttribute('data-hm-cur');
    });
  }
  /* o menu é redesenhado pelo desenho quando abre: tudo idempotente, e o botão procura a lista pelo id ao ser tocado */
  function toggleSub(e) {
    e.preventDefault(); e.stopPropagation();
    var b = e.currentTarget, sub = D.getElementById(b.getAttribute('aria-controls')), a = b.previousElementSibling;
    if (!sub) return;
    var open = b.getAttribute('aria-expanded') !== 'true', name = a ? a.textContent.trim() : '';
    b.setAttribute('aria-expanded', open ? 'true' : 'false');
    b.setAttribute('aria-label', (open ? 'Esconder ' : 'Mostrar ') + name);
    var s = sub.style; clearTimeout(sub.__t);
    if (open) {
      sub.classList.add('hm-open'); s.height = '0px'; var h = sub.scrollHeight; void sub.offsetHeight; s.height = h + 'px';
      sub.__t = setTimeout(function () { s.height = 'auto'; }, RED ? 0 : 320);
    } else {
      s.height = sub.scrollHeight + 'px'; void sub.offsetHeight; sub.classList.remove('hm-open'); s.height = '0px';
    }
  }
  function subMenus() {
    var nav = D.querySelector('[data-mobile] nav'); if (!nav) return;
    [].slice.call(nav.children).forEach(function (sub) {
      if (sub.tagName !== 'DIV') return;
      var a = sub.previousElementSibling, b = null;
      if (a && a.tagName === 'BUTTON') { b = a; a = a.previousElementSibling; }
      if (!a || a.tagName !== 'A') return;
      var id = 'hm-sub-' + (a.getAttribute('href') || '').replace(/[^a-z0-9]+/gi, '');
      if (sub.id !== id) sub.id = id;
      if (!a.classList.contains('hm-has-sub')) a.classList.add('hm-has-sub');
      if (!b) {
        b = D.createElement('button'); b.type = 'button'; b.className = 'hm-sub-btn';
        b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'Mostrar ' + a.textContent.trim());
        nav.insertBefore(b, sub);
      }
      b.setAttribute('aria-controls', id);
      if (!b.__hm) { b.__hm = 1; b.addEventListener('click', toggleSub); }
      if (!sub.classList.contains('hm-sub')) {
        sub.classList.add('hm-sub');
        if (b.getAttribute('aria-expanded') === 'true') { sub.classList.add('hm-open'); sub.style.height = 'auto'; }
      }
    });
  }

  /* 2. textos laterais */
  var secs = [];
  function sides() {
    D.querySelectorAll('[data-marca],[data-device]').forEach(function (el) {
      if (el.__hmS) return;
      var s = [].slice.call(el.querySelectorAll('[data-dev-side]')); if (s.length < 2) return;
      el.__hmS = 1; s[0].setAttribute('data-hm-side', 'l'); s[1].setAttribute('data-hm-side', 'r');
      secs.push({ el: el, l: s[0], r: s[1], vl: -1, vr: -1 });
    });
  }
  var tick = 0;
  function frame() {
    tick = 0; railTick(); ctaTick(); if (!MQ.matches) return;
    var vh = W.innerHeight;
    reel2();
    secs.forEach(function (o) {
      var r = o.el.getBoundingClientRect(); if (r.bottom < -vh || r.top > 2 * vh) return;
      var p = clamp(-r.top / Math.max(1, r.height - vh));
      var end = RED ? 1 : 1 - sm(clamp((p - .88) / .1));
      var l = Math.round((RED ? 1 : sm(clamp((p - .1) / .06))) * end * 100) / 100, rr = Math.round(end * 100) / 100;
      if (l !== o.vl) { o.vl = l; o.l.style.setProperty('--hm-so', l); }
      if (rr !== o.vr) { o.vr = rr; o.r.style.setProperty('--hm-so', rr); }
    });
  }
  function req() { if (!tick) tick = requestAnimationFrame(frame); }

  /* 3. painéis de processo */
  function fade(el, from, to, o) { if (el && el.animate) return el.animate([from, to], o); }
  function steps() {
    D.querySelectorAll('[data-step-v]').forEach(function (root) {
      if (root.__hmA) return; root.__hmA = 1;
      root.addEventListener('click', function (e) {
        if (!MQ.matches || RED) return;
        var t = e.target.closest('[data-t]'); if (!t || t.parentElement !== root || t.getAttribute('aria-expanded') === 'true') return;
        var ps = [].filter.call(root.children, function (c) { return c.hasAttribute('data-t'); });
        var olds = ps.filter(function (p) { return p.getAttribute('aria-expanded') === 'true' || p.classList.contains('hm-closing'); });
        var h0 = ps.map(function (p) { return p.offsetHeight; });
        var top0 = t.getBoundingClientRect().top;
        ps.forEach(function (p, i) {
          if (p.__tr === undefined) p.__tr = p.style.transition;
          p.style.setProperty('transition', 'height .85s ' + EASE + ', background-color .6s ease', 'important');
          p.style.setProperty('height', h0[i] + 'px', 'important');
        });
        olds.forEach(function (p) { p.classList.add('hm-closing'); });
        setTimeout(function () {
          /* o desenho já trocou aria-expanded: medir a altura final do novo painel */
          var h1 = ps.map(function (p) { return p.getAttribute('aria-expanded') === 'true' ? p.scrollHeight : 64; });
          void root.offsetHeight;
          var dy = 0, ti = ps.indexOf(t);
          ps.forEach(function (p, i) { p.style.setProperty('height', h1[i] + 'px', 'important'); if (i < ti) dy += h1[i] - h0[i]; });
          /* saída: o conteúdo do painel que fecha desvanece */
          olds.forEach(function (p) {
            if (p === t) return;
            [].forEach.call(p.children, function (c) {
              if (c.tagName === 'IMG') fade(c, { opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.04)' }, { duration: 500, easing: 'ease', fill: 'both' });
              else if (c.tagName === 'DIV') fade(c, { opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(0,-10px,0)' }, { duration: 300, easing: 'ease', fill: 'both' });
            });
          });
          /* entrada: imagem com fundido e zoom suave, texto a subir (os mesmos tempos do computador) */
          [].forEach.call(t.children, function (c) {
            if (c.tagName === 'IMG') fade(c, { opacity: 0, transform: 'scale(1.08)' }, { opacity: 1, transform: 'scale(1)' }, { duration: 1100, delay: 100, easing: 'ease', fill: 'backwards' });
            else if (c.tagName === 'DIV') fade(c, { opacity: 0, transform: 'translate3d(0,16px,0)' }, { opacity: 1, transform: 'none' }, { duration: 800, delay: 300, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
          });
          var top1 = top0 + dy;
          if (top1 < 80) W.scrollBy({ top: top1 - 88, behavior: 'smooth' });
          clearTimeout(root.__hmT);
          root.__hmT = setTimeout(function () {
            ps.forEach(function (p) {
              p.classList.remove('hm-closing'); p.style.removeProperty('height');
              p.style.removeProperty('transition'); if (p.__tr) p.style.transition = p.__tr;
              if (p.getAttribute('aria-expanded') !== 'true') [].forEach.call(p.children, function (c) { if (c.getAnimations) c.getAnimations().forEach(function (a) { a.cancel(); }); });
            });
          }, 900);
        }, 0);
      }, true);
    });
  }


  /* 4. (2026-11-05) opiniões: a que fica cortada à direita, esbatida (hm-peek) até entrar inteira */
  var IO = 'IntersectionObserver' in W;
  function peeks() {
    if (!IO) return;
    D.querySelectorAll('[data-op-tabs]').forEach(function (list) {
      if (list.__hmP) return; list.__hmP = 1;
      var o = new IntersectionObserver(function (es) {
        es.forEach(function (e) { var rb = e.rootBounds; e.target.classList.toggle('hm-peek', e.intersectionRatio < .92 && (!rb || e.boundingClientRect.right > rb.right - 2)); });
      }, { root: list, threshold: [0, .25, .5, .75, .92, 1] });
      [].forEach.call(list.children, function (t) { if (t.getAttribute('role') === 'tab') o.observe(t); });
    });
  }

  /* 5. galerias horizontais: nº de cartões (Camolas · rótulos usa-o para o texto fixo ocupar toda a fila) */
  function lpN() {
    D.querySelectorAll('[data-lp-track]').forEach(function (t) {
      var n = 0; [].forEach.call(t.children, function (c) { if (c.tagName === 'ARTICLE') n++; });
      if (n && t.__hmN !== n) { t.__hmN = n; t.style.setProperty('--hm-n', n); }
    });
  }

  /* 6. Identidade visual (Camolas e fichas; Branding também tem #identidade, com painéis data-step-v): no telemóvel a imagem nova
     abre-se a partir do centro (antes cada uma fechava-se para a sua faixa e, ao mudar, ficava uma faixa da anterior por cima).
     A anterior fica inteira por baixo até a nova a tapar (CSS: transição com atraso nas que estão em z-index 1). */
  function curtains() {
    D.querySelectorAll('section#identidade[data-tone] [data-step]:not([data-step-v]) > div:first-child > div[data-x]').forEach(function (el) {
      var off = el.getAttribute('data-off') || '';
      if (el.__hmOff === undefined) el.__hmOff = off;
      var want = MQ.matches ? el.__hmOff.replace(/inset\([^)]*\)/, 'inset(50% 0 50% 0)') : el.__hmOff;
      if (off === want) return;
      el.setAttribute('data-off', want);
      var m = want.match(/clip-path:\s*([^;]+)/);
      if (m && el.style.zIndex === '1') el.style.clipPath = m[1];
    });
  }

  /* 7. vídeos com preload="none": começam a carregar ecrã e meio antes de aparecerem (o desenho só os pedia ao chegar) */
  var vio = IO ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var v = e.target; vio.unobserve(v);
      if (v.getAttribute('preload') !== 'none') return;
      v.setAttribute('preload', 'auto');
      var r = v.getBoundingClientRect();
      try { if (v.paused && v.readyState === 0 && (r.top > W.innerHeight || r.bottom < 0)) v.load(); } catch (x) {}
    });
  }, { rootMargin: '100% 0px 100% 0px' }) : null;
  function vids() {
    if (!vio) return;
    D.querySelectorAll('video').forEach(function (v) { if (MQ.matches) movil(v); });
    D.querySelectorAll('video[preload="none"]').forEach(function (v) { if (!v.__hmV) { v.__hmV = 1; vio.observe(v); } });
  }

  /* 8. Camolas · barra «Neste projeto»: o desenho só a mostra a partir de 900 px; aqui também no telemóvel */
  var rail = null, railA = [], railS = [];
  function railTick() {
    if (W.innerWidth >= 900) return;
    if (!rail || !rail.isConnected) { rail = D.querySelector('[data-pidx]'); railA = []; railS = []; } if (!rail) return;
    if (!railA.length) { railA = [].slice.call(rail.querySelectorAll('[data-pidx-a]')); railS = railA.map(function (a) { return D.querySelector(a.getAttribute('href')); }); }
    var vh = W.innerHeight, f = railS[0], l = railS[railS.length - 1]; if (!f || !l) return;
    var show = f.getBoundingClientRect().top < vh * .6 && l.getBoundingClientRect().bottom > vh * .4;
    if (rail.__hmShow !== show) { rail.__hmShow = show; rail.classList.toggle('hm-show', show); }
    if (!show) return;
    var act = 0; railS.forEach(function (s, k) { if (s && s.getBoundingClientRect().top <= vh * .45) act = k; });
    if (rail.__hmAct === act) return; rail.__hmAct = act;
    railA.forEach(function (a, k) { if (k === act) { a.setAttribute('data-hm-on', ''); a.setAttribute('aria-current', 'true'); } else { a.removeAttribute('data-hm-on'); a.removeAttribute('aria-current'); } });
    var li = railA[act].parentElement;
    rail.scrollTo({ left: Math.max(0, li.offsetLeft - (rail.clientWidth - li.offsetWidth) / 2), behavior: RED ? 'auto' : 'smooth' });
  }


  /* 9. (2026-11-05, 3.ª ronda) telemóvel: vídeos mais leves e capturas novas do site da Adega Camolas (uploads/hm-media/movil/) */
  var MV = '/wp-content/uploads/hm-media/movil/';
  var VMAP = {
    'hortela_magenta-showreel-clip_2025.mp4': 'showreel-clip-2025-movil',
    'hortelamagenta_portfolio_marca_camolas_video.mp4': 'camolas-filme-movil',
    'hortelamagenta-joao-bordeira-filme-camolas-design-label-small.mp4': 'camolas-joao-bordeira-movil',
    'hortelamagenta_portfolio_marca_camolas_catalogo.mp4': 'camolas-catalogo-movil',
    'hortelamagenta_portfolio_marca_camolas_site_04.mp4': 'camolas-site-04-movil',
    'hortelamagenta_portfolio_marca_alsilgroup_estacionario.mp4': 'alsil-estacionario-movil',
    'hortelamagenta_portfolio_marca_farinhafirmos_farinha_sacos_03.mp4': 'farinha-sacos-movil',
    'hortelamagenta_portfolio_marca_alsilgroup_video.mp4': 'alsil-video-mini',
    'HM-reel_2020.mp4': 'hm-reel-2020-movil'
  };
  /* cinta de miniaturas de Design Web (#conteudos): versões ainda mais pequenas */
  var MINI = { 'camolas-filme-movil': 'camolas-filme-mini', 'camolas-joao-bordeira-movil': 'camolas-joao-bordeira-mini' };
  var SMAP = { '99266298c7a73406.jpg': 'camolas-site-vinhos-movil.webp', '26d667bc8ea1fccf.jpg': 'camolas-site-regiao-movil.webp', '4c058854c64f119c.jpg': 'camolas-site-experiencias-movil.webp' };
  function movil(v) {
    var src = v.getAttribute('src') || '', f = src.split('/').pop(), name = src.indexOf(MV) === 0 ? f.replace(/\.mp4$/, '') : VMAP[f];
    if (!name) return;
    if (MINI[name] && v.closest('#conteudos')) name = MINI[name];
    if (!v.getAttribute('poster')) v.setAttribute('poster', MV + 'posters/' + name + '.webp');
    if (src === MV + name + '.mp4') return;
    var playing = !v.paused; v.setAttribute('src', MV + name + '.mp4');
    if (playing) { var pr = v.play && v.play(); if (pr && pr.catch) pr.catch(function () {}); }
  }
  function shots() {
    if (!MQ.matches) return;
    D.querySelectorAll('#digital picture source[srcset]').forEach(function (s) {
      var f = (s.getAttribute('srcset') || '').split('/').pop();
      if (!SMAP[f]) return;
      s.setAttribute('srcset', MV + SMAP[f]); s.setAttribute('type', 'image/webp'); s.setAttribute('width', '390'); s.setAttribute('height', '3200');
    });
  }

  /* 10. barra fixa «Pedir orçamento · Ligar» no telemóvel (aparece depois do primeiro ecrã; some no rodapé e em /contacto/) */
  var cta = null;
  function ctaBar() {
    if (cta || here === '/contacto' || here.indexOf('/contacto/') === 0 || here.indexOf('/obrigado/') === 0 || !D.body) return;
    cta = D.createElement('nav'); cta.className = 'hm-cta'; cta.setAttribute('aria-label', 'Contacto rápido');
    cta.innerHTML = '<a class="hm-cta-main" href="/contacto">Pedir orçamento</a>' +
      '<a href="tel:+351211806292" aria-label="Ligar para a Hortelã Magenta: (+351) 211 806 292"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>Ligar</a>';
    D.body.appendChild(cta);
  }
  function ctaTick() {
    if (!cta) return;
    var on = false;
    if (MQ.matches && !D.querySelector('[data-mobile][aria-hidden="false"]')) {
      var vh = W.innerHeight, ft = D.querySelector('footer[data-screen-label], [data-screen-label*="Footer"]'), ct = D.getElementById('contacto');
      on = W.scrollY > vh * .6;
      if (on && ft && ft.getBoundingClientRect().top < vh) on = false;
      if (on && ct) { var r = ct.getBoundingClientRect(); if (r.top < vh * .7 && r.bottom > vh * .3) on = false; }
      /* secções de ecrã inteiro com botões em baixo (galeria de trabalhos, showreel): a barra não as tapa */
      if (on) [].forEach.call(D.querySelectorAll('#trabalhos-galeria, [data-reel], [data-hm-scroll], [data-hm-reel2]'), function (z) { var q = z.getBoundingClientRect(); if (q.top < vh - 60 && q.bottom > 80) on = false; });
    }
    if (cta.__on !== on) { cta.__on = on; cta.classList.toggle('hm-on', on); D.documentElement.classList.toggle('hm-cta-up', on); }
  }

  /* 11. Projetos · galeria filtrada: quando um projeto se repete, mostra outra fotografia do mesmo projeto */
  var PFX = '/wp-content/uploads/hm-media/hortelamagenta.pt/media/pages/projetos/';
  var POOL = {"livro-vilamoura":["09122571f9-1701272616/livro-vilamoura-cover-1800x.webp","6edf468bf6-1701272616/livro-vilamoura-img_02-950x.webp"],"imperalum":["7bae5f7d33-1739317592/hortelamagenta_portfolio_marca_imperalum_estacionario_01-1900x.webp","f3800cf11d-1739317292/hortelamagenta_portfolio_marca_imperalum_foto_01-1900x.webp","14bf0e96c3-1740759289/hortelamagenta_portfolio_marca_imperalum_banner_02-2400x.webp"],"knowledgebiz":["321a9cd129-1711539290/hortelamagenta_portfolio_marca_knowledgebiz_estacionario-1900x.webp","ee282865f6-1711539355/hortelamagenta_portfolio_marca_knowledgebiz_site_01-1900x.webp","41d543fd60-1711376064/hortelamagenta_portfolio_marca_knowledgebiz_banner-1900x.webp","acb8f0ddc8-1712331803/hortelamagenta_portfolio_marca_knowledgebiz_site_03-1900x.webp"],"camara-municipal-de-almada-roteiro":["ca85983fc0-1737996772/hortelamagenta_portfolio_marca_camera-municipal-de-almada_roteiro_capa-1200x.webp"],"consulai":["f492899131-1721829424/hortelamagenta_portfolio_marca_consulai_estacionario-1900x.webp","555bf500a9-1721821692/hortelamagenta_portfolio_marca_consulai_bottle-1900x.webp"],"farinhas-firmos":["7f27a0d0e0-1733915142/hortelamagenta_portfolio_marca_farinhafirmos_site_05-1900x.webp","12345640cf-1733915142/hortelamagenta_portfolio_marca_farinhafirmos_fabrica_09-950x.webp","20cfd38b8a-1733915142/hortelamagenta_portfolio_marca_farinhafirmos_calendario-1900x.webp","fd75baaf78-1736160048/hortelamagenta_portfolio_marca_farinhafirmos_fabrica-1900x.webp","e3a534ab47-1733915142/firmos_20210825_0055_hr_lr-1900x.webp","16f823843a-1733915142/hortelamagenta_portfolio_marca_farinhafirmos_redessociais_02-1900x.webp","0d8085f2b6-1733915142/hortelamagenta_portfolio_marca_farinhafirmos_farinha_sacos_02-1900x.webp","0d8085f2b6-1733915142/hortelamagenta_portfolio_marca_farinhafirmos_farinha_sacos_02-2400x.webp","8519297690-1733915142/hortelamagenta_portfolio_marca_farinhafirmos_fabrica_11-950x.webp"],"alinea":["0551698f70-1712332751/hortelamagenta_portfolio_alinea_capa-1200x.webp","6d50161d47-1710332766/hortelamagenta_portfolio_alinea_foto_01-950x.webp","33c4775e47-1710332840/hortelamagenta_portfolio_alinea_site_03-1900x.webp","dbafb4fd83-1710332713/hortelamagenta_portfolio_alinea_foto_03-950x.webp","07b0800a86-1710332776/hortelamagenta_portfolio_alinea_foto_02-950x.webp","8fb573ecfc-1710332790/hortelamagenta_portfolio_alinea_site_01-1900x.webp","9de4876d63-1710332653/hortelamagenta_portfolio_alinea_estacionario-1900x.webp"],"hospital-garcia-de-orta":["f7fbbaa315-1718375214/hortelamagenta_portfolio_marca_hgo_foto_01-950x.webp","c27930cb86-1736937441/hortelamagenta_portfolio_marca_hgo_capa-1200x.webp"],"documentos-normativos-imt":["ed2aa16f83-1736435754/hortelamagenta_portfolio_marca_imt_fasciaculo_capa-1200x.webp","2017b46299-1736432908/hortelamagenta_portfolio_marca_imt_fasciaculo_livro_01-1900x.webp"],"croma":["9377ea8d5d-1716976133/hortelamagenta_portfolio_marca_croma_foto-1900x.webp","78fb3bf26c-1716976201/hortelamagenta_portfolio_marca_croma_banner_02-2400x.webp"],"alsil":["d2144ed056-1734532126/alsilgroup_portfolio_marca_display-2400x.webp","be5cc9f6bd-1734959174/alsilgroup_portfolio_marca_stand-1900x.webp","979b7fe850-1734105167/hortelamagenta_portfolio_marca_alsilgroup_fabrica_01-1900x.webp","9c1cb9e731-1734105140/hortelamagenta_portfolio_marca_alsilgroup_cartao-de-visita-1900x.webp","2a93ca4ffe-1734715205/hortelamagenta_portfolio_marca_alsilgroup_fabrica_08-950x.webp","c2f6dc93f5-1734526716/hortelamagenta_portfolio_marca_alsilgroup_fabrica_04-950x.webp"],"camolas":["8ff25d922e-1736263859/hortelamagenta_portfolio_marca_camolas_garrafeira_02-1900x.webp","8065f08070-1736418209/hortelamagenta_portfolio_marca_camolas_cobaia_01-1900x.webp","be69d0f63a-1736268673/hortelamagenta_portfolio_marca_camolas_garrafeira_03-950x.webp","bd22f22426-1740738083/hortelamagenta_portfolio_marca_camolas_site_01-1900x.webp","93fc94cba4-1736267817/hortelamagenta_portfolio_marca_camolas_site_02-1900x.webp","0a24e03049-1740739416/hortelamagenta_portfolio_marca_camolas_monocasta_syrah_01-950x.webp","77614d917d-1736329416/hortelamagenta_portfolio_marca_camolas_grande-escolha_01-1900x.webp","2d4be057fa-1736177003/hortelamagenta_portfolio_marca_camolas_rollup-1900x.webp","b13a072826-1736418294/hortelamagenta_portfolio_marca_camolas_cobaia_03-1900x.webp","feffce8393-1736335730/hortelamagenta_portfolio_marca_camolas_moscatel-5-anos_04-1900x.webp"],"queijaria-da-sao":["bec50ba50e-1725318903/hortelamagenta_portfolio_marca_queijariadasao_site_01-1900x.webp","4146df1010-1725294355/hortelamagenta_portfolio_marca_queijariadasao_foto_06-1900x.webp","d71896b407-1725371731/hortelamagenta_portfolio_marca_queijariadasao_rotulos-1900x.webp","7686824007-1725283017/hortelamagenta_portfolio_marca_queijariadasao_veiculo-1900x.webp","57a9fce544-1725292582/hortelamagenta_portfolio_marca_queijariadasao_site_02-1900x.webp","dcbe49e55a-1725292989/hortelamagenta_portfolio_marca_queijariadasao_foto_05-1900x.webp"]};
  var used = {};
  function variety() {
    if (!MQ.matches) return;
    var mad = D.querySelector('[data-mad]'); if (!mad) return;
    if (!mad.__hmMo && W.MutationObserver) { mad.__hmMo = new MutationObserver(function () { used = {}; setTimeout(variety, 0); }); mad.__hmMo.observe(mad, { childList: true }); }
    mad.querySelectorAll('[data-madf] > a[aria-hidden="true"]').forEach(function (a) {
      if (a.__hmV) return; a.__hmV = 1;
      var m = (a.getAttribute('href') || '').match(/\/projetos\/([^\/?#]+)/); if (!m || !POOL[m[1]]) return;
      var slug = m[1], list = POOL[slug], img = a.querySelector('img'); if (!img) return;
      var cur = img.getAttribute('src') || '';
      /* roda pelas fotografias do projeto, a começar pelas que ainda não apareceram (a capa já está à vista) */
      var u = used[slug] || (used[slug] = { n: 0, cover: cur.split('/').pop() });
      var opts = list.filter(function (f) { return f.split('/').pop() !== u.cover; }); if (!opts.length) return;
      var f = opts[u.n++ % opts.length];
      img.removeAttribute('srcset'); img.setAttribute('src', PFX + slug + '/' + f);
    });
  }


  /* 12. (2026-11-05, 4.ª ronda) setas: opiniões (anterior/seguinte) e filtros de Projetos (deslizar a fila) */
  /* setas finas e compridas (5.ª ronda) */
  var SVG_L = '<svg viewBox="0 0 44 12" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M44 6H1.5M7 .5 1.5 6 7 11.5"/></svg>';
  var SVG_R = '<svg viewBox="0 0 44 12" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M0 6h42.5M37 .5 42.5 6 37 11.5"/></svg>';
  function mkArrows(labelPrev, labelNext) {
    var n = D.createElement('div'); n.className = 'hm-arrows';
    n.innerHTML = '<button type="button" aria-label="' + labelPrev + '">' + SVG_L + '</button><button type="button" aria-label="' + labelNext + '">' + SVG_R + '</button>';
    return n;
  }
  function opArrows() {
    D.querySelectorAll('[data-op-tabs]').forEach(function (list) {
      /* um só par de setas por lista: se o desenho voltou a pintar a lista, as setas antigas saem */
      [].forEach.call(list.parentNode.querySelectorAll(':scope > .hm-arrows'), function (o) { if (o.__list !== list) o.remove(); });
      if (list.__hmArr && list.__hmArr.isConnected) return;
      var nav = mkArrows('Opinião anterior', 'Opinião seguinte'), b = nav.children; nav.__list = list;
      list.parentNode.insertBefore(nav, list.nextSibling); list.__hmArr = nav;
      /* 2026-12-23: o número da opinião («01 / 06») vem para aqui, debaixo dos nomes; segue o contador do desenho */
      var sec = list.closest('section'), src = sec && sec.querySelector('[data-op-count]');
      if (src) { var nn = D.createElement('span'); nn.className = 'hm-op-n'; nn.setAttribute('aria-live', 'polite'); nav.appendChild(nn); /* ao fim: as setas são nav.children[0] e [1]; o CSS põe o número à esquerda */
        var sync = function () { nn.textContent = (src.textContent || '').replace(/\s+/g, ' ').trim(); }; sync();
        if (W.MutationObserver) new MutationObserver(sync).observe(src, { childList: true, characterData: true, subtree: true }); }
      function tabs() { return [].filter.call(list.children, function (t) { return t.getAttribute('role') === 'tab'; }); }
      function cur() { var t = tabs(); for (var i = 0; i < t.length; i++) if (t[i].getAttribute('aria-selected') === 'true') return i; return 0; }
      function show(i) { var t = tabs(); if (!t[i]) return; list.scrollTo({ left: t[i].offsetLeft - t[0].offsetLeft, behavior: RED ? 'auto' : 'smooth' }); }
      function state() { var i = cur(), n = tabs().length; b[0].disabled = i <= 0; b[1].disabled = i >= n - 1; }
      function go(d) { var t = tabs(), i = Math.max(0, Math.min(t.length - 1, cur() + d)); if (t[i]) { t[i].click(); show(i); } setTimeout(state, 50); }
      b[0].addEventListener('click', function () { go(-1); }); b[1].addEventListener('click', function () { go(1); });
      if (W.MutationObserver) new MutationObserver(function () { state(); }).observe(list, { attributes: true, subtree: true, attributeFilter: ['aria-selected'] });
      state();
    });
  }
  function filterArrows() {
    D.querySelectorAll('#filtros ol[role="group"]').forEach(function (ol) {
      var g = ol.parentNode; if (!g) return;
      [].forEach.call(g.querySelectorAll(':scope > .hm-arrows'), function (o) { if (o.__list !== ol) o.remove(); });
      if (ol.__hmArr && ol.__hmArr.isConnected) return;
      var name = (g.querySelector(':scope > p') || {}).textContent || '';
      var nav = mkArrows('Ver opções anteriores de ' + name.trim(), 'Ver mais opções de ' + name.trim()), b = nav.children;
      nav.__list = ol; g.appendChild(nav); ol.__hmArr = nav;
      function state() { var max = ol.scrollWidth - ol.clientWidth - 2; b[0].disabled = ol.scrollLeft <= 2; b[1].disabled = ol.scrollLeft >= max; }
      b[0].addEventListener('click', function () { ol.scrollBy({ left: -ol.clientWidth * .7, behavior: RED ? 'auto' : 'smooth' }); });
      b[1].addEventListener('click', function () { ol.scrollBy({ left: ol.clientWidth * .7, behavior: RED ? 'auto' : 'smooth' }); });
      ol.addEventListener('scroll', state, { passive: true }); W.addEventListener('resize', state); state();
    });
  }


  /* 10. Sobre · «Também confiaram em nós» (5.ª ronda): os nomes arrumam-se em linhas equilibradas, sem buracos grandes.
     Recalcula-se com a largura; as regras vão numa folha própria (o desenho pode voltar a pintar a lista). */
  var packSig = '';
  function balance(w, L, cap) {
    var ids = w.map(function (x, i) { return i; }).sort(function (a, b) { return w[b] - w[a]; });
    var lines = [], sums = [], l;
    for (l = 0; l < L; l++) { lines.push([]); sums.push(0); }
    ids.forEach(function (i) { var m = 0; for (var q = 1; q < L; q++) if (sums[q] < sums[m]) m = q; lines[m].push(i); sums[m] += w[i]; });
    for (var it = 0; it < 300; it++) {
      var hi = 0; for (l = 1; l < L; l++) if (sums[l] > sums[hi]) hi = l;
      var done = false;
      for (var o = 0; o < L && !done; o++) {
        if (o === hi) continue;
        for (var a = 0; a < lines[hi].length && !done; a++) {
          var ia = lines[hi][a];
          if (lines[hi].length > 1 && sums[o] + w[ia] < sums[hi] - .5) { lines[hi].splice(a, 1); lines[o].push(ia); sums[hi] -= w[ia]; sums[o] += w[ia]; done = true; break; }
          for (var b = 0; b < lines[o].length; b++) {
            var ib = lines[o][b], d = w[ia] - w[ib];
            if (d > .5 && sums[o] + d < sums[hi] - .5) { lines[hi][a] = ib; lines[o][b] = ia; sums[hi] -= d; sums[o] += d; done = true; break; }
          }
        }
      }
      if (!done) break;
    }
    for (l = 0; l < L; l++) if (sums[l] > cap || !lines[l].length) return null;
    return { lines: lines, sums: sums };
  }
  function packClients() {
    var ul = D.querySelector('#opinioes ul[data-fw]'); if (!ul) return;
    var kids = [].slice.call(ul.children), lis = kids.filter(function (e) { return e.tagName === 'LI'; }), n = lis.length; if (n < 3) return;
    var Wd = ul.clientWidth; if (!Wd) return;
    var w = lis.map(function (li) { return li.getBoundingClientRect().width; });
    var sig = Wd + ':' + w.map(function (x) { return Math.round(x * 10); }).join(','); if (sig === packSig) return; packSig = sig;
    var cap = Wd - 2, tot = 0, res = null, L; w.forEach(function (x) { tot += x; });
    for (L = Math.max(1, Math.ceil(tot / cap)); L <= n && !res; L++) res = balance(w, L, cap);
    if (!res) return;
    var order = res.lines.map(function (ln, k) { return { ln: ln.slice().sort(function (a, b) { return a - b; }), s: res.sums[k] }; });
    order.sort(function (a, b) { return a.ln[0] - b.ln[0]; });
    var css = '', k = 0;
    order.forEach(function (o) {
      o.ln.forEach(function (i, j) {
        var sel = '#opinioes ul[data-fw] > li:nth-child(' + (kids.indexOf(lis[i]) + 1) + ')';
        css += sel + '{order:' + (k++) + '}';
        if (j === o.ln.length - 1) css += sel + '{margin-right:' + Math.max(0, Wd - o.s - 2).toFixed(1) + 'px}' + sel + '::after{visibility:hidden}';
      });
    });
    var st = D.getElementById('hm-pack'); if (!st) { st = D.createElement('style'); st.id = 'hm-pack'; D.head.appendChild(st); }
    if (st.textContent !== css) st.textContent = css;
  }


  /* 11. (6.ª ronda) mão de «deslizar» no telemóvel: aparece, desliza e desaparece até a pessoa mexer na galeria */
  var HAND = '<svg viewBox="-2 -7 28 31" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 -3h12M5 -6 2 -3l3 3M11 -6l3 3-3 3"/><path d="M22 14a8 8 0 0 1-8 8"/><path d="M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1"/><path d="M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10"/><path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>';
  var handIO = W.IntersectionObserver ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var tr = e.target, h = tr.__hmHand; if (!h || !h.isConnected || tr.__hmSwiped) return;
      if (e.isIntersecting && e.intersectionRatio > .55) {
        if (tr.closest('#rotulos, #aplicacoes')) { var im = tr.querySelector('article [data-lpi]') || tr.querySelector('article'); if (im) { var hr = h.parentElement.getBoundingClientRect(), ir = im.getBoundingClientRect(); h.style.top = (ir.top - hr.top + ir.height / 2) + 'px'; h.style.left = Math.min(W.innerWidth * .62, ir.left - hr.left + ir.width / 2) + 'px'; } }
        h.classList.remove('hm-go'); void h.offsetWidth; h.classList.add('hm-go');
      } else if (!e.isIntersecting) h.classList.remove('hm-go');
    });
  }, { threshold: [0, .6] }) : null;
  function hands() {
    if (!MQ.matches || !handIO) return;
    D.querySelectorAll('#trabalhos-galeria [data-lp-track], #rotulos [data-lp-track], #aplicacoes [data-lp-track]').forEach(function (tr) {
      var host = tr.parentElement; if (!host) return;
      /* se o desenho voltou a pintar a galeria, a mão antiga sai */
      if (tr.__hmHand && tr.__hmHand.isConnected) { [].forEach.call(host.querySelectorAll(':scope > .hm-hand'), function (o) { if (o !== tr.__hmHand) o.remove(); }); return; }
      [].forEach.call(host.querySelectorAll(':scope > .hm-hand'), function (o) { o.remove(); });
      var h = D.createElement('span'); h.className = 'hm-hand'; h.setAttribute('aria-hidden', 'true'); h.innerHTML = HAND;
      host.appendChild(h); tr.__hmHand = h; h.__tr = tr;
      if (!tr.__hmHandOn) {
        tr.__hmHandOn = 1;
        tr.addEventListener('scroll', function () { if (tr.scrollLeft > 24 && !tr.__hmSwiped) { tr.__hmSwiped = 1; if (tr.__hmHand) { tr.__hmHand.classList.remove('hm-go'); tr.__hmHand.style.display = 'none'; } } }, { passive: true });
        handIO.observe(tr);
      }
    });
  }

  /* 12. (6.ª ronda) Sobre · Equipa: o nome passa por trás, em fila; a velocidade é a mesma para todos os nomes */
  function teamNames() {
    var els = [].slice.call(D.querySelectorAll('#equipa [data-stack] > div[aria-hidden] > span')).map(function (s) { return { el: s, name: s.textContent.trim(), px: 42 }; });
    D.querySelectorAll('#equipa ul > li > div').forEach(function (d) { var h3 = d.querySelector('h3'); if (h3) els.push({ el: d, name: h3.textContent.trim(), px: 34, pseudo: 1 }); });
    els.forEach(function (o) {
      if (!o.name || o.name.indexOf('{{') > -1) return;
      if (o.el.getAttribute('data-hm-name') !== o.name) o.el.setAttribute('data-hm-name', o.name);
      if (o.el.__hmDur) return;
      var w = o.pseudo ? parseFloat(getComputedStyle(o.el, '::before').width) : o.el.scrollWidth;
      if (!(w > 0)) return;
      o.el.__hmDur = Math.max(18, Math.round(w / 4 / o.px));
      o.el.style.setProperty('--hm-dur', o.el.__hmDur + 's');
    });
  }


  /* 13. (7.ª ronda) Home · segundo showreel: a janela abre-se ao descer, como o Filme de Camolas; o vídeo fica inteiro */
  var r2Try = 0;
  function reel2() {
    var s = D.querySelector('[data-hm-reel2]'); if (!s) return;
    var st = s.firstElementChild, md = s.querySelector('[data-hm-r2-media]'), v = md && md.querySelector('video'), ui = s.querySelector('[data-hm-r2-ui]'); if (!st || !md) return;
    var r = s.getBoundingClientRect(), vh = st.clientHeight || W.innerHeight, vw = st.clientWidth || W.innerWidth;
    if (r.bottom < -vh || r.top > 2 * vh) { if (v && !v.paused) v.pause(); return; }
    var lead = vh * .25, p = RED ? 1 : clamp((lead - r.top) / Math.max(1, r.height - vh + lead)), x = clamp(p / .74), e = RED ? 1 : x * x * (3 - 2 * x);
    var w0 = vw * .76, h0 = Math.min(vh * .42, w0 * 9 / 16), w = w0 + (vw - w0) * e, h = h0 + (vh - h0) * e, ix = (vw - w) / 2, it = (vh - h) / 2;
    var cp = 'inset(' + it.toFixed(1) + 'px ' + ix.toFixed(1) + 'px)'; md.style.clipPath = cp; md.style.webkitClipPath = cp;
    if (v) v.style.transform = 'scale(' + (1.18 - .18 * e).toFixed(3) + ')';
    if (ui) ui.style.opacity = e > .85 ? 1 : 0;
    if (v && v.paused && !s.__hmUserPaused && r.top < vh * .8 && r.bottom > vh * .2) {
      var nw = Date.now(); if (nw - r2Try > 800) { r2Try = nw; v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); var pr = v.play && v.play(); if (pr && pr.catch) pr.catch(function () {}); }
    }
  }
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-hm-r2-toggle]'); if (!b) return;
    var s = b.closest('[data-hm-reel2]'), v = s && s.querySelector('video'); if (!v) return;
    if (v.paused) { s.__hmUserPaused = false; v.muted = true; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else { v.pause(); s.__hmUserPaused = true; }
  });

  /* 14. (7.ª ronda) Camolas · Rótulos: setas (as mesmas das opiniões), além da mão */
  function rotArrows() {
    if (!MQ.matches) return;
    /* Camolas · Rótulos e, desde 2026-11-26, «Aplicações» das fichas (o mesmo carrossel com o dedo no telemóvel) */
    [['#rotulos', 'Rótulo anterior', 'Rótulo seguinte'], ['#aplicacoes', 'Imagem anterior', 'Imagem seguinte']].forEach(function (cfg) {
      var tr = D.querySelector(cfg[0] + ' [data-lp-track]'); if (!tr) return;
      var host = tr.parentElement; if (!host) return;
      /* por baixo das imagens, fora da faixa que desliza (assim não se mexem) */
      [].forEach.call(D.querySelectorAll(cfg[0] + ' .hm-arrows'), function (o) { if (o !== tr.__hmArr) o.remove(); });
      if (tr.__hmArr && tr.__hmArr.isConnected) return;
      var nav = mkArrows(cfg[1], cfg[2]), b = nav.children; nav.classList.add('hm-arrows-rot'); host.insertBefore(nav, tr.nextSibling); tr.__hmArr = nav;
      function stepW() { var a = tr.querySelector('article'); return a ? a.getBoundingClientRect().width + (parseFloat(getComputedStyle(tr).columnGap) || 0) : tr.clientWidth * .8; }
      function state() { var max = tr.scrollWidth - tr.clientWidth - 2; b[0].disabled = tr.scrollLeft <= 2; b[1].disabled = tr.scrollLeft >= max; }
      b[0].addEventListener('click', function () { tr.scrollBy({ left: -stepW(), behavior: RED ? 'auto' : 'smooth' }); });
      b[1].addEventListener('click', function () { tr.scrollBy({ left: stepW(), behavior: RED ? 'auto' : 'smooth' }); });
      tr.__hmArrState = state;
      if (!tr.__hmArrOn) { tr.__hmArrOn = 1; tr.addEventListener('scroll', function () { if (tr.__hmArrState) tr.__hmArrState(); }, { passive: true }); }
      state();
    });
  }

  /* 15. (7.ª ronda) Camolas · Anúncios: a imagem abre-se quando chega à altura dos olhos (o desenho abria-a logo ao entrar no ecrã) */
  var lateIO = null, lateLast = -1;
  var FROMS = ['inset(100% 0 0 0)', 'inset(0 0 100% 0)', 'inset(0 100% 0 0)', 'inset(0 0 0 100%)', 'inset(50% 50% 50% 50%)', 'inset(0 100% 100% 0)', 'inset(100% 0 0 100%)'];
  function lightUp(el) {
    var k; do { k = Math.floor(Math.random() * FROMS.length); } while (k === lateLast); lateLast = k;
    el.classList.add('hm-lit');
    if (!el.animate) return;
    /* 2026-12-14: mais suave (cortina com fundido, curva suave, zoom de 6 % em vez de 22 %) */
    el.animate([{ clipPath: FROMS[k], opacity: 0 }, { clipPath: 'inset(0 0 0 0)', opacity: 1 }], { duration: 1600, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'backwards' });
    var z = el.querySelector('[data-zoom]'); if (z) z.animate([{ transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 2200, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'backwards' });
  }
  function lateAds() {
    if (!MQ.matches || RED || !IO) return;
    var els = D.querySelectorAll('#anuncios [data-m="swap-inline"]'); if (!els.length) return;
    if (!lateIO) { D.documentElement.classList.add('hm-late-on'); lateIO = new IntersectionObserver(function (es) { es.forEach(function (e) { /* 2026-12-14: também se, ao descer depressa, já passou a zona sem lá ter estado (ficava escondida) */ if (!e.isIntersecting && !(e.rootBounds && e.boundingClientRect.bottom < e.rootBounds.top + 1)) return; lateIO.unobserve(e.target); lightUp(e.target); }); }, { rootMargin: '0px 0px -45% 0px' }); }
    [].forEach.call(els, function (el) { if (el.__hmLate || el.classList.contains('hm-lit')) return; el.__hmLate = 1; lateIO.observe(el); });
    /* 2026-12-23: ao descer muito depressa uma imagem pode saltar de baixo do ecrã para cima dele sem nunca o cruzar (o observador
       não avisa): ao fazer scroll, acende-se qualquer imagem ainda por acender que já tenha passado a zona */
    if (!lateAds.__sc) { lateAds.__sc = 1; var lt = 0; W.addEventListener('scroll', function () { if (lt) return; lt = setTimeout(function () { lt = 0;
      [].forEach.call(D.querySelectorAll('#anuncios [data-m="swap-inline"]:not(.hm-lit)'), function (el) { if (el.getBoundingClientRect().top < W.innerHeight * .55) { if (lateIO) lateIO.unobserve(el); lightUp(el); } }); }, 120); }, { passive: true }); }
  }

  /* 16. (8.ª ronda, 2026-11-23) Sobre · os dois showreels: separadores «2025» (novo, por omissão) e «2020» (antigo) junto ao botão do som.
     Computador: os vídeos completos. Telemóvel: as versões leves; o de 2025 leve não tem som, por isso ao ativar o som passa ao completo. */
  var R25 = '/wp-content/uploads/hm-media/hortelamagenta.pt/media/pages/home/0765d0a2b4-1740654579/hortela_magenta-showreel_2025.mp4';
  var R20 = '/wp-content/uploads/hm-media/nostalgia.hortelamagenta.pt/old/wp-content/themes/hortelamagenta/static/vids/HM-reel_2020.mp4';
  var REELS = { '2025': { pc: R25, m: MV + 'showreel-clip-2025-movil.mp4', poster: MV + 'posters/showreel-clip-2025-movil.webp', mute: true }, '2020': { pc: R20, m: MV + 'hm-reel-2020-movil.mp4', poster: MV + 'posters/hm-reel-2020-movil.webp' } };
  var reelCur = '2025';
  function reelSet(v, k, keepSound) {
    var r = REELS[k], playing = !v.paused, src = MQ.matches ? (keepSound && r.mute ? r.pc : r.m) : r.pc;
    reelCur = k;
    if (MQ.matches) v.setAttribute('poster', r.poster); else v.removeAttribute('poster');
    if (v.getAttribute('src') !== src) { v.setAttribute('src', src); v.load(); if (playing || keepSound) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } }
    D.querySelectorAll('.hm-reels button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-k') === k ? 'true' : 'false'); });
  }
  function reels() {
    var v = D.querySelector('[data-sobre-reel]'); if (!v) return;
    var sec = v.closest('section'), h2 = sec && sec.querySelector('h2'); if (!h2) return;
    var row = h2.parentElement;
    if (!row.querySelector('.hm-reels')) {
      var g = D.createElement('div'); g.className = 'hm-reels'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Escolher showreel');
      ['2025', '2020'].forEach(function (k) {
        var b = D.createElement('button'); b.type = 'button'; b.setAttribute('data-k', k); b.textContent = k;
        g.appendChild(b);
      });
      h2.insertAdjacentElement('afterend', g);
    }
    /* clique por delegação: o desenho pode voltar a montar o cabeçalho (copiando o HTML) e os listeners dos botões perdiam-se */
    if (!D.__hmReelClick) {
      D.__hmReelClick = 1;
      D.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('.hm-reels button'); if (!b) return; var w = D.querySelector('[data-sobre-reel]'); if (w) reelSet(w, b.getAttribute('data-k'), !w.muted); }, true);
    }
    if (!v.__hmReel) {
      v.__hmReel = 1;
      /* som ativado no telemóvel com o 2025 leve (sem som): passa ao completo */
      v.addEventListener('volumechange', function () { if (MQ.matches && !v.muted && REELS[reelCur].mute && v.getAttribute('src') !== REELS[reelCur].pc) reelSet(v, reelCur, true); });
    }
    var want = MQ.matches ? REELS[reelCur].m : REELS[reelCur].pc, now = v.getAttribute('src') || '';
    if (now !== want && now !== REELS[reelCur].pc) reelSet(v, reelCur, false);
    else D.querySelectorAll('.hm-reels button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-k') === reelCur ? 'true' : 'false'); });
  }

  /* 17. (8.ª ronda) Camolas · O site: os tramos das capturas são lazy; ecrã e meio antes da secção passam a eager
     (dentro da moldura recortada o navegador só os pediria ao aparecer, e ficariam brancos ao passar depressa) */
  var shotIO = null;
  function shotsWarm() {
    var sec = D.getElementById('digital'); if (!sec || sec.__hmWarm || !('IntersectionObserver' in W)) return;
    sec.__hmWarm = 1;
    shotIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; shotIO.disconnect();
        var k = W.matchMedia('(max-width: 760px)').matches ? 'm' : 'pc';
        D.querySelectorAll('[data-hm-shot="' + k + '"] img[loading="lazy"]').forEach(function (im) { im.setAttribute('loading', 'eager'); });
      });
    }, { rootMargin: '150% 0px' });
    shotIO.observe(sec);
  }

  function init() { markMenu(); subMenus(); sides(); steps(); peeks(); lpN(); curtains(); vids(); shots(); ctaBar(); variety(); opArrows(); filterArrows(); packClients(); hands(); teamNames(); rotArrows(); lateAds(); reels(); shotsWarm(); req(); }
  /* o desenho é montado por JS: repetir até aparecer e quando o menu se abre */
  var n = 0, iv = setInterval(function () { init(); if (++n > 20) clearInterval(iv); }, 250);
  D.addEventListener('click', function () { setTimeout(function () { markMenu(); subMenus(); opArrows(); filterArrows(); }, 60); }, true);
  [6000, 10000].forEach(function (t) { setTimeout(function () { opArrows(); filterArrows(); vids(); packClients(); hands(); teamNames(); rotArrows(); lateAds(); reels(); }, t); });
  W.addEventListener('scroll', req, { passive: true });
  W.addEventListener('resize', function () { curtains(); req(); packClients(); });
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { packSig = ''; packClients(); });
  if (D.readyState !== 'loading') init(); else D.addEventListener('DOMContentLoaded', init);
})();

/* ===== Galerias que se deslocam ao descer (data-lpf) · 2026-11-26 =====
   O mesmo efeito que o data-lp do desenho (cartões que se revelam, título que ganha foco, véu sobre a fotografia),
   mas com movimento contínuo: o data-lp para em cada cartão, o que ao fazer scroll dava a sensação de andar aos solavancos.
   data-lpf=""  : «Trabalhos» (serviços, Branding, Design Web), como o data-lp de fx-servico.
   data-lpf="p" : «Aplicações» das fichas e «Rótulos» de Camolas, como o data-lp de fx-projeto (os últimos painéis completam-se no fim).
   No telemóvel, #trabalhos-galeria e #rotulos são scroll horizontal nativo (regras no CSS), que se sobrepõem a isto. */
(function () {
  var W = window, D = document;
  var RED = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function clamp(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function sm(x) { x = clamp(x); return x * x * (3 - 2 * x); }
  function panel(pn, e, fit) {
    var iw = pn.__i || (pn.__i = pn.querySelector('[data-lpi]'));
    if (iw) { var cp = 'inset(0 0 ' + (27.8 * (1 - e)).toFixed(2) + '% 0)'; iw.style.clipPath = cp; iw.style.webkitClipPath = cp; var im = iw.firstElementChild; if (im) im.style.transform = 'scale(' + (1.08 - .08 * e).toFixed(4) + ')'; }
    var tt = pn.__t || (pn.__t = pn.querySelector('[data-lpt]'));
    if (tt) { var o = clamp((e - .45) / .35); tt.style.opacity = (.15 + .85 * o).toFixed(3); tt.style.filter = o > .99 ? 'none' : 'blur(' + ((1 - o) * 10).toFixed(1) + 'px)'; }
    var on = e > .92 && fit !== false;
    if (pn.__on !== on) { pn.__on = on; [].forEach.call(pn.querySelectorAll('[data-lpd]'), function (d) { d.style.opacity = on ? 1 : 0; d.style.transform = on ? 'none' : 'translateY(10px)'; d.style.pointerEvents = on ? '' : 'none'; }); }
  }
  function setup(el) {
    if (el.__hmLpf) return; el.__hmLpf = 1;
    var st = el.querySelector('[data-lp-st]'), tr = el.querySelector('[data-lp-track]'); if (!st || !tr) return;
    var ps = [].slice.call(tr.querySelectorAll('[data-lpp]')), ov = el.querySelector('[data-lp-ov]'), ct = el.querySelector('[data-lp-ct]');
    if (RED) { el.style.height = 'auto'; st.style.position = 'relative'; st.style.overflowX = 'auto'; st.style.overflowY = 'hidden'; tr.style.transform = 'none'; ps.forEach(function (pn) { panel(pn, 1, true); }); if (ov) ov.style.opacity = '.3'; return; }
    var proj = el.getAttribute('data-lpf') === 'p', dist = 0, cur = -1, stH = 0, stW = 0, run = false;
    var T = 0; /* fichas: o palco tem a altura do conteúdo (+ var(--sp-block) em cima e em baixo, ver CSS) e fixa-se centrado no ecrã */
    function lay() { stH = st.offsetHeight; stW = st.clientWidth; ps.forEach(function (pn) { pn.__ol = pn.offsetLeft; pn.__ow = pn.offsetWidth; }); dist = Math.max(0, tr.scrollWidth - stW); el.style.height = (stH + dist * 1.6) + 'px';
      if (proj) { T = Math.max(0, Math.round((W.innerHeight - stH) / 2)); el.style.setProperty('--hm-lpst', T + 'px'); } }
    function frame() {
      var r = el.getBoundingClientRect(), p = clamp((T - r.top) / Math.max(1, r.height - stH));
      cur = cur < 0 ? p : cur + (p - cur) * .16;
      if (Math.abs(p - cur) < .0003) cur = p;
      var tx = -cur * dist, Wd = stW;
      tr.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,0,0)';
      if (proj) ps.forEach(function (pn) { var raw = (.86 * Wd - (pn.__ol + tx)) / (.56 * Wd), end = (.86 * Wd - (pn.__ol - dist)) / (.56 * Wd); panel(pn, clamp(raw + (end < 1 ? (1 - end) * sm((cur - .55) / .45) : 0))); });
      else ps.forEach(function (pn, i) { var e = clamp((.86 * Wd - (pn.__ol + tx)) / (.56 * Wd)); if (i === ps.length - 1) e = Math.max(e, clamp((cur - .8) / .17)); panel(pn, e, pn.__ol + tx + pn.__ow <= Wd + 2); });
      if (ps[0]) { var dd = clamp((.86 * Wd - (ps[0].__ol + tx)) / (.7 * Wd)); if (ov) ov.style.opacity = (.3 + .55 * dd).toFixed(3); if (ct) ct.style.opacity = (1 - .65 * dd).toFixed(3); }
      if (cur !== p) requestAnimationFrame(frame); else run = false; /* parada: só volta a correr com scroll/resize */
    }
    function kick() { if (!run) { run = true; requestAnimationFrame(frame); } }
    lay();
    W.addEventListener('resize', function () { lay(); kick(); });
    W.addEventListener('load', function () { lay(); kick(); });
    W.addEventListener('scroll', kick, { passive: true });
    kick();
  }
  function scan() { [].forEach.call(D.querySelectorAll('[data-lpf]'), setup); }
  var n = 0, iv = setInterval(function () { scan(); if (++n > 40) clearInterval(iv); }, 300);
  if (D.readyState !== 'loading') scan(); else D.addEventListener('DOMContentLoaded', scan);
})();

/* ===== Imagens: entram com um fundido curto em vez de aparecerem de golpe; opiniões pré-carregadas · 2026-11-26 =====
   - Ao carregar, uma imagem visível (opacidade calculada > .5) faz uma animação de opacidade 0 → 1 (fill backwards: no fim
     não fica nenhum estilo, os efeitos do desenho continuam a mandar na opacidade).
   - As fotografias das opiniões (Sobre, Início, Serviços) estavam em loading="lazy" dentro de um fundo escuro: só começavam
     a descarregar quando a opinião aparecia, e via-se o negro. Passam a carregar quando a secção se aproxima do ecrã. */
(function () {
  var D = document, W = window;
  if (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  D.documentElement.classList.add('hm-fade');
  function vis(img) { try { return parseFloat(getComputedStyle(img).opacity) > .5; } catch (e) { return false; } }
  D.addEventListener('load', function (e) {
    var img = e.target; if (!img || img.tagName !== 'IMG' || img.__hmIn) return; img.__hmIn = 1;
    if (vis(img)) img.setAttribute('data-hm-in', '');
  }, true);
  function eager() {
    [].forEach.call(D.querySelectorAll('section[data-screen-label*="Opini"]'), function (s) {
      if (s.__hmEager) return; var r = s.getBoundingClientRect();
      if (r.top < W.innerHeight * 2.5 && r.bottom > -W.innerHeight) { s.__hmEager = 1; [].forEach.call(s.querySelectorAll('img[loading="lazy"]'), function (im) { im.loading = 'eager'; }); }
    });
  }
  W.addEventListener('scroll', eager, { passive: true });
  var n = 0, iv = setInterval(function () { eager(); [].forEach.call(D.querySelectorAll('section[data-screen-label*="Opini"]'), function (s) { if (s.__hmEager) [].forEach.call(s.querySelectorAll('img[loading="lazy"]'), function (im) { im.loading = 'eager'; }); }); if (++n > 40) clearInterval(iv); }, 400);
})();

/* ===== Linhas que se abrem (data-hm-amb, como «Âmbito e orçamento» de Design Web) · 2026-11-26 =====
   Com rato, abrir ao passar o cursor (o clique e o teclado continuam a funcionar pelo acordeão do desenho, data-acc). */
(function () {
  var W = window, D = document;
  if (!(W.matchMedia && W.matchMedia('(hover: hover) and (pointer: fine)').matches)) return;
  D.addEventListener('mouseover', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var it = t.closest('[data-hm-amb] > [data-acc]'); if (!it || it._o || !it._set) return;
    var b = it.querySelector('[data-acc-btn]'); if (b) b.click();
  });
})();

/* ===== «O site» / «Filme» (data-grow): meia altura real do vídeo em ecrã inteiro (contain), para a legenda no telemóvel · 2026-11-26 ===== */
(function () {
  var W = window, D = document;
  function ratioOf(sec, cb) {
    var v = sec.querySelector('[data-grow-media] video'), im = sec.querySelector('[data-grow-media] img');
    if (v) {
      if (v.videoWidth) return cb(v.videoWidth / v.videoHeight);
      v.addEventListener('loadedmetadata', function () { if (v.videoWidth) cb(v.videoWidth / v.videoHeight); }, { once: true });
      var ps = v.getAttribute('poster'); if (ps) { var i = new Image(); i.onload = function () { if (!v.videoWidth && i.naturalWidth) cb(i.naturalWidth / i.naturalHeight); }; i.src = ps; }
    } else if (im) { if (im.naturalWidth) cb(im.naturalWidth / im.naturalHeight); else im.addEventListener('load', function () { cb(im.naturalWidth / im.naturalHeight); }, { once: true }); }
  }
  function setup(sec) {
    if (sec.__hmGh) return; sec.__hmGh = 1;
    var r = 16 / 9;
    function apply() { var h = Math.min(W.innerWidth / r, W.innerHeight); sec.style.setProperty('--hm-gh', Math.round(h / 2) + 'px'); }
    ratioOf(sec, function (x) { if (x > 0) { r = x; apply(); } });
    apply(); W.addEventListener('resize', apply);
  }
  var n = 0, iv = setInterval(function () { [].forEach.call(D.querySelectorAll('[data-grow], [data-hm-grow]'), setup); if (++n > 30) clearInterval(iv); }, 400);
})();

/* ===== Colunas laterais fixas que se empilham (data-faq-side) · 2026-11-27 =====
   Lado a lado, a coluna do título acompanha a lista (sticky); empilhadas (tablet ao alto), deixa de o fazer. */
(function () {
  var W = window, D = document;
  function check() {
    [].forEach.call(D.querySelectorAll('[data-faq-side]'), function (s) {
      var row = s.parentElement; if (!row) return;
      var other = null; [].forEach.call(row.children, function (c) { if (c !== s && !other && c.offsetHeight > 0) other = c; });
      if (!other) return;
      /* lado a lado = uma coluna começa depois de a outra acabar na horizontal (a posição vertical muda com o sticky) */
      var a = s.getBoundingClientRect(), b = other.getBoundingClientRect();
      var stacked = !(b.left >= a.right - 2 || a.left >= b.right - 2);
      if (stacked) s.setAttribute('data-hm-stacked', ''); else s.removeAttribute('data-hm-stacked');
    });
  }
  W.addEventListener('resize', check);
  var n = 0, iv = setInterval(function () { check(); if (++n > 30) clearInterval(iv); }, 400);
})();


/* ===== Início · Showreel: o antetítulo acompanha o título (data-reel-l) quando este sobe ao descer · 2026-11-27 =====
   Parado, o antetítulo acabava por ficar em cima das letras do título. Copia-se o mesmo transform (MutationObserver). */
(function () {
  var D = document;
  function setup() {
    var h = D.querySelector('section[data-reel] h2[data-reel-l]'); if (!h || h.__hmEb) return !!h;
    var p = h.previousElementSibling; if (!p || p.tagName !== 'P') return true;
    h.__hmEb = 1; p.style.willChange = 'transform';
    var copy = function () { p.style.transform = h.style.transform || ''; };
    new MutationObserver(copy).observe(h, { attributes: true, attributeFilter: ['style'] }); copy();
    return true;
  }
  var n = 0, iv = setInterval(function () { if (setup() || ++n > 40) clearInterval(iv); }, 300);
})();

/* ===== Camolas · «O site»: as três capturas à mesma velocidade · 2026-11-27 =====
   As capturas de página inteira de adegacamolas.pt têm alturas muito diferentes (no telemóvel: Vinhos ~30.000 px,
   Região ~16.000, Experiências ~5.800). Com uma fatia fixa do percurso para cada uma, Vinhos passava a 16× a velocidade
   do dedo. Aqui reproduz-se a mesma coreografia do desenho (moldura que cresce, título, cortinas entre páginas, endereço
   e barra de progresso), mas o percurso de cada página mede-se pela altura da sua captura: o conteúdo anda sempre a
   ~3,5× o scroll, no telemóvel e no computador. A altura da secção calcula-se a partir disso. */
(function () {
  var W = window, D = document, R = 0.12, V = 3.5 * (1 - R); /* velocidade constante (pico ≈3,5× o scroll) com arranque e travagem suaves */
  function cl(x) { return x < 0 ? 0 : (x > 1 ? 1 : x); }
  function sm(x) { x = cl(x); return x * x * (3 - 2 * x); }
  function lin(x) { x = cl(x); return x < R ? x * x / (2 * R * (1 - R)) : (x > 1 - R ? 1 - (1 - x) * (1 - x) / (2 * R * (1 - R)) : (x - R / 2) / (1 - R)); }
  function parse(s) {
    return s.split('|').map(function (f) { var o = {}; f.split(';').forEach(function (kv) { var i = kv.indexOf(':'); if (i < 0) return; var k = kv.slice(0, i).trim(), v = kv.slice(i + 1).trim();
      if (k === 'ci') { o.ci = v.split(/\s+/).map(Number); return; } var m = v.match(/^(-?[\d.]+)([a-z%]*)$/); if (m) { o[k] = parseFloat(m[1]); o[k + 'u'] = m[2] || 'px'; } }); return o; });
  }
  function setup(root) {
    if (root.__hmSite) return; root.__hmSite = 1;
    var items = [].map.call(root.querySelectorAll('[data-sc]'), function (el) { var r = (el.getAttribute('data-sc-r') || '0,1').split(',').map(Number); return { el: el, k: parse(el.getAttribute('data-sc')), a0: r[0], b0: r[1], a: 0, b: 1 }; });
    var pages = []; items.forEach(function (it) { if (it.el.hasAttribute('data-hm-shot') && pages.indexOf(it.a0) < 0) pages.push(it.a0); }); pages.sort(function (x, y) { return x - y; });
    var curt = []; items.forEach(function (it) { if (it.k[0].ci && curt.indexOf(it.a0) < 0) curt.push(it.a0); }); curt.sort(function (x, y) { return x - y; });
    var labels = [].slice.call(root.querySelectorAll('[data-x]')), fill = root.querySelector('[data-sfill]');
    labels.forEach(function (l) { l.style.transition = 'none'; });
    var total = 1, P = [], C = [];
    function lay() {
      var vh = W.innerHeight, K = (W.innerWidth < 768 ? 13 : 9) * vh; /* entrada (moldura, título, legenda): os mesmos tempos de antes, em ecrãs */
      P = []; C = [];
      var y = 0.125 * K;
      pages.forEach(function (a0, i) {
        var h = 0, fc = vh; items.forEach(function (it) { if (it.el.hasAttribute('data-hm-shot') && it.a0 === a0 && it.el.offsetParent !== null && it.el.scrollHeight > h) { h = it.el.scrollHeight; fc = it.el.parentElement.offsetHeight || vh; } });
        if (i > 0) { var c0 = y + 0.16 * vh; C.push([c0, c0 + 1.3 * vh]); y = c0 + 1.63 * vh; } /* cortina entre páginas */
        var tr = Math.max(0.8 * vh, (h - fc) / V); /* percurso do conteúdo = altura da captura − janela da moldura */
        if (i === 0) y = Math.max(y, 0.2 * K - R * tr); /* a 1.ª página só ganha velocidade quando a moldura acaba de crescer (somadas, passavam de 4×) */
        P.push([y, y + tr]); y += tr;
      });
      total = y + .3 * vh; /* pausa final antes de soltar (2026-12-23: 1,14 → 0,3 ecrãs; ficava «calado» antes do Filme) */
      items.forEach(function (it) {
        var pi = pages.indexOf(it.a0), ci = it.k[0].ci ? curt.indexOf(it.a0) : -1;
        if (it.el.hasAttribute('data-hm-shot') || (pi >= 0 && it.k.length === 2 && it.k[1].ty !== undefined)) { it.a = P[pi][0]; it.b = P[pi][1]; it.lin = 1; }
        else if (ci >= 0 && C[ci]) { it.a = C[ci][0]; it.b = C[ci][1]; }
        else { it.a = it.a0 * K; it.b = it.b0 * K; }
      });
      root.style.setProperty('height', Math.round(total + vh) + 'px', 'important');
    }
    function apply(it, y) {
      var t = cl((y - it.a) / Math.max(1, it.b - it.a)), e = it.lin ? lin(t) : sm(t), A = it.k[0], B = it.k[it.k.length - 1], s = it.el.style;
      function g(k, d) { var a = A[k] === undefined ? d : A[k], b = B[k] === undefined ? d : B[k]; return a + (b - a) * e; }
      if (A.ty !== undefined || A.s !== undefined) s.transform = 'translate3d(0,' + g('ty', 0).toFixed(2) + (A.tyu || B.tyu || 'px') + ',0)' + (A.s !== undefined ? ' scale(' + g('s', 1).toFixed(4) + ')' : '');
      if (A.o !== undefined) s.opacity = g('o', 1).toFixed(3);
      if (A.ci) { var c = [0, 1, 2, 3].map(function (j) { return ((A.ci[j] || 0) + ((B.ci[j] || 0) - (A.ci[j] || 0)) * e).toFixed(2) + '%'; }).join(' '); s.clipPath = 'inset(' + c + ')'; s.webkitClipPath = 'inset(' + c + ')'; }
    }
    var run = false;
    function frame() {
      run = false;
      var r = root.getBoundingClientRect(); if (r.bottom < -200 || r.top > W.innerHeight + 200) return;
      var y = Math.max(0, Math.min(total, -r.top));
      items.forEach(function (it) { apply(it, y); });
      labels.forEach(function (l) { var j = +l.getAttribute('data-x'), o = 1;
        if (j > 0 && C[j - 1]) o = sm((y - C[j - 1][0]) / (C[j - 1][1] - C[j - 1][0])); else if (j > 0) o = 0;
        if (C[j]) o *= 1 - sm((y - C[j][0]) / (C[j][1] - C[j][0]));
        l.style.opacity = o.toFixed(3); if (/transform/.test(l.getAttribute('data-on') || '')) l.style.transform = 'translateY(' + ((1 - o) * 8).toFixed(1) + 'px)'; });
      if (fill) fill.style.transform = 'scaleX(' + (y / total).toFixed(4) + ')';
    }
    function kick() { if (!run) { run = true; requestAnimationFrame(frame); } }
    function relay() { lay(); kick(); }
    relay();
    W.addEventListener('scroll', kick, { passive: true });
    W.addEventListener('resize', relay);
    root.addEventListener('load', relay, true);
    if (W.ResizeObserver) { var ro = new ResizeObserver(function () { relay(); }); [].forEach.call(root.querySelectorAll('[data-hm-shot]'), function (s) { ro.observe(s); }); }
    root.__hmSiteLay = relay;
  }
  var n = 0, iv = setInterval(function () { var r = D.querySelector('#digital[data-hm-scrub]'); if (r) { setup(r); } if (r || ++n > 40) clearInterval(iv); }, 250);
})();


/* Fotografias em grande (lightbox [data-hm-lb]) no telemóvel e no tablet (2026-11-27; já corrigido a 24-nov e perdido numa subida posterior).
   O lightbox abre-se no pointerup do toque; o «click» que o telemóvel dispara logo a seguir cai no fundo escuro do próprio
   lightbox (que já está por cima) e esse clique «fora da foto» fechava-o de imediato. Com rato não acontece: o clique cai na foto.
   Aqui ignora-se esse clique quando o toque começou com o lightbox fechado. Fica na janela (fase de captura), antes de qualquer
   outro ouvinte; os toques seguintes (X, setas, fora da foto) funcionam como antes. */
(function () {
  if (window.__hmLbTap) return; window.__hmLbTap = 1;
  var W = window, D = document, downOpen = false;
  function root() { return D.querySelector('[data-hm-lb]'); }
  function visible(r) { return !!r && r.style.display !== 'none' && r.style.opacity !== '0'; }
  W.addEventListener('pointerdown', function () { downOpen = visible(root()); }, true);
  W.addEventListener('click', function (e) {
    var r = root();
    if (!downOpen && visible(r) && r.contains(e.target)) { e.stopPropagation(); e.preventDefault(); }
  }, true);
})();


/* Movimento suave (2026-12-14): as animações de entrada do desenho (subidas, cortinas, zoom, títulos palavra a palavra)
   passam por element.animate(). Aqui suavizam-se todas, sem mexer nos ficheiros do desenho:
   - a curva brusca cubic-bezier(.76,0,.24,1) (e .7,0,.2,1) passa a cubic-bezier(.45,.05,.25,1);
   - duram ~30 % mais (as dos títulos ~15 %), com teto de 2,6 s;
   - o zoom das imagens fica em ~35 % do original (1,22 → 1,08) e as subidas em 60 % (44 px → 26 px);
   - as cortinas (clip-path) levam também fundido, para o recorte não entrar com um corte seco.
   O lightbox fica como está (troca de foto rápida). Com «reduzir movimento» não se faz nada (o desenho já não anima). */
(function () {
  if (window.__hmSoft) return; window.__hmSoft = 1;
  var W = window, P = W.Element && Element.prototype, orig = P && P.animate;
  if (!orig || (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var HARD = /cubic-bezier\(\s*0?\.7\d?\s*,\s*0\s*,\s*0?\.2\d?\s*,\s*1\s*\)/, SOFT = 'cubic-bezier(.45,.05,.25,1)';
  /* fora: lightbox, a transição entre páginas (painel e logótipo em camadas fixas com z-index 21474…, e as secções que entram
     com ela em vh/vw), porque o tempo está acertado com a mudança de página */
  function skip(el, a) {
    if (el.closest && el.closest('[data-hm-lb],#hm-cover')) return true;
    for (var p = el, i = 0; p && i < 3; i++, p = p.parentElement) if (/z-index:\s*21474/.test((p.getAttribute && p.getAttribute('style')) || '')) return true;
    return !!(a && typeof a.transform === 'string' && /scale[XY]\(|v[hw]/.test(a.transform));
  }
  P.animate = function (kf, opt) {
    try {
      if (Array.isArray(kf) && kf.length === 2 && opt && typeof opt === 'object' && !skip(this, kf[0])) {
        var a = Object.assign({}, kf[0]), b = Object.assign({}, kf[1]), o = Object.assign({}, opt), d = +o.duration || 0, text = false, m;
        if (typeof o.easing === 'string' && HARD.test(o.easing)) o.easing = SOFT;
        if (typeof a.transform === 'string') {
          if ((m = /^scale\(([\d.]+)\)$/.exec(a.transform)) && +m[1] > 1.05) a.transform = 'scale(' + (1 + (m[1] - 1) * .35).toFixed(3) + ')';
          else if ((m = /^translate3d\(0,\s*(\d+)px,\s*0\)$/.exec(a.transform)) && +m[1] > 24) a.transform = 'translate3d(0,' + Math.round(m[1] * .6) + 'px,0)';
          else if (/%/.test(a.transform)) text = true;
        }
        if (a.clipPath && b.clipPath && /^inset\(0(%|\s|px)/.test(b.clipPath) && a.opacity === undefined && b.opacity === undefined) { a.opacity = 0; b.opacity = 1; }
        if (d >= 500) o.duration = Math.min(Math.round(d * (text ? 1.15 : 1.3)), 2600);
        return orig.call(this, [a, b], o);
      }
    } catch (e) {}
    return orig.apply(this, arguments);
  };
})();


/* ===== 2026-12-23 · Ronda 25 ===== */

/* Cursor rosa com texto: «Ver opinião» nos nomes das opiniões, «Ver serviço» no índice de Serviços e «Ver projetos» nos filtros
   de Projetos. O desenho mostra no cursor o texto de data-cursor; acrescenta-se ao passar o rato (fase de captura, antes de o
   desenho o ler), porque o desenho volta a pintar estas listas. */
(function () {
  if (window.__hmCurTxt) return; window.__hmCurTxt = 1;
  var CUR = [
    ['#opinioes [data-op-tab], #opinioes [data-op-tabs] > [role="tab"]', 'Ver opinião'],
    ['nav#c1 a[href^="#"]', 'Ver serviço'],
    ['#filtros button[aria-pressed], #f-panel button[aria-pressed], nav[aria-label="Filtrar projetos"] button[aria-pressed]', 'Ver projetos']
  ];
  window.addEventListener('mouseover', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    for (var i = 0; i < CUR.length; i++) { var el = t.closest(CUR[i][0]); if (el) { if (el.getAttribute('data-cursor') !== CUR[i][1]) el.setAttribute('data-cursor', CUR[i][1]); return; } }
  }, true);
})();

/* Menu do computador: botão × nos painéis de Serviços e de Projetos. Em ecrãs baixos o painel chega ao fundo do ecrã e só se
   fechava a sair por baixo. Serviços fecha como com a tecla Esc (o desenho já a trata); Projetos, como ao tirar o rato. */
(function () {
  if (window.__hmMenuX) return; window.__hmMenuX = 1;
  var D = document, W = window;
  var SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3 L17 17 M17 3 L3 17" stroke="currentColor" stroke-width="1.2" fill="none" stroke-linecap="round"/></svg>';
  function closeMega() { W.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }
  function closeHover(el) { try { el.dispatchEvent(new MouseEvent('mouseout', { bubbles: true, cancelable: true, relatedTarget: D.body })); } catch (e) {} }
  function add() {
    [['[data-mega]', 'Fechar o menu de serviços', function (b) { closeMega(); closeHover(b); }], ['[data-pj-panel]', 'Fechar o menu de projetos', function (b) { closeHover(b); }]].forEach(function (c) {
      var p = D.querySelector(c[0]); if (!p || p.querySelector(':scope > .hm-menu-x')) return;
      var b = D.createElement('button'); b.type = 'button'; b.className = 'hm-menu-x'; b.setAttribute('aria-label', c[1]); b.innerHTML = SVG;
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); c[2](b); });
      p.appendChild(b);
    });
  }
  var n = 0, iv = setInterval(function () { add(); if (++n > 30) clearInterval(iv); }, 400);
})();

/* Vídeos que crescem (data-hm-grow: «Filme» de Camolas, «O site»/«Filme» das fichas, Fotografia & Vídeo) e vídeo do canto
   (data-hm-corner: João Bordeira). Antes eram do desenho: abriam-se a partir do centro, e só quando a secção já ia a 25 % do
   ecrã (antes disso ficava tudo parado). Agora a janela nasce colada ao fundo do ecrã e sobe a abrir-se logo que a secção entra,
   com suavidade (o movimento segue o scroll com atraso, sem saltos ao descer depressa). No telemóvel termina no retângulo do
   vídeo inteiro (como antes); no computador, em ecrã inteiro. O do canto abre-se ao longo de ~0,8 ecrã (antes ~0,35). */
(function () {
  if (window.__hmGrow) return; window.__hmGrow = 1;
  var W = window, D = document, RED = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(x) { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); }
  var G = [], C = [], raf = 0;
  function ratio(v) { if (v && v.videoWidth) return v.videoWidth / v.videoHeight; if (v && v.naturalWidth) return v.naturalWidth / v.naturalHeight; return 16 / 9; }
  function grow(o) {
    var r = o.sec.getBoundingClientRect(), vh = W.innerHeight, vw = W.innerWidth, mob = vw < 760;
    var lead = vh * .9, p = clamp((lead - r.top) / Math.max(1, r.height - vh + lead)), t = ease(p / .8);
    o.cur = o.cur === null ? t : o.cur + (t - o.cur) * .12; if (Math.abs(t - o.cur) < .0004) o.cur = t;
    var e = o.cur, fy = 0, fh = vh;
    if (mob) { fh = Math.min(vh, vw / ratio(o.v)); fy = (vh - fh) / 2; }
    var w0 = mob ? vw * .76 : vw * .34, h0 = Math.min(vh * .42, w0 * 9 / 16), x0 = (vw - w0) / 2, y0 = vh - h0;
    var x = x0 * (1 - e), y = y0 + (fy - y0) * e, w = w0 + (vw - w0) * e, h = h0 + (fh - h0) * e;
    var cp = 'inset(' + y.toFixed(1) + 'px ' + Math.max(0, vw - x - w).toFixed(1) + 'px ' + Math.max(0, vh - y - h).toFixed(1) + 'px ' + x.toFixed(1) + 'px)';
    if (cp !== o.cp) { o.cp = cp; o.md.style.clipPath = cp; o.md.style.webkitClipPath = cp; }
    if (o.v) o.v.style.transform = (mob ? 'translate3d(0,' + (y + h / 2 - vh / 2).toFixed(1) + 'px,0) ' : '') + 'scale(' + (1.08 - .08 * e).toFixed(4) + ')';
    o.fades.forEach(function (f) { f.style.opacity = clamp(1 - e * 2.2).toFixed(3); });
    o.ui.forEach(function (u) { u.style.opacity = e > .85 ? 1 : 0; });
    return Math.abs(t - o.cur) > .0004;
  }
  function corner(o) {
    var r = o.el.getBoundingClientRect(), vh = W.innerHeight, p = clamp((vh * .95 - r.top) / (vh * .8)), t = ease(p);
    o.cur = o.cur === null ? t : o.cur + (t - o.cur) * .1; if (Math.abs(t - o.cur) < .0004) o.cur = t;
    var e = o.cur, i = ((1 - e) * (1 - o.k0) * 100).toFixed(2) + '%', cp = 'inset(' + i + ' ' + i + ' 0 0)';
    if (cp !== o.cp) { o.cp = cp; o.el.style.clipPath = cp; o.el.style.webkitClipPath = cp; }
    if (o.v) o.v.style.transform = e >= 1 ? 'none' : 'scale(' + (1 + .08 * (1 - e)).toFixed(4) + ')';
    return Math.abs(t - o.cur) > .0004;
  }
  function tick() {
    raf = 0; var more = false;
    G.forEach(function (o) { if (o.vis && o.sec.isConnected) more = grow(o) || more; });
    C.forEach(function (o) { if (o.vis && o.el.isConnected) more = corner(o) || more; });
    if (more) raf = requestAnimationFrame(tick);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  var IO = 'IntersectionObserver' in W ? new IntersectionObserver(function (es) { es.forEach(function (e) { var o = e.target.__hmGO; if (o) o.vis = e.isIntersecting; }); kick(); }, { rootMargin: '30% 0px' }) : null;
  function setup() {
    D.querySelectorAll('[data-hm-grow]').forEach(function (sec) {
      if (sec.__hmGO && sec.__hmGO.md.isConnected) return; var md = sec.querySelector('[data-grow-media]'); if (!md) return;
      var o = { sec: sec, md: md, v: md.querySelector('video,img'), fades: [].slice.call(sec.querySelectorAll('[data-grow-fade]')), ui: [].slice.call(sec.querySelectorAll('[data-grow-ui]')), cur: null, cp: '', vis: !IO };
      sec.__hmGO = o;
      if (RED) { md.style.clipPath = 'none'; if (o.v) o.v.style.transform = 'none'; o.ui.forEach(function (u) { u.style.opacity = 1; }); o.fades.forEach(function (f) { f.style.opacity = 0; }); sec.style.height = 'auto'; if (sec.firstElementChild) sec.firstElementChild.style.position = 'relative'; return; }
      G.push(o); if (IO) IO.observe(sec);
    });
    D.querySelectorAll('[data-hm-corner]').forEach(function (el) {
      if (el.__hmGO) return; var v = el.querySelector('video,img'), k0 = parseFloat(el.getAttribute('data-hm-corner')); if (isNaN(k0)) k0 = .34;
      var o = { el: el, v: v, k0: k0, cur: null, cp: '', vis: !IO }; el.__hmGO = o; if (v) v.style.transformOrigin = '0 100%';
      if (RED) return;
      C.push(o); if (IO) IO.observe(el);
    });
    kick();
  }
  W.addEventListener('scroll', kick, { passive: true }); W.addEventListener('resize', function () { G.forEach(function (o) { o.cp = ''; }); kick(); });
  var n = 0, iv = setInterval(function () { setup(); if (++n > 30) clearInterval(iv); }, 300);
})();
