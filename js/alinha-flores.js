/* No computador, dimensiona as flores a partir do bloco de texto (do topo de "Alexia"
   à base do botão "ver projetos"), ampliadas por AUMENTO e centralizadas nele. */
(() => {
  // onde as pétalas começam e terminam dentro do canvas (0 = topo, 1 = base)
  const TOPO = 0.054, BASE = 0.943;
  // quanto as flores passam da altura do texto, por igual em cima e embaixo
  const AUMENTO = 1.45;

  const hero = document.querySelector('.hero');
  const flores = document.querySelector('.hero-flores');
  const nome = document.querySelector('h1 span');
  const botao = document.querySelector('.hero-cta');
  const empilhado = matchMedia('(max-width: 800px), (orientation: portrait)');

  // posição dentro da hero, sem contar a animação de entrada
  const topoDe = el => {
    let y = 0;
    for (; el && el !== hero; el = el.offsetParent) y += el.offsetTop;
    return y;
  };

  function alinhar() {
    flores.style.width = flores.style.translate = '';
    if (empilhado.matches) return;

    const estilo = getComputedStyle(nome);
    // 0.51 vem das medidas da fonte Mea Culpa: distância até o topo do "A"
    const topo = topoDe(nome) + parseFloat(estilo.lineHeight) / 2 - 0.51 * parseFloat(estilo.fontSize);
    const base = topoDe(botao) + botao.offsetHeight;

    const altura = (base - topo) / (BASE - TOPO) * AUMENTO;
    flores.style.width = `${Math.min(altura * 16 / 9, innerWidth * 0.65)}px`;
    const sobra = base - topo - flores.offsetHeight * (BASE - TOPO);  // só se a largura foi limitada
    flores.style.translate = `0 ${topo + sobra / 2 - flores.offsetHeight * TOPO - topoDe(flores)}px`;
  }

  document.fonts.ready.then(alinhar);
  new ResizeObserver(alinhar).observe(document.querySelector('.hero-text'));
  addEventListener('resize', alinhar);
})();
