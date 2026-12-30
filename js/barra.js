/* Barra de rolagem própria: sem trilho, fina, clara sobre fundo escuro e escura sobre fundo claro,
   e some quando a página fica parada. Só com mouse ou touchpad: no toque, a do aparelho já some. */
(() => {
  if (!matchMedia('(pointer: fine)').matches) return;
  const raiz = document.documentElement;
  const barra = document.createElement('div');
  barra.className = 'barra';
  barra.setAttribute('aria-hidden', 'true');
  document.body.append(barra);
  raiz.classList.add('barra-propria');

  const ESPERA = 1200; // milissegundos parada até sumir
  let tempo = 0, pega = null, quadro = 0;

  // a cor vem do fundo de quem está atrás: a última seção que cobre aquele ponto é a de cima
  // guardada por elemento: recalcular estilos a cada quadro pesa na rolagem
  const cores = new WeakMap();
  const lerCor = fundo => {
    const [r, g, b, a = 1] = (getComputedStyle(fundo).backgroundColor.match(/[\d.]+/g) || []).map(Number);
    return a && .299 * r + .587 * g + .114 * b > 128 ? '#181818' : '#fff';
  };
  const corSobre = fundo => cores.get(fundo) ?? cores.set(fundo, lerCor(fundo)).get(fundo);
  const desenhar = () => {
    quadro = 0;
    const tela = raiz.clientHeight, total = raiz.scrollHeight;
    barra.hidden = total <= tela + 1;
    if (barra.hidden) return;
    const altura = Math.max(48, tela * tela / total);
    const topo = (tela - altura) * Math.min(1, Math.max(0, scrollY / (total - tela)));
    barra.style.height = `${altura}px`;
    barra.style.translate = `0 ${topo}px`;
    // se a barra estiver em cima de duas seções, cada pedaço fica com a sua cor
    const blocos = [...document.querySelectorAll('main > section, body > footer, [data-fundo]')];
    const areas = blocos.map(el => [el.getBoundingClientRect(), corSobre(el)]);
    const paradas = [];
    for (let y = 0; y < altura; y += 2) {
      let cor = corSobre(document.body);
      for (const [r, c] of areas) if (topo + y >= r.top && topo + y < r.bottom) cor = c;
      if (paradas.at(-1)?.cor === cor) paradas.at(-1).ate = y + 2;
      else paradas.push({ cor, de: y, ate: y + 2 });
    }
    barra.style.setProperty('--cor', `linear-gradient(${paradas.map(p => `${p.cor} ${p.de}px ${p.ate}px`).join(', ')})`);
  };
  const pedir = () => { quadro ||= requestAnimationFrame(desenhar); };

  const mostrar = () => {
    barra.classList.add('visivel');
    clearTimeout(tempo);
    tempo = setTimeout(() => {
      if (pega === null && !barra.matches(':hover')) barra.classList.remove('visivel');
    }, ESPERA);
    pedir();
  };
  addEventListener('scroll', mostrar, { passive: true });
  addEventListener('resize', pedir);
  new ResizeObserver(pedir).observe(document.body);
  barra.addEventListener('pointerenter', mostrar);
  barra.addEventListener('pointerleave', mostrar);

  // arrastar a barra
  barra.addEventListener('pointerdown', e => {
    e.preventDefault();
    pega = e.clientY - barra.getBoundingClientRect().top;
    barra.setPointerCapture(e.pointerId);
    raiz.dataset.arrastando = ''; // rolagem.js não encaixa seções durante o arraste
    mostrar();
  });
  barra.addEventListener('pointermove', e => {
    if (pega === null) return;
    const livre = raiz.clientHeight - barra.offsetHeight;
    scrollTo({ top: (e.clientY - pega) / livre * (raiz.scrollHeight - raiz.clientHeight), behavior: 'instant' });
  });
  barra.addEventListener('lostpointercapture', () => {
    pega = null;
    delete raiz.dataset.arrastando;
    dispatchEvent(new Event('scroll')); // completa a troca de seção, se parou no meio
  });
  pedir();
})();
