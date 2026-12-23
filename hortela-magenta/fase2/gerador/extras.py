"""Alterações de conteúdo em páginas existentes (fase 2). Cada função recebe o modelo já normalizado (comum.normalizar)
e devolve-o alterado; as substituições verificam que o texto original existe exatamente uma vez."""
import re

from base import esc, att


def _rep(t, a, b, n=1):
    c = t.count(a)
    assert c == n, ('esperado %d, encontrado %d' % (n, c), a[:90])
    return t.replace(a, b)


GONCALO = 'https://hortelamagenta.pt/media/pages/sobre/7f11034ae8-1701343726/hm-equipa-goncalo-700x.jpg'
CTA_STYLE = 'style="font-size:18px; color:#1C1B23; text-decoration:none; border-bottom:1px solid #D82E87; padding-bottom:5px;"'


def servicos(t):
    # a cabeçalho funde-se (véu cinzento) com a primeira secção, como em Branding: «Branding» passa a esse cinzento
    # índice dos serviços: um pouco mais de espaço por cima (ao descer parecia colado à cabeçalha)
    t = t.replace('data-screen-label="02 Acesso rápido" style="background:#e8eced; padding:clamp(28px,4vh,44px) clamp(16px,4vw,64px);"',
                  'data-screen-label="02 Acesso rápido" style="background:#e8eced; padding:clamp(48px,8vh,76px) clamp(16px,4vw,64px) clamp(28px,4vh,44px);"', 1)
    t = t.replace('id="branding" data-screen-label="03 Branding" style="background:#ffffff;', 'id="branding" data-screen-label="03 Branding" style="background:#e8eced;', 1)
    # 1) secções 03–05 e Avenças: «Explorar …» para as páginas novas (como Branding e Design Web)
    for page, label in [('/servicos/design-grafico-e-editorial', 'Explorar Gráfico + Editorial'),
                        ('/servicos/campanhas-e-redes-sociais', 'Explorar Campanhas &amp; Redes Sociais'),
                        ('/servicos/fotografia-e-video', 'Explorar Fotografia &amp; Vídeo')]:
        t = t.replace('<a href="/contacto" ' + CTA_STYLE + '>Pedir orçamento →</a>', '<a href="' + page + '" ' + CTA_STYLE + '>' + label + ' →</a>', 1)
    t = _rep(t, '<a href="/contacto" ' + CTA_STYLE + '>Marcar conversa →</a>',
             '<a href="/servicos/avenca-comunicacao-360" ' + CTA_STYLE + '>Explorar Avenças mensais →</a>')
    # 2) contadores 0N / 06 -> 0N / 07 (entra Coaching de Marcas)
    t = re.sub(r'(\d\d) / 06<', r'\1 / 07<', t)
    # 3) frase da cabeçalho
    t = _rep(t, 'Fotografia &amp; Vídeo e Avenças mensais para dar forma', 'Fotografia &amp; Vídeo, Avenças mensais e Coaching de Marcas para dar forma')
    # 4) acesso rápido: 07 Coaching de Marcas
    li = ('\n    <li style="border-top:1px solid rgba(28,27,35,.16);"><a href="#coaching-de-marcas" style="display:flex; gap:12px; align-items:baseline; padding:18px 0; color:#1C1B23; text-decoration:none;" style-hover="color:#D82E87;">'
          '<span style="font-size:16px; color:#6E6A63; font-variant-numeric:tabular-nums;">07</span><span style="font-size:18px; font-weight:300; letter-spacing:-0.02em; line-height:1.2;">Coaching de Marcas</span></a></li>')
    a = t.index('<a href="#avencas-mensais"')
    b = t.index('</li>', a) + 5
    t = t[:b] + li + t[b:]
    # 5) secção Coaching de Marcas (fundo branco; texto à esquerda e a foto de Gonçalo à direita, como Branding).
    #    O texto vem ANTES da foto no HTML: no telemóvel as colunas empilham-se pela ordem do HTML e a foto tem de ficar
    #    depois do texto, como nas outras secções (2026-11-27; antes era row-reverse com a foto primeiro e no telemóvel saía em cima).
    sec = f'''

<section data-cursor-bg="light" id="coaching-de-marcas" data-screen-label="07a2 Coaching de Marcas" style="background:#ffffff; padding:var(--sp-block) clamp(16px,4vw,64px) var(--sp-block) clamp(16px,4vw,64px); scroll-margin-top:40px;">
  <div style="display:flex; flex-wrap:wrap; gap:56px clamp(40px,7vw,140px); align-items:flex-start;">
    <div data-faq-side="" style="flex:1 1 320px; max-width:500px; position:sticky; top:clamp(110px,16vh,150px);">
      <p style="margin:0 0 22px; font-size:16px; color:rgba(28,27,35,.6); font-variant-numeric:tabular-nums; font-weight:400;">07 / 07</p>
      <h2 style="margin:0 0 24px; font-size:clamp(40px,3.68vw,67px); font-weight:100; letter-spacing:-0.05em; line-height:.95; text-wrap:balance;">Coaching de Marcas</h2>
      <p style="margin:0 0 var(--sp-title) 0; font-size:18px; font-weight:300; line-height:1.5; color:#4A4743; text-wrap:pretty;">Às vezes, a sua marca só precisa de ser ouvida. Sessões de coaching de marca para clarificar posicionamento, identidade e comunicação: fazemos perguntas, ouvimos com atenção e ajudamos a marca a encontrar as suas próprias respostas.</p>
      <ul style="list-style:none; margin:0 0 32px; padding:0; border-top:1px solid rgba(28,27,35,.12);"><li style="padding:12px 0; border-bottom:1px solid rgba(28,27,35,.12); font-size:18px; font-weight:300;">Escuta</li><li style="padding:12px 0; border-bottom:1px solid rgba(28,27,35,.12); font-size:18px; font-weight:300;">Diagnóstico</li><li style="padding:12px 0; border-bottom:1px solid rgba(28,27,35,.12); font-size:18px; font-weight:300;">Clarificação</li><li style="padding:12px 0; border-bottom:1px solid rgba(28,27,35,.12); font-size:18px; font-weight:300;">Direção</li></ul>
      <a href="/servicos/coaching-de-marcas" {CTA_STYLE}>Explorar Coaching de Marcas →</a>
    </div>
    <div style="flex:1.3 1 460px; min-width:0; display:flex; flex-direction:column; gap:clamp(20px,3vw,40px);">
      <figure data-rise="" style="margin:0; width:78%; align-self:flex-end;"><div style="aspect-ratio:4/5; overflow:hidden; background:#EEEDEA;"><img src="{GONCALO}" alt="Gonçalo Santos, fundador da Hortelã Magenta" loading="lazy" decoding="async" style="display:block; width:100%; height:100%; object-fit:cover; object-position:50% 20%;"></div><figcaption style="margin-top:10px; font-size:16px; color:rgba(28,27,35,.6); font-weight:400;">Gonçalo Santos · Fundador</figcaption></figure>
    </div>
  </div>
</section>'''
    a = t.index('data-screen-label="07a Avenças mensais"')
    b = t.index('</section>', a) + len('</section>')
    t = t[:b] + sec + t[b:]
    t = acesso_rapido(t)
    # 6) «Projetos por especialidade»: cada especialidade leva à sua landing (antes as cinco iam para /projetos) · 2026-11-27
    for nome, lp in [('Vinho', '/design-rotulos-vinho/'), ('Indústria', '/design-comunicacao-industria/'),
                     ('Clínicas dentárias', '/branding-clinicas-dentarias/'), ('Administração pública', '/design-administracao-publica/'),
                     ('Eventos', '/design-de-eventos/')]:
        t, k = re.subn(r'(<a data-fw="[^"]*" href=")/projetos(" [^>]*>' + re.escape(nome) + r'<span)', r'\g<1>' + lp + r'\2', t)
        assert k == 1, ('especialidade', nome, k)
    return t


# Serviços · índice do topo (2026-12-23, Laura: «darle un poco de gracia, como en Projetos»): antetítulo, título e aviso como a
# galeria de Projetos, e por baixo de cada serviço a frase curta do menu do computador. No cursor rosa: «Ver serviço» (capa-fix).
SVC_CURTO = {'Branding': 'Naming, logotipo, estacionário e manual de normas.', 'Design Web': 'Websites, web applications e e-commerce.',
             'Gráfico + Editorial': 'Packaging, folhetos, catálogos e ambientes.', 'Campanhas &amp; Redes Sociais': 'Campanhas digitais e comunidade.',
             'Fotografia &amp; Vídeo': 'Institucional, produto, packshot e motion.', 'Avenças mensais': 'O departamento de comunicação da sua empresa.',
             'Coaching de Marcas': 'Sessões para clarificar posicionamento, identidade e comunicação.'}


def acesso_rapido(t):
    a = t.index('<nav id="c1" aria-label="Serviços" data-screen-label="02 Acesso rápido"')
    b = t.index('</nav>', a) + len('</nav>')
    nav = t[a:b]
    items = re.findall(r'<a href="(#[a-z0-9-]+)"[^>]*><span[^>]*>(\d\d)</span><span[^>]*>([^<]+)</span></a>', nav)
    assert len(items) == 7, items
    lis = ''.join(f'''
    <li style="position:relative; border-top:1px solid rgba(28,27,35,.16);"><a href="{h}" style="display:flex; gap:12px; align-items:baseline; padding:20px 0 24px; color:#1C1B23; text-decoration:none;" style-hover="color:#D82E87;"><span style="font-size:16px; color:#6E6A63; font-variant-numeric:tabular-nums;">{n}</span><span style="display:flex; flex-direction:column; gap:8px; min-width:0;"><span style="font-size:clamp(20px,1.6vw,26px); font-weight:200; letter-spacing:-0.02em; line-height:1.15;">{nm}</span><span style="font-size:16px; line-height:1.45; color:#6E6A63;">{SVC_CURTO[nm]}</span></span></a></li>''' for h, n, nm in items)
    new = ('<nav id="c1" aria-label="Serviços" data-screen-label="02 Acesso rápido" style="background:#e8eced; padding:clamp(64px,10vh,112px) clamp(16px,4vw,64px) clamp(40px,6vh,72px);">'
           '\n  <div style="display:flex; justify-content:space-between; align-items:flex-end; gap:16px 48px; flex-wrap:wrap; margin-bottom:var(--sp-title);">'
           '<div><p style="margin:0 0 16px; font-size:18px; letter-spacing:.1em; text-transform:uppercase; color:#6E6A63;"><span aria-hidden="true" style="color:#D82E87;">—</span> Índice</p>'
           '<h2 data-fw="200@1123:100" style="margin:0; font-size:clamp(36px,3.52vw,64px); font-weight:100; letter-spacing:-0.05em; line-height:.95;">Sete serviços, uma comunicação coerente.</h2></div>'
           '<p style="margin:0; font-size:18px; color:rgba(28,27,35,.6); font-weight:400;"><span data-hm-hint-fine="">Clique para ver cada serviço</span><span data-hm-hint-touch="">Toque para ver cada serviço</span></p></div>'
           '\n  <ol data-hm-idx="" style="list-style:none; margin:0; padding:0; display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%,280px),1fr)); gap:0 clamp(16px,2vw,32px);">' + lis + '\n  </ol>\n</nav>')
    return t[:a] + new + t[b:]


def projetos(t):
    """Filtros (2026-12-23, Laura): em «Setor» também a opção «Todos», como em «Disciplina» (antes só se tirava o setor
    tocando outra vez no escolhido)."""
    o = "const secChips = PJ_SECS.map((c, k) => mk(c, ALL.filter(it => pjOk(it, dSel, c)).length, c === sSel, () => this.setState({ sec: c === sSel ? null : c }), k));"
    n = ("const secChips = [mk('Todos', ALL.filter(it => pjOk(it, dSel, null)).length, !sSel, () => this.setState({ sec: null }), 0), "
         "...PJ_SECS.map((c, k) => mk(c, ALL.filter(it => pjOk(it, dSel, c)).length, c === sSel, () => this.setState({ sec: c === sSel ? null : c }), k + 1))];")
    return _rep(t, o, n)


def _blog_sem_exemplos(t):
    """NÃO SE APLICA (2026-11-24, pedido de Laura: manter os seis cartões de exemplo para mostrar como fica o blog).
    Se se quiser retirar os cartões quando houver artigos reais, renomear para blog()."""
    m = re.search(r'const PAGE = \{"items":\[.*?\],"chips":\[.*?\],', t, re.S)
    assert m
    t = t[:m.start()] + 'const PAGE = {"items":[],"chips":[],' + t[m.end():]
    # barra flutuante de filtros (sem artigos para filtrar) e grelha «Todos os artigos»
    n = t.index('<nav aria-label="Filtrar artigos por tema"')
    a = t.rfind('<div', 0, n)
    b = t.index('</div>', t.index('</nav>', n)) + 6
    t = t[:a] + t[b:]
    a = t.index('<p data-posts-top=""')
    b = t.index('</sc-for>', a)
    b = t.index('</div>', b) + 6
    t = t[:a] + t[b:]
    t = t.replace('<span aria-hidden="true">·</span><span>6 min de leitura</span>', '', 1)
    return t


def artigo(t):
    """«Continue a ler» mostrava três artigos que não existem (todos ligavam a este). Passa a «Continue a explorar» com páginas reais."""
    a = t.index('data-screen-label="03 Relacionados"')
    a = t.rfind('<section', 0, a)
    b = t.index('</section>', a) + 10
    cards = [
        ('/servicos/design-web', 'https://hortelamagenta.pt/media/pages/projetos/camolas/93fc94cba4-1736267817/hortelamagenta_portfolio_marca_camolas_site_02-1900x.jpg', 'Serviço', 'Criação de sites para empresas', 'Site da Adega Camolas'),
        ('/projetos/knowledgebiz', 'https://hortelamagenta.pt/media/pages/projetos/knowledgebiz/41d543fd60-1711376064/hortelamagenta_portfolio_marca_knowledgebiz_banner-1900x.jpg', 'Projeto', 'Knowledgebiz: rebranding e website', 'Cartazes da Knowledgebiz'),
        ('/projetos/farinhas-firmos', 'https://hortelamagenta.pt/media/pages/projetos/farinhas-firmos/0d8085f2b6-1733915142/hortelamagenta_portfolio_marca_farinhafirmos_farinha_sacos_02-1900x.jpg', 'Projeto', 'Farinhas Firmos: um projeto 360º', 'Embalagens da Farinhas Firmos'),
    ]
    html = ''.join(f'''
    <a href="{h}" data-cursor="Ver" style="display:block; color:#1C1B23; text-decoration:none;"><div style="aspect-ratio:4/3; overflow:hidden; background:#EEEDEA;"><img src="{img}" alt="{att(alt)}" loading="lazy" decoding="async" style="display:block; width:100%; height:100%; object-fit:cover; transition:transform 1.2s cubic-bezier(.2,.7,.2,1);" style-hover="transform:scale(1.04);"></div><p style="margin:18px 0 12px; font-size:18px; color:#6E6A63;"><span style="color:#1C1B23;">{k}</span></p><h3 data-m="card-title" style="margin:0; font-size:clamp(22px,1.6vw,24px); font-weight:200; letter-spacing:-0.02em; line-height:1.2;">{esc(ti)}</h3></a>''' for h, img, k, ti, alt in cards)
    sec = f'''<section data-cursor-bg="light" data-screen-label="03 Relacionados" style="background:#f6f7f8; padding:var(--sp-block) clamp(16px,4vw,64px) var(--sp-block) clamp(16px,4vw,64px);">
  <div style="display:flex; justify-content:space-between; align-items:flex-end; gap:20px; flex-wrap:wrap; margin-bottom:var(--sp-title);"><h2 data-fw="200@1372:100" style="margin:0; font-size:clamp(34px,2.88vw,51px); font-weight:100; letter-spacing:-0.045em; line-height:1;">Continue a explorar</h2><a href="/projetos" style="font-size:18px; color:#1C1B23; text-decoration:none; border-bottom:1px solid #D82E87; padding-bottom:5px;">Ver todos os projetos →</a></div>
  <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%,300px),1fr)); gap:48px clamp(24px,3vw,48px); align-items:start;">{html}
  </div>
</section>'''
    return t[:a] + sec + t[b:]


FORM_JS = ("submitForm: e => { e.preventDefault(); const f = e.currentTarget || e.target; if (!f || this.__sending) return; this.__sending = 1; "
           "const fd = new FormData(f); fd.append('pagina', location.pathname); fd.append('t0', String(this.__t0 || 0)); "
           "const done = ok => { this.__sending = 0; if (ok) { try { sessionStorage.setItem('hm-form', '1'); } catch (x) {} location.href = '/obrigado'; } else this.setState({ formErr: true }); }; "
           "fetch('/wp-json/hm/v1/contacto', { method: 'POST', body: fd, credentials: 'same-origin' }).then(r => r.json()).then(d => done(d && d.ok)).catch(() => done(false)); }, "
           "errShow: this.state.formErr ? 'block' : 'none', ")


def camolas(t):
    """O site: as capturas de página inteira (Vinhos ~30.000 px no telemóvel) passavam a 16× a velocidade do dedo, porque
    cada página tinha uma fatia fixa do percurso. O andamento passa a ser calculado em capa-fix (hm-boceto-fix.js,
    «O site»): todas as capturas à mesma velocidade, com o percurso medido pela altura real de cada uma.
    Para isso os efeitos do desenho deixam de pegar nesta secção (data-scrub/data-sstep -> data-hm-scrub/data-hm-sstep)."""
    t = _rep(t, 'id="digital" data-tone="blue" data-scrub="pin" data-sstep="3"', 'id="digital" data-tone="blue" data-hm-scrub="pin" data-hm-sstep="3"')
    # 2026-12-23: o vídeo «Filme» abre-se de baixo e sem paragem, e o de João Bordeira (canto) abre-se mais devagar;
    # os dois passam a ser tratados em capa-fix (data-hm-grow / data-hm-corner) em vez dos efeitos do desenho
    t = _rep(t, 'data-grow="center"', 'data-hm-grow="bottom"')
    t = _rep(t, 'data-corner=""', 'data-hm-corner=""')
    return t


def home(t):
    """Showreel: o antetítulo «— Showreel» ficava por cima do título gigante (as hastes de «Veja o showreel» tocavam-no,
    e mais ainda quando o título cresce ao descer). Mais espaço por baixo do antetítulo."""
    return _rep(t, '<p style="margin:0; font-size:18px; letter-spacing:.1em; text-transform:uppercase; color:#6E6A63;"><span aria-hidden="true" style="color:#D82E87;">—</span> Showreel</p>\n      <h2 data-reel-l=""',
                '<p style="margin:0 0 clamp(14px,3vh,34px); font-size:18px; letter-spacing:.1em; text-transform:uppercase; color:#6E6A63;"><span aria-hidden="true" style="color:#D82E87;">—</span> Showreel</p>\n      <h2 data-reel-l=""')


def sobre(t):
    """Opinião da Mafraria: a fotografia apontava para assets/clientes/mafraria.jpg, que não vem no pacote do desenho
    (imagem partida). Usa uma peça da própria Mafraria («Um café singular», na mediateca)."""
    t = _rep(t, "img: ((window.__resources && window.__resources['assets/clientes/mafraria.jpg']) || 'assets/clientes/mafraria.jpg')",
             "img: '/wp-content/uploads/2026/11/mafraria_slide_2-1024x1024.jpg'")
    # «Uma forma de estar descontraída»: o texto centrado na vertical com a palavra (estava alinhado pela linha de base, mais abaixo)
    t = _rep(t, 'gap:12px clamp(32px,5vw,96px); align-items:baseline; padding:clamp(22px,3vw,40px) 0; border-bottom:1px solid rgba(28,27,35,.12);"><h3 style="margin:0; display:flex;',
             'gap:12px clamp(32px,5vw,96px); align-items:center; padding:clamp(22px,3vw,40px) 0; border-bottom:1px solid rgba(28,27,35,.12);"><h3 style="margin:0; padding-top:.23em; display:flex;', n=3)
    return t


def contacto(t):
    """Formulário: envia de verdade (POST /wp-json/hm/v1/contacto, ver hm-formulario.php) e segue para /obrigado.
    Campo isco invisível, hora de início e pré-seleção do serviço a partir de ?servico= nas ligações das páginas de serviço."""
    t = _rep(t, "submitForm: e => { e.preventDefault(); this.setState({ sent: true }); }, ", FORM_JS)
    # hora de abertura da página (anti-robô simples)
    t = _rep(t, 'componentDidMount() {', 'componentDidMount() { this.__t0 = Math.floor(Date.now() / 1000);')
    # campo isco (escondido) no início do formulário
    t = _rep(t, 'aria-label="Formulário de contacto" style="display:{{ formShow }};',
             'aria-label="Formulário de contacto" style="display:{{ formShow }};')
    a = t.index('<form sc-camel-on-submit="{{ submitForm }}"')
    b = t.index('>', a) + 1
    honey = '<div aria-hidden="true" style="position:absolute; left:-9999px; width:1px; height:1px; overflow:hidden;"><label for="empresa_url">Não preencher</label><input id="empresa_url" name="empresa_url" type="text" tabindex="-1" autocomplete="off"></div>'
    t = t[:b] + honey + t[b:]
    # mensagem de erro (se o envio falhar)
    err = ('<div role="alert" style="display:{{ errShow }}; grid-column:1 / -1; margin:0; padding:16px 0 0; font-size:18px; font-weight:300; line-height:1.5; color:#4A4743;">'
           'Não foi possível enviar a mensagem. Tente de novo ou fale connosco pelo telefone <a href="tel:+351211806292" style="color:#1C1B23;">(+351) 211 806 292</a>.</div>')
    c = t.index('</form>')
    t = t[:c] + err + t[c:]
    # morada em três linhas (estava em quatro numa coluna de ~290 px), com a mesma letra das outras colunas e sem quebras dentro de cada linha
    t = _rep(t, 'style="display:block; font-size:clamp(20px,1.6vw,26px); font-weight:200; letter-spacing:-0.02em; line-height:1.3; color:#1C1B23; text-decoration:none;" style-hover="color:#D82E87;">R. Dr. Miguel Bombarda nº 88<br>2860-461 Moita, Portugal</a>',
             'style="display:block; font-size:clamp(20px,1.6vw,26px); font-weight:200; letter-spacing:-0.02em; line-height:1.3; color:#1C1B23; text-decoration:none;" style-hover="color:#D82E87;"><span style="white-space:nowrap;">R. Dr. Miguel Bombarda</span><br><span style="white-space:nowrap;">nº 88, 2860-461 Moita</span><br>Portugal</a>')
    # pré-seleção do serviço (?servico=Branding)
    pre = ('<script>(function(){if(window.__hmSv)return;window.__hmSv=1;try{var v=new URLSearchParams(location.search).get("servico");if(!v)return;var n=0;'
           '(function f(){var s=document.getElementById("servico");if(s){for(var i=0;i<s.options.length;i++){if(s.options[i].text===v){s.selectedIndex=i;break}}return}if(n++<80)setTimeout(f,100)})()}catch(e){}})();</script>')
    t = t.replace('</helmet>', pre + '\n</helmet>', 1)
    return t
