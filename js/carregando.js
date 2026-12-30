/* Loading de entrada: a logo se preenche de branco sobre o grafite e, quando o site abre, voa até
   o lugar dela no cabeçalho. Aparece uma vez por visita; as animações de abertura esperam por ele.
   Vai no <head>, sem "defer". */
(() => {
  const empilhado = matchMedia('(max-width: 800px), (orientation: portrait)').matches; // no celular tudo corre mais depressa
  const PREENCHE = empilhado ? 1500 : 1900, MAXIMO = 4500, VOO = empilhado ? 1000 : 1200;  // em milissegundos
  try {
    if (sessionStorage.getItem('ja-carregou')) return;
    sessionStorage.setItem('ja-carregou', '1');
  } catch {}

  const raiz = document.documentElement;
  raiz.classList.add('com-loading', 'carregando');

  // o mesmo caminho deste script serve à página inicial e às páginas em /projetos
  const logo = new URL('../assets/img/marca/logo-branco.webp', document.currentScript.src).href;
  const carga = document.createElement('div');
  carga.className = 'carga';
  carga.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 2; i++) {             // a de baixo é o contorno apagado; a de cima preenche
    const img = new Image();
    img.src = logo; img.alt = '';
    carga.append(img);
  }
  raiz.append(carga);

  // o preenchimento só começa com a imagem pronta: antes disso ele correria sem ninguém ver
  let pronta = 0;
  const desenhada = Promise.all([...carga.children].map(img => img.decode().catch(() => {}))).then(() => {
    pronta = performance.now();
    carga.classList.add('pronta');
  });

  // sobe em linha reta até a logo do cabeçalho, acelerando e freando com suavidade
  // (anima mesmo com "movimento reduzido" no sistema, como as flores da abertura)
  function voar(destino) {
    if (!destino?.width || destino.bottom <= 0 || destino.top >= innerHeight) {
      carga.style.opacity = '0';           // sem logo à vista: só esmaece
      return;
    }
    const de = carga.getBoundingClientRect();
    const x = destino.left + destino.width / 2 - (de.left + de.width / 2);
    const y = destino.top + destino.height / 2 - (de.top + de.height / 2);
    const escala = destino.width / de.width;
    const quadros = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      const p = t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;   // suave na saída e na chegada
      quadros.push({ transform: `translate(${x * p}px, ${y * p}px) scale(${1 + (escala - 1) * p})` });
    }
    carga.animate(quadros, { duration: VOO, easing: 'linear', fill: 'forwards' });
  }

  let saiu = false;
  function sair() {
    if (saiu) return;
    saiu = true;
    const destino = document.querySelector('.nav-logo img')?.getBoundingClientRect();
    raiz.classList.add('carregado');       // o fundo começa a esmaecer
    raiz.classList.remove('carregando');   // solta as animações
    voar(destino);
    dispatchEvent(new Event('carregado'));
    setTimeout(() => { raiz.classList.remove('carregado'); carga.remove(); }, VOO);
  }
  addEventListener('load', () => {
    Promise.all([document.fonts.ready, desenhada])
      .then(() => setTimeout(sair, Math.max(0, PREENCHE - (performance.now() - pronta))));
  });
  setTimeout(sair, MAXIMO);  // rede lenta: não prende a pessoa
})();
