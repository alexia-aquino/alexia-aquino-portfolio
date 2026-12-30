/* Filtro da galeria de projetos. O endereço guarda a escolha (projetos/index.html#design),
   então dá para chegar já filtrado a partir das capas da página inicial. */
window.iniciarFiltro = () => {
  const botoes = [...document.querySelectorAll('[data-filtro]')];
  const obras = [...document.querySelectorAll('[data-categoria]')];
  const galeria = document.querySelector('.galeria');
  let troca = 0;

  const escolhido = () => {
    const pedido = location.hash.slice(1);
    return botoes.some(b => b.dataset.filtro === pedido) ? pedido : 'todos';
  };
  const marcar = atual => botoes.forEach(b => b.setAttribute('aria-pressed', b.dataset.filtro === atual));
  const mostrar = atual => {
    let ordem = 0;
    obras.forEach(o => {
      o.hidden = atual !== 'todos' && o.dataset.categoria !== atual;
      // reinicia a entrada, uma obra depois da outra
      o.style.animation = 'none';
      if (o.hidden) return;
      o.offsetWidth;
      o.style.animation = '';
      o.style.setProperty('--atraso', `${ordem++ * .14}s`);
    });
    galeria.classList.remove('saindo');
  };
  // a galeria se apaga, troca e volta
  const filtrar = () => {
    const atual = escolhido();
    marcar(atual);
    galeria.classList.add('saindo');
    clearTimeout(troca);
    troca = setTimeout(() => mostrar(atual), 350);
  };

  botoes.forEach(b => b.addEventListener('click', () => {
    if (b.dataset.filtro === escolhido()) return;
    history.replaceState(null, '', b.dataset.filtro === 'todos' ? location.pathname : `#${b.dataset.filtro}`);
    filtrar();
  }));
  // o título é um atalho para "todos", sem recarregar a página
  document.querySelector('[data-todos]')?.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    botoes.find(b => b.dataset.filtro === 'todos').click();
  });
  addEventListener('hashchange', filtrar);
  marcar(escolhido());
  mostrar(escolhido());
};
