/* Nébula Drive — simulador interativo da página de demonstração.
   JS puro, sem bibliotecas e sem rede: nada é enviado a lugar nenhum.
   Monta em #simulador-app e expõe window.NebulaSim.open(indiceDaAba). */
(function () {
  'use strict';

  var REDUZ = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function t(ms) { return REDUZ ? Math.max(30, Math.round(ms / 4)) : ms; }

  /* ---------- utilidades ---------- */
  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function add(pai) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) pai.appendChild(arguments[i]); return pai; }
  function btn(txt, cls, fn) {
    var b = h('button', 'sim-btn' + (cls ? ' ' + cls : ''), txt);
    b.type = 'button';
    if (fn) b.addEventListener('click', fn);
    return b;
  }
  function limpa(e) { while (e.firstChild) e.removeChild(e.firstChild); }
  function tamanho(bytes) {
    if (bytes < 1024) return bytes + ' B';
    var u = ['KB', 'MB', 'GB', 'TB'], v = bytes / 1024, i = 0;
    while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; }
    return v.toFixed(v < 10 ? 1 : 0).replace('.', ',') + ' ' + u[i];
  }
  function progresso(rotulo) {
    var wrap = h('div', 'sim-progress-wrap');
    var track = h('div', 'sim-progress-track');
    var fill = h('div', 'sim-progress-fill');
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', '100');
    track.setAttribute('aria-valuenow', '0');
    track.appendChild(fill);
    var txt = h('div', 'sim-progress-txt');
    var a = h('span', null, rotulo || ''), b = h('span', null, '0%');
    add(txt, a, b);
    add(wrap, track, txt);
    return {
      el: wrap,
      set: function (pct, msg) {
        pct = Math.max(0, Math.min(100, Math.round(pct)));
        fill.style.width = pct + '%';
        track.setAttribute('aria-valuenow', String(pct));
        b.textContent = pct + '%';
        if (msg != null) a.textContent = msg;
      }
    };
  }

  /* Registro de timers por aba: tudo é parado ao trocar de aba. */
  var timers = {};
  var paradas = {};
  function later(aba, fn, ms) {
    var id = setTimeout(function () {
      var l = timers[aba]; if (l) { var k = l.indexOf(id); if (k >= 0) l.splice(k, 1); }
      fn();
    }, ms);
    (timers[aba] = timers[aba] || []).push(id);
    return id;
  }
  function paraAba(aba) {
    (timers[aba] || []).forEach(clearTimeout);
    timers[aba] = [];
    if (paradas[aba]) try { paradas[aba](); } catch (e) { /* nada */ }
  }

  /* Terminal com digitação letra a letra */
  function terminal() {
    var el = h('div', 'sim-term');
    el.setAttribute('role', 'log');
    el.setAttribute('aria-live', 'polite');
    var caret = h('span', 'sim-caret');
    caret.setAttribute('aria-hidden', 'true');
    el.appendChild(caret);
    function linha(txt, cls) {
      var l = h('span', 'sim-term-line ' + (cls || 'sim-t-dim'), txt);
      el.insertBefore(l, caret);
      el.scrollTop = el.scrollHeight;
      return l;
    }
    return {
      el: el,
      linha: linha,
      limpa: function () { limpa(el); el.appendChild(caret); },
      /* digita "$ comando" e chama fim() */
      digita: function (aba, cmd, fim) {
        var l = linha('$ ', 'sim-t-cmd'), i = 0;
        (function passo() {
          if (i >= cmd.length) { later(aba, fim, t(260)); return; }
          l.textContent += cmd.charAt(i++);
          el.scrollTop = el.scrollHeight;
          later(aba, passo, REDUZ ? 0 : 22 + Math.random() * 30);
        })();
      }
    };
  }

  /* ======================================================
     Aba 0 — Meu Drive
     ====================================================== */
  function abaDrive(p, raiz) {
    var ABA = 0;
    var pastas = [
      { ico: '🎬', nome: 'Filmes', itens: [['🎞️', 'Viagem à serra (2024).mkv', 4.2e9], ['🎞️', 'Aniversário da vó.mp4', 1.6e9], ['🎞️', 'Formatura.mp4', 2.3e9]] },
      { ico: '📺', nome: 'Séries', itens: [['📁', 'Temporada 1', 0], ['📁', 'Temporada 2', 0], ['🎞️', 'Bastidores.mp4', 8.1e8]] },
      { ico: '📚', nome: 'Livros', itens: [['📕', 'Receitas da família.pdf', 1.2e7], ['📗', 'Inglês básico.epub', 3.4e6], ['📘', 'Manual da casa.pdf', 5.1e6]] },
      { ico: '🎵', nome: 'Músicas', itens: [['🎵', 'Playlist da estrada.mp3', 9.6e6], ['🎵', 'Violão ao vivo.flac', 3.1e7], ['🎵', 'Podcast ep. 12.m4a', 4.4e7]] },
      { ico: '🖼️', nome: 'Fotos', itens: [['🖼️', 'Praia 001.jpg', 4.1e6], ['🖼️', 'Praia 002.jpg', 3.8e6], ['🖼️', 'Natal 2025.heic', 2.9e6], ['🖼️', 'Panorâmica.png', 1.8e7]] },
      { ico: '📄', nome: 'Documentos', itens: [['📄', 'Contrato de aluguel 2026.pdf', 8.4e5], ['📊', 'Relatório de vendas.xlsx', 2.2e5], ['📝', 'Currículo.docx', 1.1e5]] }
    ];
    var usado = 1.37e12;
    var atual = null; /* null = raiz */
    var aplicarTodos = null; /* 'sub' | 'dois' | 'pular' */

    var head = h('div', 'sim-head');
    var hl = h('div');
    add(hl, h('h3', 'sim-h2', 'Meu Drive'), h('p', 'sim-sub', 'Guardado no seu canal privado do Telegram. Clique numa pasta ou envie arquivos.'));
    head.appendChild(hl);

    var grid = h('div', 'sim-grid2');
    var esq = h('div', 'sim-col'), dir = h('div', 'sim-col');
    add(grid, esq, dir);

    var bar = h('div', 'sim-drivebar');
    var crumb = h('div', 'sim-crumb');
    var uso = h('div', 'sim-usage');
    uso.setAttribute('aria-live', 'polite');
    add(bar, crumb, uso);
    var lista = h('div', 'sim-list');
    add(esq, bar, lista);

    /* zona de envio */
    var drop = h('div', 'sim-drop');
    var dIco = h('span', 'sim-drop-ico', '☁️'); dIco.setAttribute('aria-hidden', 'true');
    var dTxt = h('span', 'sim-drop-txt', 'Arraste arquivos aqui');
    var dHint = h('span', 'sim-drop-hint', 'Pode soltar arquivos do seu computador: só o nome e o tamanho são lidos, nada sai da sua máquina.');
    var fin = h('input', 'sim-fileinput'); fin.type = 'file'; fin.multiple = true; fin.setAttribute('aria-hidden', 'true'); fin.tabIndex = -1;
    var linhaBtns = h('div', 'sim-btn-row');
    linhaBtns.style.justifyContent = 'center';
    add(linhaBtns,
      btn('▶ Simular envio', 'sim-primary', function () {
        var alvo = atual || pastas[5];
        var existente = alvo.itens[0][1];
        filaEnvio([
          { nome: existente, size: alvo.itens[0][2] || 2.4e6 },
          { nome: 'Fotos do sítio.zip', size: 3.6e8 },
          { nome: 'Nota fiscal 0423.pdf', size: 1.9e5 }
        ]);
      }),
      btn('Escolher arquivos…', 'sim-ghost', function () { fin.click(); })
    );
    add(drop, dIco, dTxt, dHint, linhaBtns, fin);
    var envios = h('div');
    envios.setAttribute('aria-live', 'polite');
    add(dir, h('p', 'sim-eyebrow', 'Enviar'), drop, envios);

    ['dragenter', 'dragover'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('sim-over'); });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('sim-over'); });
    });
    drop.addEventListener('drop', function (e) {
      var fs = e.dataTransfer && e.dataTransfer.files ? e.dataTransfer.files : [];
      lerArquivos(fs);
    });
    fin.addEventListener('change', function () { lerArquivos(fin.files || []); fin.value = ''; });
    function lerArquivos(fs) {
      var l = [];
      for (var i = 0; i < fs.length && i < 8; i++) l.push({ nome: String(fs[i].name || 'arquivo'), size: Number(fs[i].size) || 0 });
      if (l.length) filaEnvio(l);
    }

    function pastaAtual() { return atual || pastas[5]; }

    function render() {
      limpa(crumb); limpa(lista);
      var r = h('span', 'sim-crumb-root', 'Meu Drive');
      crumb.appendChild(r);
      if (atual) {
        add(crumb, h('span', 'sim-crumb-sep', '›'), h('span', null, atual.nome));
        var voltar = btn('← Voltar', 'sim-sm sim-ghost', function () { atual = null; render(); });
        lista.appendChild(voltar);
        voltar.style.alignSelf = 'flex-start';
        atual.itens.forEach(function (it) {
          var row = h('div', 'sim-row sim-row-static');
          var m = h('span', 'sim-row-main');
          add(m, h('span', 'sim-row-name', it[1]), h('span', 'sim-row-meta', it[2] ? tamanho(it[2]) : 'pasta'));
          var ic = h('span', 'sim-ico', it[0]); ic.setAttribute('aria-hidden', 'true');
          add(row, ic, m);
          if (it[3]) add(row, h('span', 'sim-pill', 'novo'));
          lista.appendChild(row);
        });
      } else {
        pastas.forEach(function (pa) {
          var row = h('button', 'sim-row'); row.type = 'button';
          var m = h('span', 'sim-row-main');
          add(m, h('span', 'sim-row-name', pa.nome), h('span', 'sim-row-meta', pa.itens.length + ' itens'));
          var ic = h('span', 'sim-ico', pa.ico); ic.setAttribute('aria-hidden', 'true');
          var ar = h('span', 'sim-row-arrow', '›'); ar.setAttribute('aria-hidden', 'true');
          add(row, ic, m, ar);
          row.setAttribute('aria-label', 'Abrir pasta ' + pa.nome + ', ' + pa.itens.length + ' itens');
          row.addEventListener('click', function () { atual = pa; render(); });
          lista.appendChild(row);
        });
      }
      limpa(uso);
      add(uso, document.createTextNode('Espaço usado: ' + tamanho(usado) + ' · '), h('strong', null, 'Ilimitado'));
    }

    /* fila de envios: resolve conflitos um a um */
    var fila = [], ocupado = false;
    function filaEnvio(lista2) {
      fila = fila.concat(lista2);
      if (!ocupado) proximo();
    }
    function proximo() {
      var f = fila.shift();
      if (!f) { ocupado = false; aplicarTodos = null; return; }
      ocupado = true;
      var pa = pastaAtual();
      var existe = pa.itens.some(function (it) { return it[1] === f.nome; });
      if (!existe) { enviar(f, pa, 'novo'); later(ABA, proximo, t(500)); return; }
      if (aplicarTodos) { decide(f, pa, aplicarTodos); return; }
      conflito(f, pa);
    }
    function decide(f, pa, op) {
      if (op === 'pular') { notaEnvio(f.nome + ' — pulado (já existia)'); }
      else if (op === 'sub') { enviar(f, pa, 'sub'); }
      else { f.nome = renomeia(f.nome, pa); enviar(f, pa, 'novo'); }
      later(ABA, proximo, t(500));
    }
    function renomeia(nome, pa) {
      var ponto = nome.lastIndexOf('.');
      var base = ponto > 0 ? nome.slice(0, ponto) : nome, ext = ponto > 0 ? nome.slice(ponto) : '';
      for (var n = 1; n < 100; n++) {
        var novo = base + ' (' + n + ')' + ext;
        if (!pa.itens.some(function (it) { return it[1] === novo; })) return novo;
      }
      return base + ' (copia)' + ext;
    }
    function conflito(f, pa) {
      var back = h('div', 'sim-modal-back');
      var m = h('div', 'sim-modal');
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.setAttribute('aria-labelledby', 'sim-conf-t');
      var tt = h('h3', null, 'Este arquivo já existe'); tt.id = 'sim-conf-t';
      var pp = h('p');
      add(pp, h('span', 'sim-modal-name', f.nome), document.createTextNode(' já está em "' + pa.nome + '". O que deseja fazer?'));
      var acts = h('div', 'sim-modal-actions');
      var chk = h('label', 'sim-check');
      var cb = h('input'); cb.type = 'checkbox';
      add(chk, cb, h('span', null, 'Aplicar a todos os próximos conflitos'));
      function escolhe(op) {
        if (cb.checked) aplicarTodos = op;
        if (back.parentNode) back.parentNode.removeChild(back);
        decide(f, pa, op);
      }
      var b1 = btn('Substituir', 'sim-primary sim-block', function () { escolhe('sub'); });
      add(acts, b1,
        btn('Manter os dois', 'sim-block', function () { escolhe('dois'); }),
        btn('Pular', 'sim-ghost sim-block', function () { escolhe('pular'); }));
      add(m, tt, pp, acts, chk);
      back.appendChild(m);
      back.addEventListener('keydown', function (e) { if (e.key === 'Escape') escolhe('pular'); });
      raiz.appendChild(back);
      b1.focus();
    }
    function notaEnvio(txt) {
      var c = h('div', 'sim-upload');
      add(c, h('div', 'sim-upload-step', txt));
      envios.insertBefore(c, envios.firstChild);
      podaEnvios();
    }
    function podaEnvios() { while (envios.children.length > 4) envios.removeChild(envios.lastChild); }

    function enviar(f, pa, modo) {
      var c = h('div', 'sim-upload');
      var top = h('div', 'sim-upload-top');
      add(top, h('span', null, '⬆️'), h('span', 'sim-upload-name', f.nome), h('span', 'sim-upload-size', tamanho(f.size)));
      var step = h('div', 'sim-upload-step', 'Preparando…');
      var pr = progresso('');
      add(c, top, step, pr.el);
      envios.insertBefore(c, envios.firstChild);
      podaEnvios();
      var partes = Math.max(1, Math.min(3, Math.ceil(f.size / 1e8)));
      var etapas = [[8, partes > 1 ? 'Dividindo em partes de 100 MB…' : 'Preparando o arquivo…']];
      for (var i = 1; i <= partes; i++) etapas.push([10 + Math.round(78 * i / partes), 'Enviando ao Telegram (parte ' + i + '/' + partes + ')…']);
      etapas.push([96, 'Indexando…'], [100, '✓ Guardado no seu canal privado']);
      var k = 0;
      (function passo() {
        var e = etapas[k++];
        pr.set(e[0]); step.textContent = e[1];
        if (k < etapas.length) { later(ABA, passo, t(520 + Math.random() * 380)); return; }
        step.className = 'sim-upload-step sim-ok';
        usado += f.size;
        var ic = /\.(mp4|mkv|mov|avi)$/i.test(f.nome) ? '🎞️' : /\.(jpe?g|png|heic|gif|webp)$/i.test(f.nome) ? '🖼️' : /\.(mp3|flac|m4a|wav)$/i.test(f.nome) ? '🎵' : /\.zip$/i.test(f.nome) ? '🗜️' : '📄';
        if (modo === 'sub') {
          pa.itens.forEach(function (it) { if (it[1] === f.nome) { it[2] = f.size; it[3] = true; } });
          step.textContent = '✓ Substituído no seu canal privado';
        } else {
          pa.itens.unshift([ic, f.nome, f.size, true]);
        }
        render();
      })();
    }

    paradas[ABA] = function () {
      fila = []; ocupado = false; aplicarTodos = null;
      var mb = raiz.querySelector('.sim-modal-back'); if (mb) mb.parentNode.removeChild(mb);
    };

    add(p, head, grid);
    render();
  }

  /* ======================================================
     Aba 1 — Disco no PC
     ====================================================== */
  function abaDisco(p) {
    var ABA = 1;
    var os = 'win', montado = false;
    var pastas = {
      'Filmes': ['Viagem à serra (2024).mkv', 'Formatura.mp4'],
      'Séries': ['Temporada 1', 'Temporada 2'],
      'Livros': ['Receitas da família.pdf', 'Inglês básico.epub'],
      'Fotos': ['Praia 001.jpg', 'Natal 2025.heic'],
      'Documentos': ['Contrato de aluguel 2026.pdf', 'Currículo.docx']
    };

    var head = h('div', 'sim-head');
    var hl = h('div');
    add(hl, h('h3', 'sim-h2', 'Disco no PC'), h('p', 'sim-sub', 'O Nébula Drive vira uma unidade no Windows Explorer ou uma pasta no Linux (WebDAV + rclone).'));
    var sw = h('div', 'sim-osswitch'); sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Sistema');
    var bWin = h('button', 'sim-chip sim-on', '🪟 Windows'), bLin = h('button', 'sim-chip', '🐧 Linux');
    bWin.type = bLin.type = 'button';
    bWin.setAttribute('aria-pressed', 'true'); bLin.setAttribute('aria-pressed', 'false');
    add(sw, bWin, bLin);
    add(head, hl, sw);

    var grid = h('div', 'sim-grid-terminal');
    var esq = h('div', 'sim-col'), dir = h('div', 'sim-col');
    var term = terminal();
    var bMontar = btn('▶ Montar unidade', 'sim-primary', montar);
    var bDesm = btn('Desmontar', 'sim-ghost', desmontar); bDesm.disabled = true;
    var acoes = h('div', 'sim-btn-row'); add(acoes, bMontar, bDesm);
    add(esq, h('p', 'sim-eyebrow', 'Terminal'), term.el, acoes,
      h('p', 'sim-note', 'Também dá para usar sem comando: no Windows, "Mapear unidade de rede" com o endereço WebDAV do seu servidor.'));

    var exp = h('div', 'sim-explorer');
    var eBar = h('div', 'sim-exp-bar');
    var eDisk = h('span', 'sim-exp-disk', '💽'); eDisk.setAttribute('aria-hidden', 'true');
    var eNome = h('span', null, 'Explorador');
    var ePath = h('span', 'sim-exp-path', '');
    add(eBar, eDisk, eNome, ePath);
    var eBody = h('div', 'sim-exp-body');
    add(exp, eBar, eBody);
    add(dir, h('p', 'sim-eyebrow', 'Seu computador'), exp);
    add(grid, esq, dir);

    function nomeUnidade() { return os === 'win' ? 'Nébula Drive (T:)' : '~/NebulaDrive'; }
    function cmd() { return os === 'win' ? 'rclone mount nebula: T: --vfs-cache-mode full' : 'rclone mount nebula: ~/NebulaDrive --vfs-cache-mode full'; }

    function inicio() {
      term.limpa();
      term.linha(os === 'win' ? 'PowerShell — clique em "Montar unidade"' : 'bash — clique em "Montar unidade"', 'sim-t-dim');
      eNome.textContent = 'Explorador'; ePath.textContent = '';
      limpa(eBody);
      eBody.appendChild(h('div', 'sim-exp-hint', os === 'win' ? 'Nenhuma unidade T: ainda. Monte para ver suas pastas aqui.' : 'A pasta ~/NebulaDrive está vazia. Monte para ver suas pastas aqui.'));
    }
    function trocaOs(novo) {
      if (os === novo) return;
      paraAba(ABA);
      os = novo; montado = false;
      bWin.classList.toggle('sim-on', os === 'win'); bLin.classList.toggle('sim-on', os !== 'win');
      bWin.setAttribute('aria-pressed', String(os === 'win')); bLin.setAttribute('aria-pressed', String(os !== 'win'));
      bMontar.disabled = false; bDesm.disabled = true;
      inicio();
    }
    bWin.addEventListener('click', function () { trocaOs('win'); });
    bLin.addEventListener('click', function () { trocaOs('lin'); });

    function montar() {
      if (montado) return;
      bMontar.disabled = true;
      term.limpa();
      term.digita(ABA, cmd(), function () {
        term.linha('Conectando ao Nébula Drive (WebDAV seguro)…', 'sim-t-dim');
        later(ABA, function () {
          term.linha('Lendo 6 pastas e 18 arquivos do índice…', 'sim-t-teal');
          later(ABA, function () {
            term.linha(os === 'win' ? '✓ Unidade T: pronta. Abra o Explorer.' : '✓ Montado em ~/NebulaDrive. Abra o gerenciador de arquivos.', 'sim-t-ok');
            montado = true; bDesm.disabled = false;
            raizExp();
          }, t(700));
        }, t(650));
      });
    }
    function desmontar() {
      paraAba(ABA);
      if (montado) { term.linha(os === 'win' ? '^C  Unidade T: desmontada.' : '$ fusermount -u ~/NebulaDrive', 'sim-t-dim'); }
      montado = false; bMontar.disabled = false; bDesm.disabled = true;
      later(ABA, inicio, t(700));
    }
    function item(ico, nome, extra, fn) {
      var b = h(fn ? 'button' : 'div', 'sim-exp-item');
      if (fn) { b.type = 'button'; b.addEventListener('click', fn); }
      var i = h('span', null, ico); i.setAttribute('aria-hidden', 'true');
      add(b, i, h('span', null, nome), extra ? h('span', 'sim-exp-file', extra) : null);
      return b;
    }
    function raizExp() {
      eNome.textContent = nomeUnidade();
      ePath.textContent = os === 'win' ? 'T:\\' : '/home/voce/NebulaDrive';
      limpa(eBody);
      Object.keys(pastas).forEach(function (n) {
        eBody.appendChild(item('📁', n, pastas[n].length + ' itens', function () { abrePasta(n); }));
      });
    }
    function abrePasta(n) {
      ePath.textContent = os === 'win' ? 'T:\\' + n : '/home/voce/NebulaDrive/' + n;
      limpa(eBody);
      eBody.appendChild(item('⬅️', 'Voltar', null, raizExp));
      pastas[n].forEach(function (f) {
        var pasta = f.indexOf('.') < 0;
        eBody.appendChild(item(pasta ? '📁' : '📄', f, pasta ? 'pasta' : 'abre no seu programa', null));
      });
    }

    paradas[ABA] = function () { if (!montado) { bMontar.disabled = false; inicio(); } };
    add(p, head, grid);
    inicio();
  }

  /* ======================================================
     Aba 2 — Compartilhar
     ====================================================== */
  function abaCompartilhar(p) {
    var NIVEIS = [
      ['Só assistir ou ler', 'Abre vídeos, livros e documentos no navegador. Não baixa nem altera nada.'],
      ['Ver e baixar', 'Pode ver tudo e baixar cópias para o próprio aparelho.'],
      ['Enviar arquivos', 'Além de ver e baixar, pode colocar arquivos novos na pasta.'],
      ['Editar e organizar', 'Pode renomear, mover, editar no Office e apagar dentro da pasta.']
    ];
    var PRAZOS = ['Sem prazo', '7 dias', '30 dias'];
    var pessoas = [{ nome: 'ana.souza@email.com', nivel: 1, prazo: 0 }];

    var head = h('div', 'sim-head');
    var hl = h('div');
    add(hl, h('h3', 'sim-h2', 'Compartilhar "Filmes da família"'), h('p', 'sim-sub', 'Dê acesso a pessoas ou grupos com o nível certo, ou gere um link público.'));
    head.appendChild(hl);

    var grid = h('div', 'sim-grid2');
    var esq = h('div', 'sim-card'), dir = h('div', 'sim-card');
    add(grid, esq, dir);

    /* --- pessoas --- */
    var f1 = h('div', 'sim-field');
    var lb1 = h('label', 'sim-label', 'E-mail ou grupo'); lb1.htmlFor = 'sim-sh-quem';
    var quem = h('input', 'sim-input'); quem.id = 'sim-sh-quem'; quem.placeholder = 'ex.: maria@email.com ou Família'; quem.autocomplete = 'off';
    add(f1, lb1, quem);
    var sug = h('div', 'sim-suggest');
    ['👨‍👩‍👧 Família', '💼 Clientes', '🎓 Alunos'].forEach(function (s) {
      var c = h('button', 'sim-chip', s); c.type = 'button';
      c.addEventListener('click', function () { quem.value = s.replace(/^\S+\s/, ''); quem.focus(); });
      sug.appendChild(c);
    });
    var f2 = h('div', 'sim-field');
    var lb2 = h('label', 'sim-label', 'Nível de acesso'); lb2.htmlFor = 'sim-sh-nivel';
    var sel = h('select', 'sim-select'); sel.id = 'sim-sh-nivel';
    NIVEIS.forEach(function (n, i) { var o = h('option', null, n[0]); o.value = String(i); sel.appendChild(o); });
    var desc = h('span', 'sim-level', NIVEIS[0][1]);
    sel.addEventListener('change', function () { desc.textContent = NIVEIS[+sel.value][1]; });
    add(f2, lb2, sel, desc);
    var f3 = h('div', 'sim-field');
    var lb3 = h('label', 'sim-label', 'Prazo do acesso'); lb3.htmlFor = 'sim-sh-prazo';
    var selP = h('select', 'sim-select'); selP.id = 'sim-sh-prazo';
    PRAZOS.forEach(function (n, i) { var o = h('option', null, n); o.value = String(i); selP.appendChild(o); });
    add(f3, lb3, selP);
    var aviso = h('div', 'sim-toast'); aviso.setAttribute('aria-live', 'polite');
    var bAdd = btn('Adicionar', 'sim-primary sim-block', function () {
      var v = quem.value.trim();
      if (!v) { aviso.textContent = 'Digite um e-mail ou escolha um grupo.'; quem.focus(); return; }
      if (v.length > 60) v = v.slice(0, 60);
      if (pessoas.some(function (x) { return x.nome.toLowerCase() === v.toLowerCase(); })) { aviso.textContent = v + ' já tem acesso.'; return; }
      pessoas.push({ nome: v, nivel: +sel.value, prazo: +selP.value });
      quem.value = '';
      aviso.textContent = '✓ ' + v + ' adicionado(a). Um convite seria enviado.';
      renderPessoas();
    });
    quem.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); bAdd.click(); } });
    var lista = h('div', 'sim-access');
    add(esq, f1, sug, f2, f3, bAdd, aviso, h('hr', 'sim-divider'), h('p', 'sim-eyebrow', 'Pessoas com acesso'), lista);

    function renderPessoas() {
      limpa(lista);
      var dono = h('div', 'sim-access-row');
      var av0 = h('span', 'sim-avatar', 'V'); av0.setAttribute('aria-hidden', 'true');
      var i0 = h('span', 'sim-access-info');
      add(i0, h('span', 'sim-access-name', 'Você'), h('span', 'sim-access-detail', 'Dono da pasta'));
      add(dono, av0, i0);
      lista.appendChild(dono);
      pessoas.forEach(function (x, idx) {
        var r = h('div', 'sim-access-row');
        var av = h('span', 'sim-avatar', x.nome.charAt(0).toUpperCase()); av.setAttribute('aria-hidden', 'true');
        var inf = h('span', 'sim-access-info');
        add(inf, h('span', 'sim-access-name', x.nome), h('span', 'sim-access-detail', NIVEIS[x.nivel][0] + ' · ' + PRAZOS[x.prazo].toLowerCase()));
        var rm = btn('✕', 'sim-sm sim-ghost', function () { pessoas.splice(idx, 1); aviso.textContent = 'Acesso de ' + x.nome + ' removido.'; renderPessoas(); });
        rm.setAttribute('aria-label', 'Remover ' + x.nome);
        add(r, av, inf, rm);
        lista.appendChild(r);
      });
    }

    /* --- link público --- */
    var swl = h('label', 'sim-check');
    var on = h('input'); on.type = 'checkbox';
    add(swl, on, h('span', null, 'Ativar link público (quem tiver o link abre, sem conta)'));
    var opts = h('div'); opts.hidden = true;
    var fs = h('div', 'sim-field');
    var lbs = h('label', 'sim-label', 'Senha (opcional)'); lbs.htmlFor = 'sim-sh-senha';
    var senha = h('input', 'sim-input'); senha.id = 'sim-sh-senha'; senha.type = 'password'; senha.placeholder = 'deixe vazio para sem senha'; senha.autocomplete = 'new-password';
    add(fs, lbs, senha);
    var fv = h('div', 'sim-field');
    var lbv = h('label', 'sim-label', 'Validade'); lbv.htmlFor = 'sim-sh-val';
    var val = h('select', 'sim-select'); val.id = 'sim-sh-val';
    ['Sem validade', '24 horas', '7 dias'].forEach(function (n) { val.appendChild(h('option', null, n)); });
    add(fv, lbv, val);
    var saida = h('div');
    var toast2 = h('div', 'sim-toast'); toast2.setAttribute('aria-live', 'polite');
    var bGerar = btn('🔗 Gerar link', 'sim-primary sim-block', gerar);
    add(opts, h('hr', 'sim-divider'), fs, fv, bGerar, saida, toast2);
    on.addEventListener('change', function () { opts.hidden = !on.checked; if (!on.checked) { limpa(saida); toast2.textContent = 'Link público desativado: o endereço antigo deixa de abrir.'; } else toast2.textContent = ''; });
    add(dir, h('p', 'sim-eyebrow', 'Link público'), swl, opts,
      h('p', 'sim-note', 'Os arquivos continuam no seu Telegram. Quem recebe o link só vê esta pasta, nada além dela.'));

    function aleatorio(n) {
      var abc = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '', a;
      if (window.crypto && crypto.getRandomValues) { a = new Uint32Array(n); crypto.getRandomValues(a); }
      for (var i = 0; i < n; i++) s += abc.charAt((a ? a[i] : Math.floor(Math.random() * 1e9)) % abc.length);
      return s;
    }
    function gerar() {
      limpa(saida);
      var url = 'https://seu-dominio.com.br/s/' + aleatorio(8);
      var box = h('div', 'sim-link');
      var code = h('code', null, url);
      var bCopia = btn('Copiar', 'sim-sm', function () { copiar(url); });
      add(box, code, bCopia);
      var info = [];
      info.push(senha.value ? '🔒 com senha' : '🔓 sem senha');
      info.push(val.value === 'Sem validade' ? 'não expira' : 'expira em ' + val.value);
      add(saida, box, h('p', 'sim-note', info.join(' · ')));
      toast2.textContent = '';
    }
    function copiar(txt) {
      function ok() { toast2.textContent = 'Copiado! (é só um exemplo, o link não abre)'; }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(txt).then(ok, fallback);
      } else fallback();
      function fallback() {
        var ta = h('textarea'); ta.value = txt; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); ok(); } catch (e) { toast2.textContent = 'Selecione e copie o link manualmente.'; }
        document.body.removeChild(ta);
      }
    }

    add(p, head, grid);
    renderPessoas();
  }

  /* ======================================================
     Aba 3 — Leitor com voz
     ====================================================== */
  function abaLeitor(p) {
    var ABA = 3;
    var PAGINAS = [
      [
        'O farol da Ilha Comprida apagou numa terça-feira, e ninguém na vila soube explicar por quê. Dona Celeste, que cuidava dele havia trinta anos, subiu os cento e doze degraus com uma lanterna na mão. Lá em cima, encontrou a lâmpada inteira e o vidro limpo.',
        'O que faltava era outra coisa. Na mesa de madeira, onde ela anotava a passagem dos barcos, havia um caderno que não era dela. A capa era azul, e a primeira página dizia apenas: para quem guarda a luz.',
        'Celeste sentou-se, ajeitou os óculos e começou a ler em voz baixa, como fazia com as cartas do filho que morava longe.'
      ],
      [
        'O caderno contava a história de cada noite em que o farol tinha salvado alguém. Havia o pescador que voltou com a rede rasgada, a menina que remou sozinha até a praia, o navio de carga que desviou das pedras.',
        'Na última página, com a mesma letra caprichada, alguém tinha escrito: obrigado por nunca ter faltado. Hoje, descanse; nós vigiamos por você.',
        'Celeste olhou pela janela. No mar escuro, uma a uma, as luzes dos barcos se acenderam, formando um círculo em volta da ilha.'
      ]
    ];
    var VOZES = ['Thalita', 'Francisca', 'Antonio'];
    var VEL = [0.75, 1, 1.25, 1.5, 2];
    var vel = 1, voz = 0, tema = 'claro', pag = 0, frase = -1, tocando = false;
    var temFala = 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';

    var head = h('div', 'sim-head');
    var hl = h('div');
    add(hl, h('h3', 'sim-h2', 'Leitor com voz'), h('p', 'sim-sub', 'Livros e apostilas lidos em voz alta, com a frase destacada e a página virando sozinha.'));
    head.appendChild(hl);

    var tb = h('div', 'sim-reader-toolbar');
    var bPlay = btn('▶ Ouvir', 'sim-primary', function () { tocando ? pausa() : toca(); });
    var speeds = h('div', 'sim-speeds'); speeds.setAttribute('role', 'group'); speeds.setAttribute('aria-label', 'Velocidade');
    VEL.forEach(function (v) {
      var b = h('button', 'sim-speed' + (v === 1 ? ' sim-on' : ''), String(v).replace('.', ',') + '×'); b.type = 'button';
      b.setAttribute('aria-pressed', String(v === 1));
      b.addEventListener('click', function () {
        vel = v;
        Array.prototype.forEach.call(speeds.children, function (c) { var s = c === b; c.classList.toggle('sim-on', s); c.setAttribute('aria-pressed', String(s)); });
        status();
      });
      speeds.appendChild(b);
    });
    var lbVoz = h('label', 'sim-label', 'Voz'); lbVoz.htmlFor = 'sim-rd-voz';
    var selVoz = h('select', 'sim-select'); selVoz.id = 'sim-rd-voz'; selVoz.style.width = 'auto';
    VOZES.forEach(function (n, i) { var o = h('option', null, n); o.value = String(i); selVoz.appendChild(o); });
    selVoz.addEventListener('change', function () { voz = +selVoz.value; status(); });
    var themes = h('div', 'sim-themes'); themes.setAttribute('role', 'group'); themes.setAttribute('aria-label', 'Tema da página');
    [['claro', 'Claro'], ['sepia', 'Sépia'], ['escuro', 'Escuro']].forEach(function (x) {
      var b = h('button', 'sim-theme' + (x[0] === tema ? ' sim-on' : ''), x[1]); b.type = 'button';
      b.setAttribute('aria-pressed', String(x[0] === tema));
      b.addEventListener('click', function () {
        tema = x[0];
        book.className = 'sim-book sim-tema-' + tema;
        Array.prototype.forEach.call(themes.children, function (c) { var s = c === b; c.classList.toggle('sim-on', s); c.setAttribute('aria-pressed', String(s)); });
      });
      themes.appendChild(b);
    });
    var grpVoz = h('span'); grpVoz.style.cssText = 'display:inline-flex;align-items:center;gap:6px;white-space:nowrap';
    add(grpVoz, lbVoz, selVoz);
    add(tb, bPlay, speeds, grpVoz, themes);

    var lay = h('div', 'sim-reader-layout');
    var book = h('div', 'sim-book sim-tema-claro');
    book.setAttribute('aria-live', 'off');
    var side = h('div', 'sim-reader-side');
    add(lay, book, side);

    var st = h('div', 'sim-reader-status'); st.setAttribute('aria-live', 'polite');
    var pr = progresso('Progresso do trecho');
    var chk = h('label', 'sim-check');
    var cb = h('input'); cb.type = 'checkbox'; cb.disabled = !temFala;
    add(chk, cb, h('span', null, temFala ? 'Ouvir de verdade (voz do navegador)' : 'Seu navegador não tem voz embutida; o destaque funciona mesmo assim.'));
    cb.addEventListener('change', function () { if (tocando) { cancelaFala(); proximaFrase(true); } });
    var card = h('div', 'sim-card');
    add(card, st, pr.el);
    add(side, card, chk, h('p', 'sim-note', 'No Nébula Drive as vozes são neurais (Thalita, Francisca, Antonio). Aqui, a opção acima usa a voz que já vem no seu navegador.'));

    var spans = [];
    var total = PAGINAS[0].length + PAGINAS[1].length;
    var frasesTot = 0;
    var frasesPorPag = PAGINAS.map(function (pg) { var n = 0; pg.forEach(function (par) { n += quebra(par).length; }); frasesTot += n; return n; });
    void total;

    function quebra(par) { return par.match(/[^.!?;:]+[.!?;:]+["”]?\s*/g) || [par]; }

    function desenha(anima) {
      limpa(book); spans = [];
      var top = h('div', 'sim-book-top');
      add(top, h('span', null, 'Capítulo 1'), h('span', null, 'Página ' + (pag + 1) + ' de 2'));
      book.appendChild(top);
      if (pag === 0) book.appendChild(h('h3', null, 'A guardiã da luz'));
      PAGINAS[pag].forEach(function (par) {
        var pe = h('p');
        quebra(par).forEach(function (fr) {
          var s = h('span', 'sim-frase', fr);
          spans.push(s); pe.appendChild(s);
        });
        book.appendChild(pe);
      });
      if (anima) { book.classList.remove('sim-flip'); void book.offsetWidth; book.classList.add('sim-flip'); }
    }
    function lidas() { return (pag === 1 ? frasesPorPag[0] : 0) + Math.max(0, frase + (tocando ? 0 : 0)); }
    function status() {
      limpa(st);
      add(st, h('strong', null, tocando ? '● Lendo' : (frase === -2 ? '✓ Fim' : '❚❚ Pausado')),
        document.createTextNode(' · voz ' + VOZES[voz] + ' · ' + String(vel).replace('.', ',') + '×'),
        h('br'), document.createTextNode('Página ' + (pag + 1) + ' de 2'));
      var pct = frase === -2 ? 100 : (lidas() / frasesTot) * 100;
      pr.set(pct);
    }
    function marca() {
      spans.forEach(function (s, i) { s.classList.toggle('sim-lendo', i === frase); });
      var s = spans[frase];
      if (s) {
        var alvo = s.offsetTop - book.clientHeight / 2;
        if (book.scrollHeight > book.clientHeight) book.scrollTop = Math.max(0, alvo);
      }
    }
    function cancelaFala() { if (temFala) try { speechSynthesis.cancel(); } catch (e) { /* nada */ } }
    function toca() {
      if (frase === -2) { pag = 0; frase = -1; desenha(true); }
      tocando = true; bPlay.textContent = '⏸ Pausar';
      if (frase < 0) frase = 0; else frase = Math.max(0, frase);
      falaAtual();
    }
    function pausa() {
      tocando = false; bPlay.textContent = '▶ Continuar';
      paraTimers(); cancelaFala(); status();
    }
    function paraTimers() { (timers[ABA] || []).forEach(clearTimeout); timers[ABA] = []; }
    function falaAtual() {
      marca(); status();
      var s = spans[frase]; if (!s) return;
      var txt = s.textContent.trim();
      if (cb.checked && temFala) {
        var u = new SpeechSynthesisUtterance(txt);
        u.lang = 'pt-BR'; u.rate = vel;
        u.pitch = voz === 2 ? 0.85 : (voz === 1 ? 1.1 : 1);
        var vs = speechSynthesis.getVoices().filter(function (v) { return /^pt/i.test(v.lang); });
        if (vs.length) u.voice = vs[voz % vs.length];
        var fim = false;
        u.onend = function () { if (!fim && tocando) { fim = true; proximaFrase(); } };
        u.onerror = function () { if (!fim && tocando) { fim = true; later(ABA, proximaFrase, t(400)); } };
        speechSynthesis.speak(u);
      } else {
        later(ABA, proximaFrase, t(Math.max(900, txt.length * 55 / vel)));
      }
    }
    function proximaFrase(repete) {
      if (!tocando) return;
      if (!repete) frase++;
      if (frase < spans.length) { falaAtual(); return; }
      if (pag === 0) {
        pag = 1; frase = 0; desenha(true);
        later(ABA, falaAtual, t(550));
        return;
      }
      tocando = false; frase = -2; bPlay.textContent = '▶ Recomeçar';
      spans.forEach(function (sp) { sp.classList.remove('sim-lendo'); });
      var fimP = h('p', 'sim-note', 'Fim do trecho — ▶ para recomeçar.');
      book.appendChild(fimP);
      status();
    }

    paradas[ABA] = function () {
      cancelaFala();
      if (tocando) { tocando = false; bPlay.textContent = '▶ Continuar'; status(); }
    };

    add(p, head, tb, lay);
    desenha(false);
    status();
  }

  /* ======================================================
     Aba 4 — Assistente de IA
     ====================================================== */
  function abaIA(p) {
    var ABA = 4;
    var ocupado = false;
    var head = h('div', 'sim-head');
    var hl = h('div');
    add(hl, h('h3', 'sim-h2', 'Assistente de IA'), h('p', 'sim-sub', 'Pergunte do seu jeito: ele acha arquivos, resume e sugere como organizar. Nada muda sem você confirmar.'));
    head.appendChild(hl);

    var card = h('div', 'sim-card');
    var chat = h('div', 'sim-chat');
    chat.setAttribute('role', 'log'); chat.setAttribute('aria-live', 'polite'); chat.setAttribute('aria-label', 'Conversa com o assistente');
    var sugs = h('div', 'sim-suggestions');
    var SUG = ['Onde está o contrato de aluguel?', 'Resuma o relatório de vendas', 'Organize meus downloads'];
    SUG.forEach(function (s) {
      var c = h('button', 'sim-chip', s); c.type = 'button';
      c.addEventListener('click', function () { pergunta(s); });
      sugs.appendChild(c);
    });
    var form = h('form', 'sim-chatform');
    var lbIn = h('label', 'sim-sr', 'Sua pergunta'); lbIn.htmlFor = 'sim-ia-in';
    var inp = h('input', 'sim-input'); inp.id = 'sim-ia-in'; inp.placeholder = 'Ex.: onde está o contrato?'; inp.autocomplete = 'off'; inp.maxLength = 200;
    var bEnv = h('button', 'sim-btn sim-primary', 'Enviar'); bEnv.type = 'submit';
    add(form, lbIn, inp, bEnv);
    form.addEventListener('submit', function (e) { e.preventDefault(); var v = inp.value.trim(); if (v) { inp.value = ''; pergunta(v); } });
    add(card, chat, h('hr', 'sim-divider'), sugs, form);

    function rola() { chat.scrollTop = chat.scrollHeight; }
    function msgUser(txt) { chat.appendChild(h('div', 'sim-msg sim-user', txt)); rola(); }
    function digitaBot(txt, fim) {
      var tip = h('div', 'sim-msg sim-bot', 'digitando…');
      tip.style.opacity = '.7';
      chat.appendChild(tip); rola();
      later(ABA, function () {
        tip.style.opacity = ''; tip.textContent = '';
        var i = 0;
        (function passo() {
          if (i >= txt.length) { if (fim) fim(); rola(); return; }
          var n = REDUZ ? txt.length : 3;
          tip.textContent += txt.substr(i, n); i += n;
          rola();
          later(ABA, passo, 14);
        })();
      }, t(650));
    }
    function trava(v) {
      ocupado = v; bEnv.disabled = v;
      Array.prototype.forEach.call(sugs.children, function (c) { c.disabled = v; });
    }

    function pergunta(txt) {
      if (ocupado) return;
      trava(true);
      msgUser(txt);
      var q = txt.toLowerCase().normalize ? txt.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') : txt.toLowerCase();
      if (/contrato|aluguel/.test(q)) return respContrato();
      if (/relatorio|venda|resum/.test(q)) return respRelatorio();
      if (/organiz|download|bagunc|arruma/.test(q)) return respOrganizar();
      digitaBot('Esta é uma demonstração, então eu só conheço alguns exemplos. No Nébula Drive de verdade eu procuro em todos os seus arquivos. Experimente uma das sugestões abaixo 😉', function () { trava(false); });
    }
    function respContrato() {
      digitaBot('Achei! Está na pasta Documentos › Casa:', function () {
        var cards = h('div', 'sim-filecards');
        var fc = h('div', 'sim-filecard');
        var ic = h('span', 'sim-ico', '📄'); ic.setAttribute('aria-hidden', 'true');
        var inf = h('span', 'sim-row-main');
        add(inf, h('span', 'sim-filecard-name', 'Contrato de aluguel 2026.pdf'), h('span', 'sim-filecard-meta', 'Documentos › Casa · 12/03/2026 · 820 KB'));
        var ab = btn('Abrir', 'sim-sm', function () {
          ab.disabled = true;
          chat.appendChild(h('div', 'sim-msg sim-bot', 'Na demonstração não abrimos arquivos. No app, o PDF abre direto no navegador, sem baixar.'));
          rola();
        });
        add(fc, ic, inf, ab);
        cards.appendChild(fc);
        chat.appendChild(cards); rola();
        trava(false);
      });
    }
    function respRelatorio() {
      digitaBot('Resumo de "Relatório de vendas.xlsx":\n• Vendas do trimestre subiram 18% em relação ao anterior.\n• O produto mais vendido foi o plano anual (42% do total).\n• Março teve o melhor resultado; janeiro, o mais fraco.', function () { trava(false); });
    }
    function respOrganizar() {
      digitaBot('Olhei sua pasta Downloads (47 arquivos soltos). Sugiro criar 3 pastas. Nada muda sem você confirmar.', function () {
        var plan = h('div', 'sim-plan');
        var ul = h('ul');
        [['🧾 Notas fiscais', 18], ['🏖️ Fotos de viagem', 21], ['💿 Instaladores', 8]].forEach(function (x) {
          ul.appendChild(h('li', null, x[0] + ' — ' + x[1] + ' arquivos'));
        });
        var acts = h('div', 'sim-plan-actions');
        var bOk = btn('Confirmar', 'sim-primary sim-sm', function () { fecha('✓ 3 pastas criadas e 47 arquivos movidos (demonstração).'); });
        var bNo = btn('Cancelar', 'sim-ghost sim-sm', function () { fecha('Tudo bem, nada foi alterado.'); });
        function fecha(msg) { bOk.disabled = bNo.disabled = true; chat.appendChild(h('div', 'sim-msg sim-bot', msg)); rola(); trava(false); }
        add(acts, bOk, bNo);
        add(plan, h('h4', null, 'Plano para Downloads'), ul, acts);
        chat.appendChild(plan); rola();
        trava(false);
      });
    }

    paradas[ABA] = function () {
      /* respostas pela metade ficam como estão; libera o campo */
      Array.prototype.forEach.call(chat.querySelectorAll('.sim-msg.sim-bot'), function (m) { if (m.textContent === 'digitando…') m.textContent = '(resposta interrompida — pergunte de novo)'; });
      trava(false);
    };

    add(p, head, card);
    chat.appendChild(h('div', 'sim-msg sim-bot', 'Olá! Sou o assistente do seu Nébula Drive. Posso achar arquivos, resumir documentos e organizar pastas. Como posso ajudar?'));
  }

  /* ======================================================
     Aba 5 — Instalação
     ====================================================== */
  function abaInstalacao(p) {
    var ABA = 5;
    var ETAPAS = [
      ['Pedido e domínio', 'Você escolhe o domínio e nos passa o acesso ao servidor.',
        [['# conferindo o servidor e o domínio', 'sim-t-dim'], ['dig +short drive.seu-dominio.com.br', 'sim-t-cmd'], ['✓ domínio aponta para o servidor', 'sim-t-ok']]],
      ['Servidor e Docker', 'Atualizamos o sistema e instalamos o Docker.',
        [['apt update && apt install -y docker.io docker-compose-plugin', 'sim-t-cmd'], ['Configurando docker.io…', 'sim-t-dim'], ['docker compose up -d', 'sim-t-cmd'], ['✓ 3 contêineres rodando (app, banco, office)', 'sim-t-ok']]],
      ['Telegram: bots e canais privados', 'Criamos os robôs e os canais onde seus arquivos ficam.',
        [['# canais privados criados só para você', 'sim-t-dim'], ['nebula telegram check', 'sim-t-cmd'], ['✓ 4 robôs conectados', 'sim-t-ok'], ['✓ canais privados prontos (espaço ilimitado)', 'sim-t-teal']]],
      ['Licença vitalícia no seu domínio', 'Ativação offline, presa ao seu domínio, sem mensalidade.',
        [['nebula license verify', 'sim-t-cmd'], ['✓ licença válida para seu-dominio.com.br', 'sim-t-ok'], ['vitalícia · funciona offline', 'sim-t-dim']]],
      ['Testes e entrega', 'Testamos tudo com você e começam os 30 dias de suporte.',
        [['nebula selftest', 'sim-t-cmd'], ['✓ WebDAV, Office e leitor testados', 'sim-t-ok'], ['✓ HTTPS ativo em https://drive.seu-dominio.com.br', 'sim-t-ok'], ['Entregue! 30 dias de suporte começam hoje 🎉', 'sim-t-teal']]]
    ];
    var estado = ETAPAS.map(function () { return 'pend'; });
    var rodando = false;

    var head = h('div', 'sim-head');
    var hl = h('div');
    add(hl, h('h3', 'sim-h2', 'Instalação'), h('p', 'sim-sub', 'Você não precisa saber nada técnico: a equipe instala no seu servidor. Veja o que acontece em cada etapa.'));
    head.appendChild(hl);

    var grid = h('div', 'sim-grid-terminal');
    var steps = h('div', 'sim-steps');
    var dir = h('div', 'sim-col');
    add(grid, steps, dir);

    var tt = h('div', 'sim-term-title');
    var bRun = btn('▶ Simular instalação', 'sim-primary', rodaTudo);
    var rot = h('span', 'sim-eyebrow', 'Terminal da equipe'); rot.style.margin = '0';
    add(tt, rot, bRun);
    var term = terminal();
    var pr = progresso('Progresso');
    add(dir, tt, term.el, pr.el);
    var foot = h('p', 'sim-install-footer', 'Simulação ilustrativa. A instalação real é feita pela equipe SamucaTutoriais.');

    var botoes = [];
    ETAPAS.forEach(function (e, i) {
      var b = h('button', 'sim-step'); b.type = 'button';
      var n = h('span', 'sim-step-num', String(i + 1)); n.setAttribute('aria-hidden', 'true');
      var tx = h('span');
      add(tx, h('span', 'sim-step-title', e[0]), h('span', 'sim-step-desc', e[1]));
      add(b, n, tx);
      b.addEventListener('click', function () { if (!rodando) mostra(i, false); });
      steps.appendChild(b); botoes.push(b);
    });

    function pinta() {
      botoes.forEach(function (b, i) {
        b.classList.toggle('sim-step-on', estado[i] === 'run');
        b.classList.toggle('sim-step-done', estado[i] === 'ok');
        b.querySelector('.sim-step-num').textContent = estado[i] === 'ok' ? '✓' : String(i + 1);
        b.setAttribute('aria-label', 'Etapa ' + (i + 1) + ': ' + ETAPAS[i][0] + (estado[i] === 'ok' ? ' (concluída)' : estado[i] === 'run' ? ' (em andamento)' : ''));
      });
      var feitas = estado.filter(function (s) { return s === 'ok'; }).length;
      pr.set(feitas / ETAPAS.length * 100, 'Progresso: ' + feitas + ' de ' + ETAPAS.length + ' etapas');
    }
    function mostra(i, seq, fim) {
      estado[i] = 'run'; pinta();
      if (!seq) term.limpa();
      term.linha('── Etapa ' + (i + 1) + ': ' + ETAPAS[i][0] + ' ──', 'sim-t-teal');
      var linhas = ETAPAS[i][2], k = 0;
      (function passo() {
        if (k >= linhas.length) { estado[i] = 'ok'; pinta(); if (fim) later(ABA, fim, t(350)); return; }
        var l = linhas[k++];
        if (l[1] === 'sim-t-cmd') term.digita(ABA, l[0], passo);
        else { term.linha(l[0], l[1]); later(ABA, passo, t(450)); }
      })();
    }
    function rodaTudo() {
      if (rodando) return;
      rodando = true; bRun.disabled = true;
      estado = ETAPAS.map(function () { return 'pend'; });
      term.limpa(); pinta();
      var i = 0;
      (function prox() {
        if (i >= ETAPAS.length) {
          rodando = false; bRun.disabled = false; bRun.textContent = '↻ Simular de novo';
          return;
        }
        mostra(i++, true, prox);
      })();
    }
    paradas[ABA] = function () {
      if (rodando) { rodando = false; bRun.disabled = false; }
      estado = estado.map(function (s) { return s === 'run' ? 'pend' : s; });
      pinta();
    };

    add(p, head, grid, foot);
    term.linha('Clique numa etapa para ver o que a equipe faz, ou em "Simular instalação".', 'sim-t-dim');
    pinta();
  }

  /* Os módulos abaixo são demonstrações locais e não enviam dados. */
  function abaCinema(p) {
    var head = h('div', 'sim-head');
    var title = h('div');
    add(title, h('h3', 'sim-h2', 'Cinema em casa'), h('p', 'sim-sub', 'Escolha um filme e experimente os controles do player.'));
    head.appendChild(title);
    var player = h('div', 'sim-demo-player');
    var nome = h('strong', null, 'Viagem à serra');
    var estado = h('p', 'sim-sub', 'Pronto para reproduzir');
    estado.setAttribute('aria-live', 'polite');
    var playing = false;
    var play = btn('▶ Reproduzir', 'sim-primary', function () {
      playing = !playing;
      play.textContent = playing ? '❚❚ Pausar' : '▶ Reproduzir';
      estado.textContent = playing ? 'Reproduzindo demonstração de streaming' : 'Reprodução pausada';
      player.classList.toggle('sim-playing', playing);
    });
    add(player, h('span', 'sim-demo-icon', '🎬'), nome, estado, play);
    var filmes = h('div', 'sim-btn-row');
    ['Viagem à serra', 'Aniversário da vó', 'Formatura'].forEach(function (filme) {
      filmes.appendChild(btn(filme, 'sim-ghost', function () {
        nome.textContent = filme; playing = false; play.textContent = '▶ Reproduzir';
        estado.textContent = 'Pronto para reproduzir'; player.classList.remove('sim-playing');
      }));
    });
    add(p, head, filmes, player);
  }

  function abaOffice(p) {
    var title = h('div');
    add(title, h('h3', 'sim-h2', 'Office online'), h('p', 'sim-sub', 'Edite o documento de exemplo nesta página.'));
    var toolbar = h('div', 'sim-btn-row');
    var editor = h('textarea', 'sim-demo-editor');
    editor.setAttribute('aria-label', 'Documento de exemplo');
    editor.value = 'Planejamento da viagem\n\nDestino: Serra\nDatas: fim de semana\n\nAnotações:';
    var status = h('p', 'sim-note', 'Documento de demonstração');
    status.setAttribute('aria-live', 'polite');
    add(toolbar, btn('Documento', 'sim-ghost', function () { editor.value = 'Planejamento da viagem\n\nAnotações:'; status.textContent = 'Documento de exemplo aberto'; }),
      btn('Planilha', 'sim-ghost', function () { editor.value = 'Item | Quantidade | Valor\nPassagens | 2 | R$ 0,00'; status.textContent = 'Planilha de exemplo aberta'; }),
      btn('Apresentação', 'sim-ghost', function () { editor.value = 'Minha apresentação\n\nTítulo do primeiro slide'; status.textContent = 'Apresentação de exemplo aberta'; }),
      btn('Salvar exemplo', 'sim-primary', function () { status.textContent = 'Alterações salvas nesta demonstração'; }));
    add(p, title, toolbar, editor, status);
  }

  function abaBots(p) {
    var ABA = 8;
    var title = h('div');
    add(title, h('h3', 'sim-h2', 'Envio paralelo com múltiplos bots'), h('p', 'sim-sub', 'Veja partes de um arquivo serem distribuídas entre bots em paralelo.'));
    var rows = h('div', 'sim-demo-bots');
    var states = [];
    for (var i = 1; i <= 3; i++) {
      var row = h('div', 'sim-upload');
      var progress = progresso('Bot ' + i + ' · aguardando');
      row.appendChild(progress.el); rows.appendChild(row); states.push(progress);
    }
    var start = btn('▶ Simular envio paralelo', 'sim-primary', function () {
      paraAba(ABA); start.disabled = true;
      states.forEach(function (progress, index) {
        progress.set(0, 'Bot ' + (index + 1) + ' · enviando parte ' + (index + 1));
        for (var step = 1; step <= 10; step++) {
          (function (n) { later(ABA, function () {
            progress.set(n * 10, 'Bot ' + (index + 1) + (n === 10 ? ' · parte concluída' : ' · enviando parte ' + (index + 1)));
            if (index === 2 && n === 10) start.disabled = false;
          }, t(n * 250 + index * 100)); })(step);
        }
      });
    });
    paradas[ABA] = function () { start.disabled = false; };
    add(p, title, rows, start);
  }

  /* ======================================================
     Montagem: janela, abas acessíveis, API pública
     ====================================================== */
  var ABAS = [
    ['☁️', 'Meu Drive', abaDrive],
    ['💽', 'Disco no PC', abaDisco],
    ['🔗', 'Compartilhar', abaCompartilhar],
    ['🎧', 'Leitor com voz', abaLeitor],
    ['✨', 'Assistente de IA', abaIA],
    ['🛠️', 'Instalação', abaInstalacao],
    ['🎬', 'Cinema', abaCinema],
    ['📝', 'Office', abaOffice],
    ['⚡', 'Multi-bot', abaBots]
  ];
  var tabs = [], panels = [], ativa = 0, montado = false;

  function seleciona(i, foca) {
    if (!montado) return;
    i = ((i % ABAS.length) + ABAS.length) % ABAS.length;
    if (i !== ativa) paraAba(ativa);
    ativa = i;
    tabs.forEach(function (tb, k) {
      var s = k === i;
      tb.setAttribute('aria-selected', String(s));
      tb.tabIndex = s ? 0 : -1;
      panels[k].hidden = !s;
    });
    // Faixa de abas rola sozinha até a aba ativa (no celular ela fica fora da tela)
    var lista = tabs[i].parentNode, t = tabs[i];
    if (lista && lista.scrollWidth > lista.clientWidth) {
      var rl = lista.getBoundingClientRect(), rt = t.getBoundingClientRect();
      lista.scrollLeft += (rt.left - rl.left) - (rl.width - rt.width) / 2;
    }
    if (foca) tabs[i].focus({ preventScroll: true });
  }

  function monta() {
    var raiz = document.getElementById('simulador-app');
    if (!raiz || montado) return;
    limpa(raiz);
    var win = h('div', 'sim-window');
    var bar = h('div', 'sim-titlebar');
    var dots = h('div', 'sim-dots'); dots.setAttribute('aria-hidden', 'true');
    add(dots, h('span', 'sim-dot sim-d1'), h('span', 'sim-dot sim-d2'), h('span', 'sim-dot sim-d3'));
    add(bar, dots, h('div', 'sim-title', 'drive.seu-dominio.com.br'), h('span', 'sim-badge', 'Demonstração'));
    var tl = h('div', 'sim-tabs');
    tl.setAttribute('role', 'tablist');
    tl.setAttribute('aria-label', 'Módulos do Nébula Drive');
    var pw = h('div', 'sim-panels');
    add(win, bar, tl, pw);
    raiz.appendChild(win);

    ABAS.forEach(function (a, i) {
      var tb = h('button', 'sim-tab'); tb.type = 'button';
      tb.id = 'sim-tab-' + i;
      tb.setAttribute('role', 'tab');
      tb.setAttribute('aria-controls', 'sim-panel-' + i);
      var ic = h('span', 'sim-tab-ico', a[0]); ic.setAttribute('aria-hidden', 'true');
      add(tb, ic, h('span', null, a[1]));
      tb.addEventListener('click', function () { seleciona(i, false); });
      tb.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight') n = i + 1; else if (k === 'ArrowLeft') n = i - 1;
        else if (k === 'Home') n = 0; else if (k === 'End') n = ABAS.length - 1;
        if (n !== null) { e.preventDefault(); seleciona(n, true); }
      });
      tl.appendChild(tb); tabs.push(tb);

      var pn = h('div', 'sim-panel');
      pn.id = 'sim-panel-' + i;
      pn.setAttribute('role', 'tabpanel');
      pn.setAttribute('aria-labelledby', tb.id);
      pn.tabIndex = 0;
      pw.appendChild(pn); panels.push(pn);
      try { a[2](pn, win); } catch (err) {
        pn.appendChild(h('p', 'sim-empty', 'Não foi possível carregar este módulo neste navegador.'));
        if (window.console) console.error('[NebulaSim]', a[1], err);
      }
    });
    montado = true;
    seleciona(0, false);
  }

  window.NebulaSim = {
    open: function (i) { monta(); seleciona(Number(i) || 0, false); }
  };
  window.addEventListener('pagehide', function () { paraAba(ativa); });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', monta);
  else monta();
})();
