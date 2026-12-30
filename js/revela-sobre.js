/* Entradas da seção "sobre mim", com os mesmos gestos do resto do site.
   Sem este arquivo, tudo aparece normalmente. */
(() => {
  const secao = document.querySelector('.sobre');
  if (!secao) return;
  // a ordem desta lista é a ordem em que as coisas entram
  const itens = [...secao.querySelectorAll(
    '.moldura, .sobre-chamada, .sobre-nome, .sobre-foto, .sobre-conecte, .sobre-frase, .sobre-palavras li, .sobre-descricao, .sobre-botao')];
  const lado = matchMedia('(min-width: 801px) and (orientation: landscape)');

  const revelar = lista => lista
    .sort((a, b) => itens.indexOf(a) - itens.indexOf(b))
    .forEach((el, i) => {
      el.style.setProperty('--atraso', `${i * .16}s`);
      el.classList.replace('espera', 'revela');
      const terminar = evento => {
        if (evento.target !== el) return;
        el.classList.remove('revela');
        el.removeEventListener('animationend', terminar);
      };
      el.addEventListener('animationend', terminar);
    });

  itens.forEach(el => el.classList.add('espera'));

  if (lado.matches && secao.offsetHeight <= innerHeight) {
    // no computador a seção cabe em uma tela: espera ela subir e revela em sequência
    const olho = new IntersectionObserver(([entrada]) => {
      if (entrada.intersectionRatio < .55) return;
      olho.disconnect();
      revelar([...itens]);
    }, { threshold: .55 });
    olho.observe(secao);
  } else {
    // em pé, ou quando a seção é mais alta que a tela, cada parte entra quando chega a vez dela na rolagem
    const olho = new IntersectionObserver(entradas => {
      const chegaram = entradas.filter(e => e.isIntersecting).map(e => e.target);
      chegaram.forEach(el => olho.unobserve(el));
      revelar(chegaram);
    }, { threshold: .2 });
    itens.forEach(el => olho.observe(el));
  }
})();
