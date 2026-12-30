/* No toque não há mouse para passar por cima: um toque mostra o mesmo efeito do hover.
   As regras ":hover" do CSS ganham uma cópia com ".toque", então um efeito novo já vale aqui também. */
(() => {
  const ESPERA = 550; // milissegundos para ver o efeito antes de trocar de página

  const copiar = (folha, regras) => {
    for (const regra of regras) {
      if (regra.cssRules && !regra.selectorText) copiar(folha, regra.cssRules); // dentro de @media
      else if (regra.selectorText?.includes(':hover')) {
        const nova = regra.cssText.replaceAll(':hover', '.toque');
        folha.insertRule(nova, folha.cssRules.length);
      }
    }
  };
  for (const folha of document.styleSheets) {
    try { copiar(folha, [...folha.cssRules]); } catch { /* folha de outro site */ }
  }

  const limpar = () => document.querySelectorAll('.toque').forEach(el => el.classList.remove('toque'));
  let tocou = false;
  addEventListener('pointerdown', e => { tocou = e.pointerType === 'touch'; }, { capture: true, passive: true });
  addEventListener('touchmove', limpar, { passive: true }); // rolar a página desfaz o efeito
  addEventListener('pageshow', limpar); // ao voltar para a página

  addEventListener('click', e => {
    if (!tocou) return;
    limpar();
    // como no hover, o efeito vale para o elemento tocado e para os que o contêm
    for (let el = e.target; el && el !== document.body; el = el.parentElement) el.classList.add('toque');

    const link = e.target.closest?.('a[href]');
    if (!link || e.defaultPrevented || link.target === '_blank' || link.getAttribute('href').startsWith('#')) return;
    const destino = new URL(link.href);
    if (destino.origin !== location.origin || (destino.pathname === location.pathname && destino.hash)) return;
    e.preventDefault();
    setTimeout(() => location.assign(link.href), ESPERA);
  });
})();
