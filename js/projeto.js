/* Monta a página de um projeto (projeto.html?p=nome) a partir de data/projetos.json. */
(async () => {
  const { criar, desenhar } = window.Conteudo;
  const caixa = document.querySelector('.projeto');
  const dados = await (await fetch('../data/projetos.json', { cache: 'no-cache' })).json();
  const visiveis = window.Conteudo.recentes(dados.projetos);
  const posicao = visiveis.findIndex(p => p.id === new URLSearchParams(location.search).get('p'));
  const projeto = visiveis[posicao];
  if (!projeto) { location.replace('index.html'); return; }

  const categoria = dados.categorias.find(c => c.id === projeto.categoria);
  document.title = `${projeto.titulo} · Alexia Aquino`;
  document.querySelector('.titulo-chamada').textContent = categoria?.area || categoria?.nome || '';
  document.querySelector('.titulo-destaque').textContent = projeto.titulo;

  const fim = criar('nav', 'projeto-fim');
  fim.setAttribute('aria-label', 'Outros projetos');
  const voltar = criar('a', 'sobre-botao', '← voltar à galeria');
  voltar.href = `index.html#${projeto.categoria}`;
  fim.append(voltar);
  if (visiveis.length > 1) {
    const seguinte = visiveis[(posicao + 1) % visiveis.length];
    const link = criar('a', 'sobre-botao', `${seguinte.titulo} →`);
    link.href = `projeto.html?p=${encodeURIComponent(seguinte.id)}`;
    fim.append(link);
  }
  caixa.replaceChildren(...desenhar(projeto, src => `../${src}`), fim);
})();
