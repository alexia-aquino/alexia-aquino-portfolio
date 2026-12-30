/* Monta os filtros e a galeria de projetos a partir de data/projetos.json. */
(async () => {
  const { criar } = window.Conteudo;
  const dados = await (await fetch('../data/projetos.json', { cache: 'no-cache' })).json();

  const atalhos = document.querySelector('.proj-atalhos');
  atalhos.replaceChildren(...[{ id: 'todos', nome: 'todos' }, ...dados.categorias].map(c => {
    const botao = criar('button', '', c.nome.toLowerCase());
    Object.assign(botao, { type: 'button' });
    botao.dataset.filtro = c.id;
    const item = criar('li');
    item.append(botao);
    return item;
  }));

  document.querySelector('.galeria').replaceChildren(...window.Conteudo.recentes(dados.projetos).map(p => {
    const categoria = dados.categorias.find(c => c.id === p.categoria);
    const link = criar('a', 'obra');
    link.href = `projeto.html?p=${encodeURIComponent(p.id)}`;
    const quadro = criar('span', 'card');
    if (p.capa) {
      const img = criar('img');
      Object.assign(img, { loading: 'lazy', decoding: 'async', src: `../${p.capa.src}`, alt: '' });
      quadro.append(img);
    }
    link.append(quadro, criar('span', 'obra-titulo', p.titulo),
      criar('span', 'obra-area', [categoria?.nome, categoria?.area].filter(Boolean).join(' · ')));
    const item = criar('li');
    item.dataset.categoria = p.categoria;
    item.append(link);
    return item;
  }));

  window.iniciarFiltro();
})();
