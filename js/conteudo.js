/* Desenha a ficha e os blocos de um projeto. Usado pelo site e pela prévia do editor. */
window.Conteudo = (() => {
  const criar = (tag, classe, texto) => {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto) el.textContent = texto;
    return el;
  };

  // só passa a formatação que o editor oferece; o resto vira texto comum
  const PERMITIDAS = { B: 'strong', STRONG: 'strong', I: 'em', EM: 'em', U: 'u', A: 'a', UL: 'ul', OL: 'ol', LI: 'li', P: 'p', DIV: 'p', BR: 'br' };
  const ALINHAMENTOS = ['left', 'center', 'right', 'justify'];
  const limpar = (origem, destino) => {
    for (const no of origem.childNodes) {
      if (no.nodeType === 3) destino.append(no.textContent);
      if (no.nodeType !== 1 || ['SCRIPT', 'STYLE'].includes(no.tagName)) continue;
      const tag = PERMITIDAS[no.tagName];
      if (!tag) { limpar(no, destino); continue; }
      const el = document.createElement(tag);
      const href = no.getAttribute('href') || '';
      if (tag === 'a' && /^(https?:|mailto:)/i.test(href)) Object.assign(el, { href, target: '_blank', rel: 'noopener' });
      // o alinhamento de cada parágrafo ou lista é a única aparência que passa
      const alinhado = no.style.textAlign || no.getAttribute('align');
      if (['p', 'ul', 'ol', 'li'].includes(tag) && ALINHAMENTOS.includes(alinhado)) el.style.textAlign = alinhado;
      limpar(no, el);
      destino.append(el);
    }
  };
  const sanear = html => {
    const caixa = document.createElement('div');
    limpar(new DOMParser().parseFromString(html || '', 'text/html').body, caixa);
    // parágrafo dentro de um item de lista deixa a bolinha sozinha na linha de cima: vira texto do item
    caixa.querySelectorAll('li > p').forEach(p => {
      if (p.style.textAlign) p.parentElement.style.textAlign = p.style.textAlign;
      if (p.previousSibling) p.before(document.createElement('br'));
      p.replaceWith(...p.childNodes);
    });
    // o editor grava a lista dentro do parágrafo; ao reler, o navegador separa os dois e o alinhamento fica no parágrafo vazio
    caixa.querySelectorAll('ul, ol').forEach(lista => {
      const antes = lista.previousElementSibling;
      if (!lista.style.textAlign && antes?.tagName === 'P' && !antes.textContent.trim()) lista.style.textAlign = antes.style.textAlign;
    });
    // parágrafo sem nada dentro (nem <br>) é sobra dessa separação: viraria uma linha em branco a mais
    caixa.querySelectorAll('p').forEach(p => { if (!p.firstChild) p.remove(); });
    return caixa.innerHTML;
  };

  // "endereco" transforma o caminho guardado (assets/...) no endereço que a página consegue abrir
  const imagem = (dados, endereco, classe) => {
    const el = criar('img', classe);
    Object.assign(el, { loading: 'lazy', decoding: 'async' }); // só baixa quando a imagem se aproxima da tela
    if (dados.largura) Object.assign(el, { width: dados.largura, height: dados.altura });
    Object.assign(el, { src: endereco(dados.src), alt: dados.alt || '' });
    return el;
  };
  const texto = bloco => {
    const el = criar('div', 'projeto-texto');
    if (bloco.titulo) el.append(criar('h2', '', bloco.titulo));
    if (bloco.descricao) el.append(criar('p', 'projeto-descricao', bloco.descricao));
    const corpo = criar('div');
    corpo.innerHTML = sanear(bloco.html);
    // linhas puladas no editor continuam puladas; só as das pontas saem, para não sobrar margem
    const vazio = p => p?.tagName === 'P' && !p.textContent.trim();
    while (vazio(corpo.firstElementChild)) corpo.firstElementChild.remove();
    while (vazio(corpo.lastElementChild)) corpo.lastElementChild.remove();
    corpo.querySelectorAll('p').forEach(p => {
      if (!vazio(p)) return;
      p.className = 'vazio';
      p.replaceChildren(document.createElement('br'));
    });
    // item em branco é só um espaço: fica sem bolinha
    corpo.querySelectorAll('li').forEach(li => { if (!li.textContent.trim()) li.style.listStyle = 'none'; });
    const primeiro = corpo.querySelector('p');
    if (primeiro?.querySelector('em')?.textContent.trim() === primeiro?.textContent.trim()) primeiro?.classList.add('abertura');
    corpo.style.textAlign = ALINHAMENTOS.includes(bloco.alinhar) ? bloco.alinhar : 'center';
    el.append(corpo);
    return el;
  };
  const desenharBloco = (bloco, endereco) => {
    if (bloco.tipo === 'imagem') return bloco.imagem ? imagem(bloco.imagem, endereco, 'projeto-imagem') : null;
    if (bloco.tipo === 'grade') {
      const el = criar('div', `projeto-dupla colunas-${bloco.colunas === 3 ? 3 : 2}`);
      el.append(...bloco.imagens.map(i => {
        const img = imagem(i, endereco, 'projeto-imagem');
        // x100: somas abaixo de 1 não preencheriam a linha
        if (i.largura && i.altura) img.style.setProperty('--prop', 100 * i.largura / i.altura);
        return img;
      }));
      return el;
    }
    if (bloco.tipo === 'lado') {
      const el = criar('div', `projeto-lado${bloco.lado === 'direita' ? ' invertido' : ''}`);
      if (bloco.imagem) el.append(imagem(bloco.imagem, endereco, 'projeto-imagem'));
      el.append(texto(bloco));
      return el;
    }
    return texto(bloco);
  };

  const agradecimento = () => {
    const el = criar('p', 'projeto-obrigada');
    el.append(criar('strong', '', 'Muito obrigada'), ' por ter chegado até aqui');
    return el;
  };

  const desenhar = (projeto, endereco) => {
    const partes = [];
    if (projeto.capa) partes.push(imagem(projeto.capa, endereco, 'projeto-capa'));
    // ficha: campo vazio não aparece
    const ficha = criar('dl', 'projeto-ficha');
    for (const [chave, rotulo] of [['ano', 'ano'], ['tipo', 'tipo'], ['ferramentas', 'ferramentas'], ['papel', 'meu papel']]) {
      if (!projeto.ficha?.[chave]) continue;
      const campo = criar('div');
      campo.append(criar('dt', '', rotulo), criar('dd', '', projeto.ficha[chave]));
      ficha.append(campo);
    }
    if (ficha.children.length) partes.push(ficha);
    return [...partes, ...projeto.blocos.map(b => desenharBloco(b, endereco)).filter(Boolean),
      agradecimento()];
  };

  // a ordem é a do gerenciador: ele coloca os mais recentes na frente, e dá para arrastar
  const recentes = projetos => projetos.filter(p => !p.oculto);

  return { criar, desenhar, sanear, recentes };
})();
