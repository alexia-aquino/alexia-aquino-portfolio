/* Troca de página esmaecida (a regra @view-transition está no CSS). O navegador pode desistir do
   efeito (ao recarregar, ou se a outra página não o tiver); a troca acontece do mesmo jeito, e aqui
   esse aviso é só recolhido. Carregar no <head>, sem defer, para ouvir antes da primeira pintura. */
for (const evento of ['pageswap', 'pagereveal']) {
  addEventListener(evento, ({ viewTransition }) => {
    if (!viewTransition) return;
    for (const promessa of ['ready', 'finished', 'updateCallbackDone']) viewTransition[promessa]?.catch(() => {});
  });
}
