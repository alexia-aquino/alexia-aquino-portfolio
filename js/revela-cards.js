/* Faz as capas surgirem em sequência quando entram na tela. Sem este arquivo, elas aparecem normalmente. */
(() => {
  const cards = [...document.querySelectorAll('.card')];
  const lado = matchMedia('(min-width: 801px) and (orientation: landscape)');

  const olho = new IntersectionObserver(entradas => {
    for (const { isIntersecting, target } of entradas) {
      if (!isIntersecting) continue;
      // lado a lado, cada uma espera um pouco mais que a anterior
      target.style.setProperty('--atraso', `${lado.matches ? cards.indexOf(target) * .25 : 0}s`);
      target.classList.replace('espera', 'revela');
      // terminada a entrada, a capa volta a responder ao cursor
      target.addEventListener('animationend', () => target.classList.remove('revela'), { once: true });
      olho.unobserve(target);
    }
  }, { threshold: .2 });

  const preparar = card => { card.classList.add('espera'); olho.observe(card); };
  cards.forEach(preparar);
  // cartões de categorias novas chegam depois (tags-inicio.js) e entram do mesmo jeito
  document.addEventListener('cartoes-novos', ({ detail }) => detail.forEach(card => { cards.push(card); preparar(card); }));

  // o título é "escrito" da mesma forma que o nome na abertura
  const titulo = document.querySelector('.titulo');
  const olhoTitulo = new IntersectionObserver(([entrada]) => {
    if (!entrada.isIntersecting) return;
    titulo.classList.replace('espera', 'revela');
    olhoTitulo.disconnect();
  }, { threshold: .6 });
  titulo.classList.add('espera');
  olhoTitulo.observe(titulo);
})();
