/* Botão de contato fixo no pé da tela, só nas colunas empilhadas (aparência e condição no styles.css).
   Vem depois da primeira tela e sai quando o contato ou o rodapé aparecem. Vai antes do rolagem.js,
   que cuida do deslize até o contato. */
(() => {
  const contato = document.getElementById('contato');
  const fim = contato || document.querySelector('.rodape'); // nunca é fixo: a posição na tela vale
  const inicio = /\/projetos(\/|$)/.test(location.pathname) ? '../index.html' : 'index.html';

  const botao = document.createElement('a');
  botao.className = 'hero-cta cta-fixo';
  botao.href = contato ? '#contato' : `${inicio}#contato`;
  botao.innerHTML = '<span class="hero-cta-texto">entrar em contato</span>';
  document.body.append(botao);

  const mostrar = () => botao.classList.toggle('visivel',
    scrollY > innerHeight * .6 && !(fim && fim.getBoundingClientRect().top < innerHeight));
  addEventListener('scroll', mostrar, { passive: true });
  addEventListener('resize', mostrar);
  addEventListener('load', mostrar);
  mostrar();
})();
