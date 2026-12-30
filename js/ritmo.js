/* Nas colunas empilhadas (celular e tablet) as animações de entrada correm um pouco mais depressa, inclusive as esperas. */
(() => {
  if (!matchMedia('(max-width: 800px), (orientation: portrait)').matches) return;
  const RITMO = 1.35;
  const apressar = () => requestAnimationFrame(() => document.getAnimations().forEach(a => {
    if (a.effect?.getTiming().iterations !== Infinity) a.playbackRate = RITMO;
  }));
  new MutationObserver(apressar).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  apressar();
})();
