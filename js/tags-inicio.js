/* As capas da página inicial seguem as categorias do gerenciador: nomes e imagens são atualizados,
   categorias novas (com capa) ganham o seu cartão e as excluídas deixam de aparecer. */
(async () => {
  const dados = await (await fetch('data/projetos.json', { cache: 'no-cache' })).json();
  const lista = document.querySelector('.cards');
  const atuais = new Map([...lista.querySelectorAll('a.card')].map(capa => [capa.hash.slice(1), capa]));
  const modelo = lista.firstElementChild;
  const novos = [];
  for (const categoria of dados.categorias) {
    let capa = atuais.get(categoria.id);
    atuais.delete(categoria.id);
    if (!capa) {
      if (!categoria.capa) continue; // sem capa não há cartão
      const item = modelo.cloneNode(true);
      capa = item.querySelector('a.card');
      capa.className = 'card';
      capa.removeAttribute('style');
      capa.setAttribute('href', `projetos/index.html#${categoria.id}`);
      lista.append(item);
      novos.push(capa);
    }
    capa.querySelector('.card-titulo').textContent = categoria.nome;
    capa.querySelector('.card-area').textContent = categoria.area;
    const img = capa.querySelector('img'), nova = categoria.capa;
    if (!nova) continue;
    if (img.getAttribute('src') !== nova.src) {
      Object.assign(img, { src: nova.src, alt: nova.alt, width: nova.largura, height: nova.altura });
    } else img.alt = nova.alt;
  }
  atuais.forEach(capa => capa.closest('li').remove()); // categorias que foram excluídas
  if (novos.length) document.dispatchEvent(new CustomEvent('cartoes-novos', { detail: novos }));
})();
