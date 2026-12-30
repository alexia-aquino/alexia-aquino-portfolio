/* Completa os links de e-mail. O endereço fica em duas partes (data-u e data-d),
   para os robôs de spam que leem o código não o encontrarem. */
document.querySelectorAll('a[data-u][data-d]').forEach(a => {
  a.href = `${a.getAttribute('href')}${a.dataset.u}@${a.dataset.d}`;
});
