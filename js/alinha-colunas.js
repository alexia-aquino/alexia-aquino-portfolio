// no computador, o "ver mais…" das habilidades fica na mesma linha do último "principais atividades".
// A diferença entre as colunas muda com a largura da tela, então é medida e repartida no espaçamento.
(() => {
  const resumo = [...document.querySelectorAll('.experiencia .exp-mais summary')].at(-1);
  const itens = [...document.querySelectorAll('.experiencia .linha-tempo > li')].slice(0, -1);
  const formacoes = [...document.querySelectorAll('.educacao .linha-tempo > li')].slice(0, -1);
  if (!resumo || !itens.length || !formacoes.length) return;

  const computador = matchMedia('(min-width: 801px) and (orientation: landscape)');
  // offsetTop ignora os deslocamentos das animações de entrada
  const meio = (e) => { let y = e.offsetHeight / 2; for (; e; e = e.offsetParent) y += e.offsetTop; return y; };

  const alinhar = () => {
    [...itens, ...formacoes].forEach((li) => { li.style.paddingBottom = ''; });
    const botao = document.querySelector('#habilidades .ferramentas-mais');
    if (!botao || !computador.matches) return;

    // mede sempre com tudo fechado, e depois devolve o que a pessoa tinha aberto
    const atividades = [...document.querySelectorAll('.exp-mais[open]')];
    const extras = [...document.querySelectorAll('.educacao .ferramentas-grupo:not([hidden]) ~ .ferramentas-grupo:not([hidden]), #habilidades li:nth-child(n+5):not([hidden])')];
    atividades.forEach((d) => { d.open = false; });
    extras.forEach((e) => { e.hidden = true; });

    const sobra = meio(botao) - meio(resumo); // positiva: a coluna da direita é mais longa
    // o respiro entra entre os itens da coluna mais curta: as margens dos títulos ficam fixas
    const curta = sobra > 0 ? itens : formacoes;
    const base = parseFloat(getComputedStyle(curta[0]).paddingBottom);
    curta.forEach((li) => { li.style.paddingBottom = `${base + Math.abs(sobra) / curta.length}px`; });

    atividades.forEach((d) => { d.open = true; });
    extras.forEach((e) => { e.hidden = false; });
  };

  // só refaz quando a largura muda: abrir um "ver mais" não deve mexer no espaçamento
  let largura = 0;
  const conferir = () => {
    if (innerWidth === largura) return;
    largura = innerWidth;
    alinhar();
    dispatchEvent(new Event('resize')); // a linha do tempo se redesenha com a nova altura
  };
  addEventListener('resize', conferir);
  addEventListener('load', () => { largura = 0; conferir(); });
  document.fonts.ready.then(() => { largura = 0; conferir(); });
})();
