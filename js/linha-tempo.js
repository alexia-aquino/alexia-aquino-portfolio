/* Linha do tempo de "minha experiência": cada trecho se preenche conforme a página rola.
   Os círculos ficam escuros quando o preenchimento chega a eles. */
(() => {
  const itens = [...document.querySelectorAll('.linha-tempo > li')];
  if (!itens.length) return;
  let quadro = 0;

  const pintar = () => {
    quadro = 0;
    // o preenchimento acompanha um ponto a 65% da tela; perto do fim da página esse ponto
    // desce, para o último círculo sempre ser alcançado
    const falta = document.documentElement.scrollHeight - innerHeight - scrollY;
    const ponto = innerHeight * .65 + Math.max(0, innerHeight * .35 - falta);
    itens.forEach(li => {
      const marca = li.getBoundingClientRect().top + 9; // centro do círculo
      li.classList.toggle('cheio', ponto >= marca);
      li.style.setProperty('--trecho', Math.min(1, Math.max(0, (ponto - marca) / li.offsetHeight)));
    });
  };
  const pedir = () => { quadro ||= requestAnimationFrame(pintar); };

  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  document.addEventListener('toggle', pedir, true); // abrir as atividades muda a altura
  pintar();
})();
