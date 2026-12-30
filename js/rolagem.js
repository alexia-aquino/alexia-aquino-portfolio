/* Rolagem suave do site: roda do mouse, touchpad e links para as seções. Feita aqui porque a
   rolagem suave do navegador é desligada quando o sistema está sem efeitos de animação.
   Para usar em uma página nova, basta incluir este arquivo. No toque, vale a inércia do aparelho. */
(() => {
  // cada seção fica fixa enquanto a seguinte desliza por cima; se for mais alta que a tela,
  // só fixa depois de mostrar o final dela
  const secoes = [...document.querySelectorAll('main > section')]; // nem toda página tem
  const fixas = secoes.filter((s, i) => i < secoes.length - 1);
  // com as colunas empilhadas, o "sobre mim" não cobre os trabalhos nem puxa a tela: a passagem segue a pessoa
  const empilhado = matchMedia('(max-width: 800px), (orientation: portrait)'); // a mesma condição do styles.css
  const passagemLivre = s => empilhado.matches && secoes[secoes.indexOf(s) + 1]?.id === 'sobre';
  const contato = secoes.find(s => s.id === 'contato');
  const fixar = () => fixas.forEach(s => { s.style.top = passagemLivre(s) ? '' : `${Math.min(0, innerHeight - s.offsetHeight)}px`; });
  const observador = new ResizeObserver(fixar);
  fixas.forEach(s => observador.observe(s));
  addEventListener('resize', fixar);
  // onde a seção começa na página; a posição na tela não serve, porque ela pode estar fixa
  // (a última nunca é fixa: nela vale a posição medida, sem o erro de arredondamento da soma)
  const inicioDe = secao => secao === secoes.at(-1) ? secao.getBoundingClientRect().top + scrollY : secoes.slice(0, secoes.indexOf(secao))
    .reduce((soma, s) => soma + s.offsetHeight, secoes[0].parentElement.offsetTop);

  const DURACAO = 1300; // milissegundos
  // contato + rodapé passam um pouco da tela em alguns celulares: até essa sobra, o destino é o fim da página
  const FOLGA = 48; // pixels
  const suavizar = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; // acelera e freia
  let quadro = 0;

  // se a pessoa rolar ou tocar na tela durante o caminho, a rolagem é dela
  let deslizando = false; // rolagem da roda em andamento
  const parar = () => { cancelAnimationFrame(quadro); deslizando = false; trocando = false; };
  ['touchstart', 'mousedown', 'keydown'].forEach(e => addEventListener(e, parar, { passive: true }));

  // roda do mouse e touchpad: a página persegue o destino e vai freando até chegar
  const MACIEZ = 130; // milissegundos; quanto maior, mais longo o deslize
  let atual = 0, alvo = 0, antes = 0;
  const rolaPorDentro = el => {
    for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      if (el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true;
    }
    return false;
  };
  const deslizar = agora => {
    atual += (alvo - atual) * (1 - Math.exp(-Math.min(50, agora - antes) / MACIEZ));
    antes = agora;
    const chegou = Math.abs(alvo - atual) < .5;
    scrollTo({ top: chegou ? alvo : atual, behavior: 'instant' });
    if (chegou) deslizando = false;
    else quadro = requestAnimationFrame(deslizar);
  };
  // entre uma seção e a próxima não há meio-termo: um movimento leva de uma à outra
  const TRANSICAO = 900; // milissegundos
  let trocando = false, ultimaRoda = 0;
  // para cada passagem: [onde a troca começa, onde a próxima seção ocupa a tela]
  // (antes do começo, uma seção mais alta que a tela ainda rola até o final dela)
  const trocas = () => secoes.slice(1).map(s => {
    const comeco = inicioDe(s);
    // uma seção mais baixa que a tela termina onde a página acaba
    const total = document.documentElement.scrollHeight - innerHeight;
    const fim = total - comeco < FOLGA ? total : comeco; // a poucos pixels do fim é o fim
    const borda = s === contato && empilhado.matches ? fimAntesDoContato() : comeco - innerHeight;
    // voltar para a abertura é voltar ao topo: com a barra do navegador aberta, a parada cortava o cabeçalho
    return [s === secoes[1] && borda < 160 ? 0 : Math.max(0, borda), fim];
  }).filter((t, i) => !passagemLivre(secoes[i]) && !(secoes[i + 1] === contato && fechado()));
  // cada passo cai num pixel inteiro da tela: em frações, a seção fixa treme enquanto a outra desliza
  const noPixel = y => Math.round(y * devicePixelRatio) / devicePixelRatio;
  const animar = (ate, duracao, depois) => {
    const de = scrollY;
    let inicio;
    const passo = agora => {
      inicio ??= agora;
      const t = Math.min(1, (agora - inicio) / duracao);
      const curva = empilhado.matches ? (1 - Math.cos(Math.PI * t)) / 2 : suavizar(t); // no toque, sem arrancada
      scrollTo({ top: t < 1 ? noPixel(de + (ate - de) * curva) : ate, behavior: 'instant' });
      if (t < 1) quadro = requestAnimationFrame(passo);
      else { trocando = false; depois?.(); }
    };
    quadro = requestAnimationFrame(passo);
  };
  const trocar = ate => { parar(); trocando = true; animar(ate, empilhado.matches ? 800 : TRANSICAO); };

  addEventListener('wheel', e => {
    // zoom (ctrl), rolagem lateral e caixas com rolagem própria continuam com o navegador
    if (e.ctrlKey || e.shiftKey || e.defaultPrevented || e.target.closest?.('dialog[open]') || Math.abs(e.deltaX) > Math.abs(e.deltaY) || rolaPorDentro(e.target)) return;
    e.preventDefault();
    // o embalo do touchpad que sobra depois da troca de seção é ignorado
    const mesmoGesto = e.timeStamp - ultimaRoda < 120;
    ultimaRoda = e.timeStamp;
    if (trocando) return;
    const passagens = trocas(), y = deslizando ? alvo : scrollY;
    for (const [inicio, fim] of passagens) {
      const desce = e.deltaY > 0 && y >= inicio - 1 && y < fim - 1;
      const sobe = e.deltaY < 0 && y > inicio + 1 && y <= fim + 1;
      if (desce || sobe) { if (!mesmoGesto) trocar(desce ? fim : inicio); return; }
    }
    if (!deslizando) { parar(); atual = alvo = scrollY; }
    const unidade = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1;
    const total = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    let pedido = Math.max(0, Math.min(total, alvo + e.deltaY * unidade));
    // a rolagem livre para na borda de cada troca de seção
    for (const [inicio, fim] of passagens) {
      if (alvo <= inicio + 1) pedido = Math.min(pedido, inicio);
      else if (alvo >= fim - 1) pedido = Math.max(pedido, fim);
    }
    alvo = pedido;
    if (!deslizando) { deslizando = true; antes = performance.now(); quadro = requestAnimationFrame(deslizar); }
  }, { passive: false });

  // toque: na passagem entre seções, o deslize do dedo não rola a página aos poucos; um só
  // movimento leva à outra (senão o aparelho para no meio e o site completa depois)
  let toque = null;
  addEventListener('touchstart', e => {
    const um = e.touches.length === 1 && !(window.visualViewport?.scale > 1.01); // pinça e zoom são do aparelho
    toque = um && !e.target.closest?.('dialog[open]') && !rolaPorDentro(e.target)
      ? { x: e.touches[0].clientX, y: e.touches[0].clientY, de: scrollY, destino: null, livre: false } : null;
    // trava fechada e dedo novo perto do fim: este deslize para cima sai dela (ver abaixo), mesmo
    // com a página ainda em movimento; o embalo sozinho continua sem passar
    if (toque) toque.naParede = fechado()
      && document.documentElement.scrollHeight - innerHeight - scrollY < SAIDA;
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (!toque || toque.livre || e.touches.length > 1) return;
    const dx = e.touches[0].clientX - toque.x, dy = e.touches[0].clientY - toque.y;
    if (toque.destino === null) {
      if (!dy || Math.abs(dx) > Math.abs(dy)) return;
      // saída garantida da trava: não depende de espera nem da altura exata que o celular informa
      if (toque.naParede && dy < 0) { abrir(); toque.destino = trocas().at(-1)[1]; }
      if (toque.destino === null) for (const [inicio, fim] of trocas()) {
        if (dy < 0 && toque.de >= inicio - 2 && toque.de < fim - 2) toque.destino = fim;
        else if (dy > 0 && toque.de > inicio + 2 && toque.de <= fim + 2) toque.destino = inicio;
        if (toque.destino !== null) break;
      }
      if (toque.destino === null) { toque.livre = true; return; } // dentro de uma seção alta: rolagem do aparelho
    }
    if (e.cancelable) e.preventDefault();
    if (!toque.feito && Math.abs(dy) > 12) { toque.feito = true; trocar(toque.destino); }
  }, { passive: false });

  // parar um pouco antes do contato: em telas reduzidas, a borda escura dele vaza uns pixels para cima
  const fimAntesDoContato = (altura = innerHeight) => Math.floor(inicioDe(contato) - altura) - 6;
  // a barra do navegador do celular some ou volta e muda a altura da tela: quem estava parado no fim continua nele
  let alturaAnterior = innerHeight;
  addEventListener('resize', () => {
    const antes = alturaAnterior;
    alturaAnterior = innerHeight;
    if (!contato || !empilhado.matches || fechado() || antes === innerHeight || document.activeElement?.matches('input, textarea')) return;
    if (Math.abs(scrollY - fimAntesDoContato(antes)) <= 8) scrollTo({ top: fimAntesDoContato(), behavior: 'instant' });
  });
  // trava das colunas empilhadas: enquanto a pessoa está acima do fim do "sobre mim", a página acaba nele
  // (contato e rodapé saem do fluxo), e o embalo não tem para onde ir. Parada no fim, eles voltam.
  const PERTO = 80; // pixels; parar a essa distância do fim já abre o contato
  const SAIDA = 200; // pixels; um deslize para cima iniciado a essa distância do fim leva ao contato
  const raiz = document.documentElement;
  // no topo, a seção de baixo não é desenhada: o Safari deixa aparecer um filete dela sob a abertura
  const noTopo = () => raiz.classList.toggle('no-topo', scrollY < 12);
  addEventListener('scroll', noTopo, { passive: true });
  noTopo();
  // a sombra de cima do contato só existe quando ele já ocupa a tela (ver styles.css)
  const noContato = () => contato && raiz.classList.toggle('no-contato', contato.getBoundingClientRect().top < innerHeight / 2);
  ['scroll', 'resize'].forEach(e => addEventListener(e, noContato, { passive: true }));
  noContato();
  const fechado = () => raiz.classList.contains('contato-fechado');
  const abrir = () => raiz.classList.remove('contato-fechado');
  let porToque = false, semDedo = true, esperaDaTrava = 0; // com mouse e teclado não há embalo a segurar
  const fecharSeAcima = () => {
    if (!contato || !porToque || !empilhado.matches || trocando || fechado()) return;
    if (!semDedo && toque?.naParede) return; // saindo da trava neste deslize: não fechar de novo
    if (scrollY < fimAntesDoContato() - PERTO) raiz.classList.add('contato-fechado');
  };
  const abrirSeParada = () => {
    clearTimeout(esperaDaTrava);
    esperaDaTrava = setTimeout(() => {
      if (semDedo && fechado() && scrollY >= raiz.scrollHeight - innerHeight - PERTO) abrir();
    }, 250);
  };
  let ultimaRolagem = 0;
  addEventListener('scroll', () => { ultimaRolagem = performance.now(); fecharSeAcima(); abrirSeParada(); }, { passive: true });
  addEventListener('touchstart', () => {
    porToque = true; semDedo = false;
    // dedo novo com a página já parada no fim: abre na hora, e este mesmo deslize leva ao contato
    // (quem desliza várias vezes seguidas não dava tempo de a trava abrir sozinha)
    if (fechado() && performance.now() - ultimaRolagem > 150 && scrollY >= raiz.scrollHeight - innerHeight - PERTO) abrir();
  }, { passive: true });
  ['touchend', 'touchcancel'].forEach(e => addEventListener(e, () => { semDedo = true; abrirSeParada(); }, { passive: true }));
  ['wheel', 'keydown'].forEach(e => addEventListener(e, () => { porToque = false; abrir(); }, { capture: true, passive: true }));
  empilhado.addEventListener('change', abrir);

  if (secoes.length > 1) {
    let espera = 0, anterior = scrollY, descendo = true, tocando = false;
    const completar = () => {
      if (tocando || trocando || deslizando || 'arrastando' in document.documentElement.dataset) return;
      // com o teclado do celular aberto, a tela muda de tamanho: não puxar a página enquanto se digita
      if (document.activeElement?.matches('input, textarea')) return;
      const meio = trocas().find(([inicio, fim]) => scrollY > inicio + 2 && scrollY < fim - 2);
      if (meio) trocar(descendo ? meio[1] : meio[0]);
    };
    const agendar = () => { clearTimeout(espera); espera = setTimeout(completar, empilhado.matches ? 60 : 150); };
    addEventListener('scroll', () => {
      if (scrollY !== anterior) descendo = scrollY > anterior;
      anterior = scrollY;
      agendar();
    }, { passive: true });
    addEventListener('touchstart', () => { tocando = true; }, { passive: true });
    for (const fimDoToque of ['touchend', 'touchcancel']) {
      addEventListener(fimDoToque, () => { tocando = false; agendar(); }, { passive: true });
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', evento => {
      const destino = document.querySelector(link.getAttribute('href'));
      if (!destino || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
      evento.preventDefault();
      parar();
      porToque = false;
      abrir(); // o link leva aonde promete, sem trava
      history.pushState(null, '', link.getAttribute('href'));

      const comeco = secoes.includes(destino) ? inicioDe(destino) : destino.getBoundingClientRect().top + scrollY;
      const total = document.documentElement.scrollHeight - innerHeight;
      // a poucos pixels do fim é o fim: o arredondamento deixaria um filete da seção de cima
      const ate = total - comeco < FOLGA ? total : comeco;
      trocando = true;
      animar(ate, empilhado.matches ? 1100 : DURACAO, () => { destino.tabIndex = -1; destino.focus({ preventScroll: true }); }); // para quem usa teclado
    });
  });
})();
