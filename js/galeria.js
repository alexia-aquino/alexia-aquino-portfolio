// galeria: monta os cards a partir de data/eventos.json e abre todos no mesmo modelo de pop-up.
// Para acrescentar um evento, basta um novo item no JSON (campo da ficha vazio não aparece).
(async () => {
  const lista = document.querySelector('.eventos-lista');
  const popup = document.getElementById('popup-evento');
  if (!lista || !popup) return;

  let eventos;
  try {
    const resposta = await fetch('data/eventos.json', { cache: 'no-cache' });
    if (!resposta.ok) throw new Error(resposta.status);
    eventos = await resposta.json();
  } catch (erro) {
    console.error('Não foi possível carregar a galeria:', erro);
    lista.closest('.eventos').hidden = true;
    return;
  }

  // textContent: o que vier do JSON é sempre texto, nunca código
  const criar = (tag, classe, texto) => {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto) el.textContent = texto;
    return el;
  };
  const $ = (seletor) => popup.querySelector(seletor);

  const abrir = (evento) => {
    $('img').src = evento.imagem;
    $('img').alt = evento.alt;
    $('.popup-titulo').textContent = evento.titulo;
    $('.popup-resumo').textContent = evento.resumo;
    popup.querySelectorAll('[data-campo]').forEach((linha) => {
      // sem a data completa, a ficha mostra o ano
      const valor = evento[linha.dataset.campo] || (linha.dataset.campo === 'data' ? String(evento.ano) : '');
      linha.querySelector('dd').textContent = valor;
      linha.hidden = !valor;
    });
    popup.showModal();
    popup.scrollTop = 0;
  };

  // mais recentes primeiro, em qualquer ordem que estejam no arquivo
  const quando = (e) => String(e.ordem || e.ano);
  eventos.sort((a, b) => quando(b).localeCompare(quando(a))).forEach((evento) => {
    const card = criar('li');
    const foto = criar('div', 'evento-foto');
    const img = criar('img');
    Object.assign(img, { src: evento.imagem, alt: evento.alt, loading: 'lazy' });
    foto.append(img);
    const botao = criar('button', 'evento-mais', `Ver detalhes: ${evento.titulo}`);
    botao.type = 'button';
    botao.setAttribute('aria-haspopup', 'dialog');
    botao.addEventListener('click', () => abrir(evento));
    card.append(foto, criar('p', 'evento-ano', String(evento.ano)), criar('h3', 'evento-nome', evento.titulo),
      criar('p', 'evento-local', `${evento.instituicao} · ${evento.tipo}`), botao);
    lista.append(card);
  });

  $('.popup-fechar').addEventListener('click', () => popup.close());
  // clique no fundo escurecido também fecha (o Esc o navegador já trata)
  popup.addEventListener('click', (e) => {
    const r = popup.getBoundingClientRect();
    if (e.target === popup && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) popup.close();
  });
})();
