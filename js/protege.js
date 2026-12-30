/* Dificulta levar as imagens: bloqueia arrastar e o menu do botão direito (ou toque longo) sobre elas.
   Não impede captura de tela nem quem sabe abrir as ferramentas do navegador. */
['dragstart', 'contextmenu'].forEach(tipo => document.addEventListener(tipo, e => {
  if (e.target instanceof Element && e.target.closest('img, svg, canvas, picture')) e.preventDefault();
}));
