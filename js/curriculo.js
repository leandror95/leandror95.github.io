(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const p2 = n => String(n).padStart(2, '0');
  const agora = () => { const d = new Date(); return [d.getHours(), d.getMinutes(), d.getSeconds()].map(p2).join(':'); };
  const raizDoc = document.documentElement;
  const cria = (tag, texto, classe) => {
    const el = document.createElement(tag);
    if (texto != null) el.textContent = texto;
    if (classe) el.className = classe;
    return el;
  };
  const linha = (...celulas) => {
    const tr = cria('tr', null, 'novo');
    celulas.forEach(c => tr.append(cria('td', c)));
    return tr;
  };
  const move = (marca, alvo) => {
    if (!alvo || !alvo.offsetWidth) return;
    for (const [k, v] of [['--x', alvo.offsetLeft], ['--y', alvo.offsetTop], ['--w', alvo.offsetWidth], ['--h', alvo.offsetHeight]]) marca.style.setProperty(k, `${v}px`);
  };

  /* Pausa e tema */
  const reduz = matchMedia('(prefers-reduced-motion: reduce)');
  let pausado = reduz.matches;
  const botaoPausa = $('#pausa');
  const mostraPausa = () => {
    document.body.classList.toggle('pausado', pausado);
    botaoPausa.setAttribute('aria-pressed', pausado);
  };
  botaoPausa.addEventListener('click', () => { pausado = !pausado; mostraPausa(); acorda(); });

  $('#tema').addEventListener('click', e => {
    const escuro = getComputedStyle(raizDoc).colorScheme === 'dark' || (!raizDoc.dataset.tema && matchMedia('(prefers-color-scheme: dark)').matches);
    const troca = () => { raizDoc.dataset.tema = escuro ? 'claro' : 'escuro'; try { localStorage.tema = raizDoc.dataset.tema; } catch { /* sem armazenamento */ } };
    if (!document.startViewTransition || pausado) return troca();
    const r = e.currentTarget.getBoundingClientRect();
    raizDoc.style.setProperty('--cx', `${r.x + r.width / 2}px`); raizDoc.style.setProperty('--cy', `${r.y + r.height / 2}px`);
    raizDoc.classList.add('vt-tema');
    document.startViewTransition(troca).finished.finally(() => raizDoc.classList.remove('vt-tema'));
  });

  /* Menu: a marca acompanha a seção em leitura */
  const doca = $('.doca'), links = $$('a', doca), secoes = links.map(a => $(a.hash));
  let atual = -1;
  const acompanha = () => {
    const meio = innerHeight * .4;
    let i = 0;
    secoes.forEach((s, j) => { if (s.getBoundingClientRect().top <= meio) i = j; });
    if (scrollY + innerHeight >= raizDoc.scrollHeight - 4) i = secoes.length - 1;
    if (i === atual) return;
    links[atual]?.removeAttribute('aria-current'); atual = i;
    links[i].setAttribute('aria-current', 'true'); move($('.marca', doca), links[i]);
  };
  addEventListener('scroll', acompanha, { passive: true });

  /* Partículas: a forma muda conforme a especialidade */
  const tela = $('#tela'), g = tela.getContext('2d');
  const CORES = { integra: '#FF7A66', ia: '#B29BFF', app: '#4FDCDB', mesa: '#FFC94D' };
  const FRASES = {
    integra: 'Dados que saem de um sistema e chegam certos no outro.',
    ia: 'Chatbots e agentes que trabalham com as informações da empresa.',
    app: 'Aplicativos para resolver uma tarefa pelo celular.',
    mesa: 'Programas de cadastro e operação para o dia a dia.'
  };
  const desenhos = {
    integra(c) {
      c.lineWidth = 16; c.beginPath();
      [[70, 90], [70, 310], [330, 90], [330, 310]].forEach(([x, y]) => { c.moveTo(200, 200); c.lineTo(x, y); }); c.stroke();
      [[70, 90, 42], [70, 310, 42], [330, 90, 42], [330, 310, 42], [200, 200, 66]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); });
    },
    ia(c) {
      c.lineWidth = 24; c.beginPath(); c.roundRect(40, 60, 320, 230, 60); c.stroke();
      c.beginPath(); c.moveTo(110, 285); c.lineTo(100, 365); c.lineTo(190, 290); c.fill();
      const brilho = (x, y, r) => { c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); };
      brilho(175, 180, 82); brilho(275, 130, 40);
    },
    app(c) {
      c.lineWidth = 24; c.beginPath(); c.roundRect(105, 20, 190, 360, 40); c.stroke();
      c.fillRect(170, 45, 60, 14);
      c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(152, 205); c.lineTo(188, 243); c.lineTo(250, 168); c.stroke();
    },
    mesa(c) {
      c.lineWidth = 22; c.beginPath(); c.roundRect(25, 60, 350, 280, 30); c.stroke();
      c.fillRect(30, 70, 340, 48);
      [[70, 160, 110, 22], [70, 205, 110, 22], [70, 250, 70, 34], [220, 160, 112, 124]].forEach(r => c.fillRect(...r));
    }
  };
  const N = innerWidth < 800 ? 900 : 1700;
  const formas = {};
  for (const k in desenhos) {
    const o = document.createElement('canvas'); o.width = o.height = 400;
    const c = o.getContext('2d', { willReadFrequently: true }); desenhos[k](c);
    const px = c.getImageData(0, 0, 400, 400).data, pts = [];
    for (let y = 0; y < 400; y += 4) for (let x = 0; x < 400; x += 4) if (px[(y * 400 + x) * 4 + 3] > 128) pts.push([x - 200, y - 200]);
    formas[k] = Array.from({ length: N }, () => pts[Math.floor(Math.random() * pts.length)]);
  }
  const part = Array.from({ length: N }, () => ({ x: (Math.random() - .5) * 900, y: (Math.random() - .5) * 700, vx: 0, vy: 0, z: Math.random(), f: Math.random() * 7 }));
  let cat = 'integra', larg = 0, alt = 0, naTela = true, quadro = 0, escolheu = false;
  const rato = { x: 9e3, y: 9e3 };
  const mede = () => {
    const d = Math.min(devicePixelRatio, 2);
    larg = tela.clientWidth; alt = tela.clientHeight; tela.width = larg * d; tela.height = alt * d; g.setTransform(d, 0, 0, d, 0, 0);
  };
  function pinta(t) {
    quadro = 0;
    const parado = pausado, esc = Math.min(larg / 440, alt / 420);
    g.clearRect(0, 0, larg, alt); g.fillStyle = CORES[cat];
    const giro = parado ? 0 : Math.sin(t / 2600) * .32, cos = Math.cos(giro), sen = Math.sin(giro);
    part.forEach((p, i) => {
      const [ax, ay] = formas[cat][i], prof = (p.z - .5) * 90;
      const tx = (ax * cos + prof * sen) * esc, ty = (ay + (parado ? 0 : Math.sin(t / 900 + p.f) * 3)) * esc;
      if (parado) { p.x = tx; p.y = ty; p.vx = p.vy = 0; } else {
        const k = .018 + p.z * .03;
        p.vx += (tx - p.x) * k; p.vy += (ty - p.y) * k;
        const dx = p.x - rato.x, dy = p.y - rato.y, d2 = dx * dx + dy * dy;
        if (d2 < 6400) { const f = (6400 - d2) / 6400 * 4.5 / (Math.sqrt(d2) + .1); p.vx += dx * f; p.vy += dy * f; }
        p.vx *= .82; p.vy *= .82; p.x += p.vx; p.y += p.vy;
      }
      g.globalAlpha = .45 + p.z * .55;
      const r = (1.1 + p.z * 1.7) * Math.max(esc, .75);
      g.beginPath(); g.arc(larg / 2 + p.x, alt / 2 + p.y, r, 0, 6.3); g.fill();
    });
    acorda();
  }
  let pintouParado = '';
  function acorda() {
    if (quadro || !naTela) return;
    const chave = `${cat}${larg}${alt}`;
    if (pausado) { if (pintouParado === chave) return; pintouParado = chave; } else pintouParado = '';
    quadro = requestAnimationFrame(pinta);
  }
  tela.addEventListener('pointermove', e => { const r = tela.getBoundingClientRect(); rato.x = e.clientX - r.x - larg / 2; rato.y = e.clientY - r.y - alt / 2; });
  ['pointerleave', 'pointercancel'].forEach(ev => tela.addEventListener(ev, () => { rato.x = rato.y = 9e3; }));
  new IntersectionObserver(([e]) => { naTela = e.isIntersecting; acorda(); }).observe(tela);
  const opcoes = $$('.oque button');
  let destino = 'fluxo';
  function escolhe(b) {
    cat = b.dataset.cat; destino = b.dataset.ir; raizDoc.dataset.cat = cat;
    opcoes.forEach(o => o.setAttribute('aria-pressed', o === b));
    $('#frase').textContent = FRASES[cat]; acorda();
  }
  opcoes.forEach(b => b.addEventListener('click', () => { escolheu = true; escolhe(b); }));
  setInterval(() => {
    if (escolheu || pausado || !naTela || document.hidden || $('.forma').matches(':hover,:focus-within')) return;
    escolhe(opcoes[(opcoes.findIndex(o => o.dataset.cat === cat) + 1) % opcoes.length]);
  }, 5000);
  $('#exemplo').addEventListener('click', () => { escolheu = true; mostra(destino, false); });

  /* Demonstrações: cada uma devolve o passo que roda sozinho */
  const mostraAlerta = (raiz, titulo, texto) => {
    const a = $('.alerta', raiz);
    if (titulo != null) { $('strong', a).textContent = titulo; $('span', a).textContent = texto; }
    a.hidden = false;
  };
  const fechaAlerta = raiz => { $('.alerta', raiz).hidden = true; };

  const demos = {
    proc(raiz) {
      const lotes = [
        ['1001;Suco Tropical;Manga;1 Litro;PET;7,90', '1002;Suco Tropical;Uva;1 Litro;PET;8,40'],
        ['1003;Linha Citrus;Limão;700 ml;Garrafa;5,20', '1004;Linha Citrus;Laranja;700 ml;Garrafa;5,60'],
        ['1005;Sabor da Serra;Açaí;350 ml;Lata;4,75', '1006;Sabor da Serra;Caju;350 ml;Lata;3,95']
      ];
      const console_ = $('.proc-console', raiz), corpo = $('tbody', raiz), pasta = $('.pasta', raiz);
      let n = 0, rodando = false;
      const diz = t => { console_.append(cria('span', t)); while (console_.children.length > 7) console_.firstChild.remove(); };
      diz('Monitorando a pasta...');
      async function passo() {
        if (rodando) return;
        rodando = true;
        const lote = lotes[n % lotes.length], nome = `produtos_${p2(++n)}.txt`;
        pasta.classList.add('cai'); await espera(pausado ? 0 : 1050); pasta.classList.remove('cai');
        diz(`Arquivo criado: ${nome}`);
        for (const reg of lote) {
          await espera(450);
          const c = reg.split(';');
          corpo.append(linha(c[0], c[1], c[2], c[5]));
          while (corpo.children.length > 4) corpo.firstChild.remove();
          diz('Registros afetados: 1');
        }
        await espera(350);
        diz(`Cópia em backup\\${nome}`);
        rodando = false;
      }
      $('[data-acao]', raiz).addEventListener('click', passo);
      return { passo, cada: 5200 };
    },

    ponto(raiz) {
      const inicio = 7 * 3600 + 55 * 60;
      let s = inicio, marcas = [];
      const lista = $('.pl-lista', raiz), saida = $('.pl-hora', raiz), ph = $('.pl-h', raiz), pm = $('.pl-m', raiz);
      const hm = () => `${p2(Math.floor(s / 3600))}:${p2(Math.floor(s / 60) % 60)}`;
      const desenha = () => {
        saida.textContent = `${hm()}:${p2(s % 60)}`;
        ph.style.transform = `rotate(${s / 120}deg)`; pm.style.transform = `rotate(${s / 10}deg)`;
      };
      const novoDia = () => { s = inicio; marcas = []; lista.replaceChildren(); desenha(); };
      function marca() {
        if (marcas.length === 4) novoDia();
        if (marcas.at(-1) === hm()) return mostraAlerta(raiz);
        marcas.push(hm());
        lista.append(cria('li', `${marcas.length % 2 ? 'Entrada' : 'Saída'} marcada às ${hm()}`));
      }
      $('[data-acao]', raiz).addEventListener('click', () => { if (pausado && marcas.length) { s += 3600; desenha(); } marca(); });
      $('.alerta button', raiz).addEventListener('click', () => fechaAlerta(raiz));
      const horarios = [8, 12, 13, 17];
      desenha();
      return {
        cada: 100, sempre: true,
        passo(sozinho) {
          if (!$('.alerta', raiz).hidden) return;
          s += 47; if (s >= 18.5 * 3600) novoDia(); desenha();
          if (sozinho && marcas.length < 4 && s >= horarios[marcas.length] * 3600) marca();
        }
      };
    },

    agentes(raiz) {
      const form = $('form', raiz), lider = $('.ag-lider', raiz), fala = $('small', lider), fios = $('.ag-fios', raiz), time = $$('.ag-time li', raiz);
      const temas = ['IA no controle de ponto', 'Busca vetorial em documentos', 'Agentes para suporte técnico'];
      let n = 0, rodando = false;
      async function pesquisa() {
        if (rodando) return;
        rodando = true;
        lider.classList.remove('fim');
        time.forEach(li => { li.classList.remove('indo'); $('small', li).textContent = 'recebendo tema'; });
        fala.textContent = 'distribuindo o tema'; fios.classList.add('vai');
        await espera(900);
        await Promise.all(time.map(async (li, i) => {
          const d = [1500, 2100, 2900, 1900][i];
          li.style.setProperty('--d', `${d}ms`); li.classList.add('indo');
          $('small', li).textContent = `busca com ${li.dataset.f}`;
          await espera(d);
          $('small', li).textContent = 'respondeu';
        }));
        fios.classList.remove('vai');
        fala.textContent = 'comparando respostas'; await espera(900);
        lider.classList.add('fim'); fala.textContent = 'consenso, discussão encerrada';
        rodando = false;
      }
      form.addEventListener('submit', e => { e.preventDefault(); if (form.tema?.value.trim() || $('input', form).value.trim()) pesquisa(); else $('input', form).focus(); });
      return { cada: 8200, passo() { if (rodando) return; $('input', form).value = temas[n++ % temas.length]; pesquisa(); } };
    },

    despesas(raiz) {
      const lista = $('.dp-lista', raiz), grafico = $('.dp-grafico', raiz), folha = $('.dp-folha', raiz);
      const exemplos = [['Mercado', 86.4], ['Ônibus', 9.4], ['Almoço', 32], ['Livro de C#', 74.9], ['Internet', 99.9], ['Farmácia', 27.35]];
      const brl = v => v.toFixed(2).replace('.', ',');
      let itens = [], n = 0;
      const barras = [...Array(7)].map((_, i) => {
        const d = new Date(); d.setDate(d.getDate() - 6 + i);
        const col = cria('div'), valor = cria('span', '0'), tubo = cria('div', null, 'dp-tubo'), cor = cria('i');
        tubo.append(cor); col.append(valor, tubo, cria('span', 'DSTQQSS'[d.getDay()])); grafico.append(col);
        return { valor, cor };
      });
      function desenha() {
        const total = itens.reduce((a, x) => a + x.valor, 0);
        barras.forEach((b, i) => {
          const soma = itens.filter(x => x.dia === i).reduce((a, x) => a + x.valor, 0);
          b.valor.textContent = Math.round(soma); b.cor.style.scale = `1 ${total ? soma / total : 0}`;
        });
      }
      function poe(titulo, valor) {
        const dia = 6 - (n++ * 2) % 7, item = { titulo, valor, dia };
        const d = new Date(); d.setDate(d.getDate() - 6 + dia);
        const li = cria('li'), meio = cria('div', titulo), x = cria('button', '✕');
        meio.append(cria('small', d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })));
        x.type = 'button'; x.setAttribute('aria-label', `Excluir ${titulo}`);
        x.addEventListener('click', () => { itens = itens.filter(y => y !== item); li.remove(); desenha(); });
        li.append(cria('span', brl(valor), 'dp-valor'), meio, x);
        item.li = li; itens.unshift(item); lista.prepend(li);
        while (itens.length > 4) itens.pop().li.remove();
        desenha();
      }
      const abre = v => { folha.classList.toggle('aberta', v); folha.inert = !v; };
      const preenche = () => { const [t, v] = exemplos[n % exemplos.length]; folha.titulo.value = t; folha.valor.value = brl(v); };
      const envia = () => {
        const v = parseFloat(folha.valor.value.replace(',', '.')), t = folha.titulo.value.trim();
        if (!t) return folha.titulo.focus();
        if (!(v > 0)) return folha.valor.focus();
        poe(t, v); abre(false);
      };
      $('.dp-mais', raiz).addEventListener('click', () => { const v = !folha.classList.contains('aberta'); if (v) preenche(); abre(v); if (v) folha.titulo.focus({ preventScroll: true }); });
      folha.addEventListener('submit', e => { e.preventDefault(); envia(); });
      poe(...exemplos[0]); poe(...exemplos[1]);
      return { cada: 1900, passo() { if (folha.classList.contains('aberta')) envia(); else { preenche(); abre(true); } } };
    },

    hotel(raiz) {
      const form = $('form', raiz), corpo = $('tbody', raiz);
      const gente = [['Ana Souza', 0], ['Bruno Lima', 1], ['Carla Dias', 2], ['Davi Rocha', 0]];
      let id = 0, n = 0, rodando = false;
      const poe = (nome, cargo) => { corpo.append(linha(++id, nome, cargo)); while (corpo.children.length > 4) corpo.firstChild.remove(); };
      function salva() {
        const nome = form.nome.value.trim();
        if (!nome) return mostraAlerta(raiz, 'Campo vazio', 'Preencha o nome');
        poe(nome, form.cargo.value); form.nome.value = '';
        mostraAlerta(raiz, 'Dados salvos', 'Registro salvo com sucesso!');
      }
      form.addEventListener('submit', e => { e.preventDefault(); salva(); });
      $('.alerta button', raiz).addEventListener('click', () => fechaAlerta(raiz));
      poe('Elisa Prado', 'Gerente');
      return {
        cada: 4600,
        async passo(_, livre) {
          if (rodando) return;
          rodando = true;
          const [nome, cargo] = gente[n++ % gente.length];
          form.nome.value = '';
          for (const l of nome) { if (!livre()) break; form.nome.value += l; await espera(75); }
          if (livre()) { form.cargo.selectedIndex = cargo; await espera(400); }
          if (livre()) { salva(); await espera(1300); if (livre()) fechaAlerta(raiz); }
          rodando = false;
        }
      };
    },

    smtp(raiz) {
      const form = $('form', raiz), rota = $('.sm-rota', raiz), log = $('.sm-log', raiz);
      let rodando = false, n = 0;
      const diz = t => { log.append(cria('span', `${agora()} ${t}`)); while (log.children.length > 3) log.firstChild.remove(); };
      diz('Pronto para testar');
      async function envia() {
        if (rodando) return;
        if (!form.host.value.trim() || !form.para.value.trim()) return mostraAlerta(raiz, 'Campo vazio', 'Informe o servidor e o destino');
        rodando = true;
        const ok = ['25', '465', '587', '2525'].includes(form.porta.value.trim());
        rota.classList.remove('vai', 'cai'); void rota.offsetWidth; rota.classList.add(ok ? 'vai' : 'cai');
        diz(`Conectando em ${form.host.value}:${form.porta.value}`);
        await espera(1100);
        diz(ok ? 'E-mail enviado!' : 'Erro: sem resposta nesta porta');
        mostraAlerta(raiz, ok ? 'Mensagem' : 'Servidor não está respondendo', ok ? 'E-mail enviado com sucesso' : 'Confira a porta e tente de novo');
        rodando = false;
      }
      form.addEventListener('submit', e => { e.preventDefault(); envia(); });
      $('.alerta button', raiz).addEventListener('click', () => { fechaAlerta(raiz); rota.classList.remove('vai', 'cai'); });
      return {
        cada: 4400,
        async passo(_, livre) {
          form.porta.value = n++ % 2 ? '587' : '999';
          await envia(); await espera(1700);
          if (livre()) { fechaAlerta(raiz); rota.classList.remove('vai', 'cai'); }
        }
      };
    }
  };


  demos.fluxo = raiz => {
    const area = $('.fx-tela', raiz), svg = $('.fx-fios', area), estado = $('.fx-estado', raiz), valor = $('select', raiz);
    const titulo = $('.fx-saida span', raiz), pre = $('.fx-saida pre', raiz);
    const no = n => $(`[data-n=${n}]`, area), nos = $$('.fx-no', area), fios = {};
    [['inicio', 'dados'], ['dados', 'regra'], ['regra', 'sim'], ['regra', 'nao']].forEach(([de, para]) => {
      const caminhos = ['base', 'luz'].map(c => {
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('class', c); p.setAttribute('pathLength', 1); svg.append(p); return p;
      });
      fios[para] = { de, caminhos };
    });
    new ResizeObserver(() => {
      const emPe = no('dados').offsetTop > no('inicio').offsetTop + 30;
      for (const k in fios) {
        const p = no(fios[k].de), q = no(k);
        const [x1, y1, x2, y2] = emPe
          ? [p.offsetLeft + p.offsetWidth / 2, p.offsetTop + p.offsetHeight, q.offsetLeft + q.offsetWidth / 2, q.offsetTop]
          : [p.offsetLeft + p.offsetWidth, p.offsetTop + p.offsetHeight / 2, q.offsetLeft, q.offsetTop + q.offsetHeight / 2];
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        const d = emPe ? `M${x1} ${y1}C${x1} ${my} ${x2} ${my} ${x2} ${y2}` : `M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
        fios[k].caminhos.forEach(f => f.setAttribute('d', d));
        const rotulo = { sim: '.fx-v', nao: '.fx-f' }[k];
        if (rotulo) {
          const r = $(rotulo, area), lado = k === 'sim' ? -1 : 1;
          r.style.left = `${emPe ? mx + lado * 34 : mx - 6}px`; r.style.top = `${emPe ? my : my + lado * 26}px`;
        }
      }
    }).observe(area);
    const saidas = v => ({
      inicio: { pedido: 1042, cliente: 'Loja Exemplo', valor: v },
      dados: { numero: 1042, cliente: 'Loja Exemplo', total: v },
      regra: { numero: 1042, total: v, saida: v > 500 ? 'verdadeiro' : 'falso' },
      sim: { enviado: true, assunto: 'Pedido 1042 acima do valor' },
      nao: { status: 201, mensagem: 'Pedido criado' }
    });
    let rodando = false, n = 0, dados = {};
    function inspeciona(k) {
      nos.forEach(x => x.setAttribute('aria-pressed', x === no(k)));
      titulo.textContent = `Saída de ${$('b', no(k)).textContent}`;
      pre.textContent = dados[k] ? JSON.stringify([dados[k]]).replace(/([:,])/g, '$1 ') : 'Sem dados nesta execução';
    }
    nos.forEach(x => x.addEventListener('click', () => inspeciona(x.dataset.n)));
    async function executa() {
      if (rodando) return;
      rodando = true; dados = {};
      nos.forEach(x => { x.classList.remove('agora', 'feito', 'fora'); $('em', x).hidden = true; });
      for (const k in fios) fios[k].caminhos[1].classList.remove('vai');
      const v = +valor.value, fim = v > 500 ? 'sim' : 'nao', todas = saidas(v);
      estado.textContent = 'Executando';
      await espera(300);
      for (const k of ['inicio', 'dados', 'regra', fim]) {
        if (fios[k]) { fios[k].caminhos[1].classList.add('vai'); await espera(480); }
        no(k).classList.add('agora'); await espera(650);
        no(k).classList.replace('agora', 'feito'); $('em', no(k)).hidden = false;
        dados[k] = todas[k]; inspeciona(k);
      }
      no(fim === 'sim' ? 'nao' : 'sim').classList.add('fora');
      estado.textContent = 'Sucesso';
      rodando = false;
    }
    inspeciona('inicio');
    $('[data-acao]', raiz).addEventListener('click', executa);
    return { cada: 7600, passo() { if (!rodando) { valor.selectedIndex = n++ % 2; executa(); } } };
  };
  demos.agenda = raiz => {
    const corpo = $('.ag-corpo', raiz), passos = $$('.ag-passos li', raiz);
    const servicos = [['Manicure', 45, 40], ['Pé e mão', 90, 75], ['Alongamento em gel', 120, 150]];
    const ocupados = [[[540, 660], [780, 900]], [[600, 720], [840, 1020]], [[540, 780], [960, 1080]], [[660, 780], [900, 990]]];
    const dias = [];
    for (let d = new Date(), i = 0; dias.length < 4; i++) { d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); if (d.getDay()) dias.push(d); }
    const hora = m => `${p2(Math.floor(m / 60))}:${p2(m % 60)}`, tempo = m => m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)}h${p2(m % 60)}` : `${m / 60}h`;
    const livres = (dia, dur) => { const l = []; for (let m = 540; m + dur <= 1080; m += 45) if (!ocupados[dia].some(([a, b]) => m < b && m + dur > a)) l.push(m); return l; };
    const longo = d => { const s = d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }); return s[0].toUpperCase() + s.slice(1); };
    let etapa = 0, serv = null, dia = 0, min = null;
    const botao = (classe, faz, ...dentro) => { const b = cria('button', '', classe); b.type = 'button'; b.append(...dentro); b.addEventListener('click', faz); return b; };
    const vai = (e, foco) => { etapa = e; desenha(); if (foco) $('h4', corpo).focus({ preventScroll: true }); };
    const voltar = (texto, e) => botao('ag-volta', () => vai(e, true), texto);
    function desenha() {
      passos.forEach((p, i) => { p.className = i < etapa ? 'foi' : ''; if (i === etapa) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current'); });
      const titulo = cria('h4', ['Qual serviço?', 'Quando?', 'Confira e confirme', 'Pedido enviado!'][etapa]); titulo.tabIndex = -1;
      const bloco = cria('div', '', 'ag-etapa'); bloco.append(titulo);
      if (etapa === 0) servicos.forEach((s, i) => { const t = cria('span'); t.append(cria('b', s[0]), cria('small', tempo(s[1]))); bloco.append(botao('ag-serv', () => { serv = i; min = null; vai(1, true); }, t, cria('strong', `R$ ${s[2]}`))); });
      if (etapa === 1) {
        const faixa = cria('div', '', 'ag-dias'), grade = cria('div', '', 'ag-horas');
        const marca = i => {
          dia = i; $$('button', faixa).forEach((b, j) => b.setAttribute('aria-pressed', j === i));
          grade.replaceChildren(...livres(i, servicos[serv][1]).map(m => botao('', () => { min = m; vai(2, true); }, hora(m))));
        };
        dias.forEach((d, i) => { const q = livres(i, servicos[serv][1]).length; faixa.append(botao('', () => marca(i), cria('small', d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')), cria('b', d.getDate()), cria('small', q === 1 ? '1 vaga' : `${q} vagas`))); });
        bloco.append(faixa, grade, voltar('Trocar serviço', 0)); marca(dia);
      }
      if (etapa >= 2) {
        const s = servicos[serv], r = cria('div', '', 'ag-resumo');
        r.append(cria('span', s[0]), cria('b', longo(dias[dia])), cria('span', `${hora(min)} às ${hora(min + s[1])}`), cria('strong', `R$ ${s[2]}`));
        if (etapa === 2) bloco.append(r, botao('ag-ouro', () => vai(3, true), 'Pedir agendamento'), cria('p', 'O studio confirma pelo WhatsApp.'), voltar('Trocar horário', 1));
        else { bloco.classList.add('fim'); bloco.prepend(cria('i', '✓', 'ag-certo')); bloco.append(cria('p', 'O studio vai confirmar e você recebe a resposta no WhatsApp.'), r, voltar('Agendar de novo', 0)); }
      }
      corpo.replaceChildren(bloco);
    }
    desenha();
    let n = 0;
    return {
      cada: 2300,
      passo() {
        if (etapa === 0) { serv = n % 3; dia = (n + 1) % 4; vai(1); }
        else if (etapa === 1) { const l = livres(dia, servicos[serv][1]); if (l.length) { min = l[n % l.length]; vai(2); } else { dia = (dia + 1) % 4; desenha(); } }
        else if (etapa === 2) vai(3);
        else { n++; vai(0); }
      }
    };
  };

  /* Vitrine: um sistema por vez */
  const abas = $$('[role=tab]'), marcaAba = $('.abas .marca');
  const chave = aba => aba.id.slice(4);
  let ativa = 'fluxo', palcoVisivel = false;
  function mostra(k, anima = true) {
    const de = abas.findIndex(a => chave(a) === ativa), para = abas.findIndex(a => chave(a) === k);
    if (de === para) return;
    const troca = () => {
      ativa = k;
      abas.forEach((a, i) => { a.setAttribute('aria-selected', i === para); a.tabIndex = i === para ? 0 : -1; $(`#painel-${chave(a)}`).hidden = i !== para; });
      $('.abas').dataset.cat = abas[para].dataset.cat; move(marcaAba, abas[para]);
      const faixa = $('.abas');
      if (faixa.scrollWidth > faixa.clientWidth) faixa.scrollTo({ left: abas[para].offsetLeft - 20, behavior: pausado ? 'auto' : 'smooth' });
    };
    raizDoc.style.setProperty('--dir', para > de ? 1 : -1);
    if (anima && !pausado && document.startViewTransition) document.startViewTransition(troca).ready.catch(() => {}); else troca();
  }
  abas.forEach((a, i) => {
    a.addEventListener('click', () => mostra(chave(a)));
    a.addEventListener('keydown', e => {
      const passo = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      const j = passo ? (i + passo + abas.length) % abas.length : { Home: 0, End: abas.length - 1 }[e.key];
      if (j == null) return;
      e.preventDefault(); mostra(chave(abas[j])); abas[j].focus({ preventScroll: true });
    });
  });
  $('.abas').dataset.cat = 'integra';
  new IntersectionObserver(([e]) => { palcoVisivel = e.isIntersecting; }, { threshold: .25 }).observe($('.paineis'));

  $$('[data-demo]').forEach(peca => {
    const mini = $('.mini', peca), k = peca.dataset.demo, demo = demos[k](mini);
    let mexeu = false, ultimo = 0;
    const livre = () => !mexeu && !pausado;
    ['pointerdown', 'keydown', 'focusin'].forEach(ev => mini.addEventListener(ev, () => { mexeu = true; }));
    setInterval(() => {
      if (pausado || document.hidden || !palcoVisivel || ativa !== k || (mexeu && !demo.sempre)) return;
      const t = Date.now();
      if (t - ultimo < demo.cada) return;
      ultimo = t; demo.passo(!mexeu, livre);
    }, Math.min(demo.cada, 300));
  });

  /* Linguagens: repositórios próprios, sem forks */
  [['C#', 17, 'c%23'], ['Python', 10, 'python'], ['Dart', 7, 'dart'], ['JavaScript', 6, 'javascript'], ['Java', 5, 'java'], ['TypeScript', 3, 'typescript'], ['VB.NET', 2, 'visual+basic+.net']].forEach(([nome, qtd, busca]) => {
    const a = cria('a');
    a.href = `https://github.com/leandro-santoslrs?tab=repositories&language=${busca}`; a.target = '_blank'; a.rel = 'noopener';
    a.style.setProperty('--q', qtd); a.append(cria('span', nome), cria('strong', qtd)); $('#blocos').append(a);
  });

  /* Certificados */
  const certs = [
    ["cert-01", "Microsserviços com .NET"],
    ["cert-02", "Arquitetura back-end com .NET Core"],
    ["cert-03", "SQL Server: boas práticas"],
    ["cert-04", "Modelagem de banco de dados com SQL Server"],
    ["cert-05", "Transferência bancária com .NET"],
    ["cert-06", "Desafios de código em C#"],
    ["cert-07", "TDD e padrões de teste em aplicativos Android"],
    ["cert-08", "Coleções, arrays e listas"],
    ["cert-09", "Coleções"],
    ["cert-10", "Responsividade e experiência do usuário"],
    ["cert-11", "Construindo para a internet com Bootstrap"],
    ["cert-12", "Primeiro repositório no GitHub"],
    ["cert-13", "Cadastro de séries em .NET"],
    ["cert-14", "Desenvolvimento básico em Java"],
    ["cert-15", "Dados com SQLite no Android"],
    ["cert-16", "Orientação a objetos com Kotlin"],
    ["cert-17", "Instalação e configuração do VS Code"],
    ["cert-18", "Debugging, tratamento de erros e exceções"],
    ["cert-19", "MySQL: relacionamentos com Workbench"],
    ["cert-20", "Pensamento computacional"],
    ["cert-21", "Posicionamento com Flexbox em CSS"],
    ["cert-22", "Primeiros passos em desenvolvimento web"],
    ["cert-23", "Primeiro aplicativo Android com Kotlin"],
    ["cert-24", "Android Studio e principais ferramentas"]
  ];

  const lista = $('#certs'), lupa = $('#lupa');
  certs.forEach(([arquivo, titulo]) => {
    const li = cria('li'), b = cria('button'), img = cria('img');
    b.type = 'button'; img.src = `img/${encodeURIComponent(arquivo)}.png`; img.alt = ''; img.loading = 'lazy'; img.width = 842; img.height = 596;
    b.append(img, titulo); li.append(b); lista.append(li);
    b.addEventListener('click', () => { const i = $('img', lupa); i.src = img.src; i.alt = `Certificado: ${titulo}`; lupa.showModal(); });
  });
  $('button', lupa).addEventListener('click', () => lupa.close());
  lupa.addEventListener('click', e => { if (e.target === lupa) lupa.close(); });
  const setas = $$('.setas button');
  const atualizaSetas = () => { setas[0].disabled = lista.scrollLeft < 8; setas[1].disabled = lista.scrollLeft + lista.clientWidth > lista.scrollWidth - 8; };
  setas.forEach(b => b.addEventListener('click', () => lista.scrollBy({ left: b.dataset.d * lista.clientWidth * .8, behavior: pausado ? 'auto' : 'smooth' })));
  lista.addEventListener('scroll', atualizaSetas, { passive: true });

  /* Contato */
  const copiar = $('#copiar');
  let volta;
  copiar.addEventListener('click', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText('leandrolrs955@gmail.com'); } catch { ok = false; getSelection().selectAllChildren($('.linha-email a')); }
    copiar.textContent = ok ? 'E-mail copiado' : 'Use Ctrl+C';
    $('#aviso').textContent = ok ? 'E-mail copiado' : 'E-mail selecionado, use Ctrl+C para copiar';
    clearTimeout(volta); volta = setTimeout(() => { copiar.textContent = 'Copiar e-mail'; }, 2500);
  });
  $('#imprimir').addEventListener('click', () => print());
  let abertos = [];
  addEventListener('beforeprint', () => { abertos = $$('details:not([open])'); abertos.forEach(d => { d.open = true; }); });
  addEventListener('afterprint', () => abertos.forEach(d => { d.open = false; }));

  const ajusta = () => { mede(); pintouParado = ''; acorda(); move($('.marca', doca), links[Math.max(atual, 0)]); move(marcaAba, abas.find(a => chave(a) === ativa)); atualizaSetas(); };
  mostraPausa(); acompanha(); ajusta();
  addEventListener('resize', ajusta);
  document.fonts?.ready.then(ajusta);
})();
