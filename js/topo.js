/* Ao abrir ou atualizar, a página começa no topo. A exceção é o contato: quem atualiza ali continua ali.
   Links para uma seção, clicados dentro do site, seguem levando até ela. Vai no <head>, sem "defer". */
(() => {
  history.scrollRestoration = 'manual';
  const tipo = performance.getEntriesByType('navigation')[0]?.type;
  const chave = `no-contato:${location.pathname}`;
  const atualizou = tipo === 'reload';
  let noContato = false;
  try { noContato = atualizou && sessionStorage.getItem(chave) === '1'; } catch {}
  noContato ||= atualizou && location.hash === '#contato';

  // atualização, ou endereço aberto direto (sem vir de outra página): a âncora antiga é descartada.
  // Na galeria de projetos o que vem depois do # é o filtro, e fica.
  const galeria = /\/projetos(\/(index(\.html)?)?)?$/.test(location.pathname);
  const direto = atualizou || (tipo === 'navigate' && !document.referrer);
  if (direto && location.hash && location.hash !== '#contato' && !galeria) {
    history.replaceState(history.state, '', location.pathname + location.search);
  }

  addEventListener('load', () => {
    const contato = document.getElementById('contato');
    if (noContato && contato) contato.scrollIntoView({ behavior: 'instant' });
    else if (direto && location.hash !== '#contato') scrollTo({ top: 0, behavior: 'instant' });
  });

  addEventListener('pagehide', () => {
    const contato = document.getElementById('contato');
    try { sessionStorage.setItem(chave, contato && contato.getBoundingClientRect().top < innerHeight / 2 ? '1' : '0'); } catch {}
  });
})();
