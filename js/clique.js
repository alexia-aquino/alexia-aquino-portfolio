/* Efeito de clique "sniper" (baseado no Click Effects, da Originkit), sem bibliotecas.
   Quatro traços e oito pontos saem do ponto clicado. O "difference" no CSS inverte a cor:
   branco sobre fundo escuro, grafite sobre fundo claro. */
(() => {
  const DURACAO = 300, ESPESSURA = 2, TAMANHO = 90;
  const NS = 'http://www.w3.org/2000/svg';
  const rad = graus => graus * Math.PI / 180;
  const TRACOS = [0, 90, 180, 270].map(rad);
  const PONTOS = [60, 120, 240, 300, 30, 150, 210, 330].map(rad);

  addEventListener('click', e => {
    if (!e.detail) return; // clique disparado pelo teclado não tem posição
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'clique');
    svg.setAttribute('aria-hidden', 'true');
    const linhas = TRACOS.map(() => svg.appendChild(document.createElementNS(NS, 'line')));
    const pontos = PONTOS.map(() => svg.appendChild(document.createElementNS(NS, 'rect')));
    // janelas abertas (galeria) ficam acima da página: o efeito precisa nascer dentro delas
    (e.target.closest?.('dialog[open]') || document.body).append(svg);
    // mede onde o zero caiu, porque dentro de uma janela "fixed" pode não ser o canto da tela
    const origem = svg.getBoundingClientRect();
    svg.style.translate = `${e.clientX - origem.left}px ${e.clientY - origem.top}px`;

    let inicio;
    const quadro = agora => {
      inicio ??= agora;
      const t = Math.max(0, Math.min(1, (agora - inicio) / DURACAO));
      const avanco = 1 - (1 - t) ** 3;
      const resta = t < .6 ? 1 : (1 - t) / .4; // afina nos últimos 40%
      const perto = 5, longe = perto + TAMANHO * .2;
      TRACOS.forEach((a, i) => {
        const de = perto + (2 * longe - perto) * avanco, ate = longe + longe * avanco;
        const linha = linhas[i];
        linha.setAttribute('x1', Math.cos(a) * de);
        linha.setAttribute('y1', Math.sin(a) * de);
        linha.setAttribute('x2', Math.cos(a) * ate);
        linha.setAttribute('y2', Math.sin(a) * ate);
        linha.style.strokeWidth = ESPESSURA * resta;
        linha.style.opacity = t < 1 ? 1 : 0;
      });
      PONTOS.forEach((a, i) => {
        const r = TAMANHO * .4 * avanco, lado = ESPESSURA * resta;
        const ponto = pontos[i];
        ponto.setAttribute('x', Math.cos(a) * r - lado / 2);
        ponto.setAttribute('y', Math.sin(a) * r - lado / 2);
        ponto.setAttribute('width', lado);
        ponto.setAttribute('height', lado);
      });
      if (t < 1) requestAnimationFrame(quadro);
      else svg.remove();
    };
    quadro(performance.now());
  }, true);
})();
