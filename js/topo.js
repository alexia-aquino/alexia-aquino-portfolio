/* Ao abrir ou atualizar, a página começa no topo. A exceção é o contato: quem atualiza ali continua ali
   (menos com as colunas empilhadas, em que atualizar sempre sobe ao topo).
   Links para uma seção, clicados dentro do site, seguem levando até ela. Vai no <head>, sem "defer". */
(() => {
  history.scrollRestoration = 'manual';
  const tipo = performance.getEntriesByType('navigation')[0]?.type;
  const chave = `no-contato:${location.pathname}`;
  const atualizou = tipo === 'reload';
  let noContato = false;
  try { noContato = atualizou && sessionStorage.getItem(chave) === '1'; } catch {}
  noContato ||= atualizou && location.hash === '#contato';
  const empilhado = matchMedia('(max-width: 800px), (orientation: portrait)').matches; // a mesma condição do styles.css
  const sempreTopo = empilhado && atualizou;
  if (sempreTopo) noContato = false;

  // atualização, ou endereço aberto direto (sem vir de outra página): a âncora antiga é descartada.
  // Na galeria de projetos o que vem depois do # é o filtro, e fica.
  const galeria = /\/projetos(\/(index(\.html)?)?)?$/.test(location.pathname);
  const direto = atualizou || (tipo === 'navigate' && !document.referrer);
  if (direto && location.hash && (sempreTopo || location.hash !== '#contato') && !galeria) {
    history.replaceState(history.state, '', location.pathname + location.search);
  }

  addEventListener('load', () => {
    const contato = document.getElementById('contato');
    if (noContato && contato) contato.scrollIntoView({ behavior: 'instant' });
    else if (direto && (sempreTopo || location.hash !== '#contato')) {
      // o Safari do celular às vezes devolve a posição antiga depois do load: repete, até a pessoa tocar na tela
      let tocou = false;
      addEventListener('touchstart', () => { tocou = true; }, { once: true, passive: true });
      const subir = () => { if (!tocou) scrollTo({ top: 0, behavior: 'instant' }); };
      subir();
      if (empilhado) [100, 400].forEach(ms => setTimeout(subir, ms));
    }
  });

  addEventListener('pagehide', () => {
    const contato = document.getElementById('contato');
    try { sessionStorage.setItem(chave, contato && contato.getBoundingClientRect().top < innerHeight / 2 ? '1' : '0'); } catch {}
  });
})();
