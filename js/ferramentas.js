// "ver mais…": em software aparece a primeira categoria; em habilidades, os quatro primeiros itens; em curiosidades, a primeira ficha
(() => {
  // o botão nasce aqui: sem JavaScript, tudo continua visível
  const verMais = (escondidos, depoisDe) => {
    if (!escondidos.length) return;
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'ferramentas-mais';

    const definir = (aberta) => {
      escondidos.forEach((e) => { e.hidden = !aberta; });
      botao.setAttribute('aria-expanded', aberta);
      botao.textContent = aberta ? 'ver menos' : 'ver mais…';
    };

    botao.addEventListener('click', () => {
      definir(escondidos[0].hidden);
      dispatchEvent(new Event('resize')); // a altura mudou: a linha do tempo se redesenha
    });

    definir(false);
    depoisDe.after(botao);
  };

  const grupos = [...document.querySelectorAll('#ferramentas .ferramentas-grupo')];
  if (grupos.length) verMais(grupos.slice(1), grupos.at(-1));

  const lista = document.querySelector('#habilidades .ferramentas-lista');
  if (lista) verMais([...lista.children].slice(4), lista);

  const fichas = document.querySelector('#curiosidades .fichas');
  if (fichas) verMais([...fichas.children].slice(1), fichas);
})();
