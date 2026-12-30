/* Visualizador de imagens da página de projeto: tela cheia, setas, teclado, arraste no toque e ampliar. */
(() => {
  const caixa = document.querySelector('.projeto');
  if (!caixa) return;

  const seta = d => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${d}"/></svg>`;
  const janela = document.createElement('dialog');
  janela.className = 'visor';
  janela.setAttribute('aria-label', 'Visualizador de imagens');
  janela.innerHTML = `
    <div class="visor-palco"><img alt=""></div>
    <p class="visor-conta" aria-live="polite"></p>
    <button type="button" class="visor-fechar" aria-label="Fechar">${seta('M5 5l14 14M19 5L5 19')}</button>
    <button type="button" class="visor-anterior" aria-label="Imagem anterior">${seta('M15 4l-8 8 8 8')}</button>
    <button type="button" class="visor-proxima" aria-label="Próxima imagem">${seta('M9 4l8 8-8 8')}</button>`;
  document.body.append(janela);

  const palco = janela.querySelector('.visor-palco');
  const foto = palco.querySelector('img');
  const conta = janela.querySelector('.visor-conta');
  const imagens = () => [...caixa.querySelectorAll('img')];
  let atual = 0;

  const reduzir = () => { janela.classList.remove('ampliado'); foto.style.width = ''; };
  const mostrar = i => {
    const lista = imagens();
    atual = (i + lista.length) % lista.length;
    reduzir();
    foto.src = lista[atual].currentSrc || lista[atual].src;
    foto.alt = lista[atual].alt;
    conta.textContent = `${atual + 1} / ${lista.length}`;
    janela.classList.toggle('unica', lista.length < 2);
  };
  const abrir = img => {
    mostrar(imagens().indexOf(img));
    janela.showModal();
    document.documentElement.style.overflow = 'hidden';
  };
  // amplia para o dobro, mantendo à vista o ponto clicado
  const ampliar = e => {
    if (janela.classList.contains('ampliado')) return reduzir();
    const r = foto.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    janela.classList.add('ampliado');
    foto.style.width = `${r.width * 2}px`;
    palco.scrollLeft = foto.offsetLeft + x * r.width * 2 - palco.clientWidth / 2;
    palco.scrollTop = foto.offsetTop + y * r.height * 2 - palco.clientHeight / 2;
  };

  // as imagens chegam depois (projeto.js): prepara cada uma para abrir também pelo teclado
  new MutationObserver(() => imagens().forEach(img => {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', `Ampliar imagem${img.alt ? `: ${img.alt}` : ''}`);
  })).observe(caixa, { childList: true });

  caixa.addEventListener('click', e => { if (e.target.matches('img')) abrir(e.target); });
  caixa.addEventListener('keydown', e => {
    if (!e.target.matches('img') || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    abrir(e.target);
  });
  foto.addEventListener('click', ampliar);
  palco.addEventListener('click', e => { if (e.target === palco) janela.close(); });
  janela.querySelector('.visor-fechar').addEventListener('click', () => janela.close());
  janela.querySelector('.visor-anterior').addEventListener('click', () => mostrar(atual - 1));
  janela.querySelector('.visor-proxima').addEventListener('click', () => mostrar(atual + 1));
  janela.addEventListener('close', () => { reduzir(); document.documentElement.style.overflow = ''; });
  janela.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') mostrar(atual - 1);
    else if (e.key === 'ArrowRight') mostrar(atual + 1);
  });
  let inicio;
  palco.addEventListener('touchstart', e => {
    inicio = e.touches.length === 1 && !janela.classList.contains('ampliado') ? e.touches[0] : null;
  }, { passive: true });
  palco.addEventListener('touchend', e => {
    if (!inicio) return;
    const dx = e.changedTouches[0].clientX - inicio.clientX;
    const dy = e.changedTouches[0].clientY - inicio.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) mostrar(atual + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();
