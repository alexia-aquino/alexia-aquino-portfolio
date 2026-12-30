/* Formulário de contato. O site não tem servidor: ao enviar, abre o programa de e-mail de quem
   visita, com a mensagem pronta. O destino fica em duas partes (data-u e data-d, no index.html), para robôs de spam não o lerem. */
(() => {
  const form = document.querySelector('.contato-form');
  if (!form) return;
  const aviso = form.querySelector('.contato-aviso');

  // avisos de erro no estilo do site, sempre em português, no lugar dos balões do navegador
  form.noValidate = true;
  const campos = [...form.querySelectorAll('input, textarea')];
  const erroDe = campo => {
    const valor = campo.value.trim();
    if (campo.name === 'nome') return valor ? '' : 'Escreva o seu nome.';
    if (campo.name === 'mensagem') return valor ? '' : 'Escreva a sua mensagem.';
    if (!valor) return 'Escreva o seu e-mail.';
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor) ? '' : 'Confira o e-mail: ex. nome@dominio.com';
  };
  const conferir = campo => {
    const erro = erroDe(campo);
    campo.nextElementSibling.textContent = erro;
    campo.setAttribute('aria-invalid', String(Boolean(erro)));
    return !erro;
  };
  for (const campo of campos) {
    const titulo = campo.previousElementSibling, erro = document.createElement('small');
    titulo.id = `rotulo-${campo.name}`;
    erro.id = `erro-${campo.name}`;
    erro.className = 'campo-erro';
    campo.after(erro);
    campo.setAttribute('aria-labelledby', titulo.id);
    campo.setAttribute('aria-describedby', erro.id);
    // o aviso some assim que a pessoa corrige; não aparece enquanto ela ainda não tentou enviar
    campo.addEventListener('input', () => { if (campo.getAttribute('aria-invalid') === 'true') conferir(campo); });
  }

  // se o computador não tiver programa de e-mail, nada abre: o endereço fica à mão para copiar
  const oferecerCopia = destino => {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'contato-copiar';
    botao.textContent = 'copiar e-mail';
    botao.addEventListener('click', () => {
      navigator.clipboard.writeText(destino).then(
        () => { botao.textContent = 'copiado ✓'; },
        () => { botao.textContent = 'selecione e copie o endereço'; });
    });
    aviso.replaceChildren(`Se o e-mail não abrir, escreva para ${destino} `, botao);
  };

  form.addEventListener('submit', evento => {
    evento.preventDefault();
    const invalidos = campos.filter(campo => !conferir(campo));
    if (invalidos.length) {
      aviso.textContent = '';
      invalidos[0].focus();
      return;
    }
    const { u, d } = form.dataset;
    const destino = u && d ? `${u}@${d}` : '';
    if (!destino) {
      aviso.textContent = 'O e-mail de destino ainda não foi configurado.';
      return;
    }
    const dados = new FormData(form);
    const assunto = `Contato pelo portfólio: ${dados.get('nome')}`;
    const corpo = `${dados.get('mensagem')}\n\n${dados.get('nome')}\n${dados.get('email')}`;
    location.href = `mailto:${destino}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
    oferecerCopia(destino);
  });
})();

// o contato ocupa o que sobra da tela acima do rodapé, cuja altura varia com a largura
(() => {
  const rodape = document.querySelector('.rodape');
  if (!rodape) return;
  new ResizeObserver(() => document.documentElement.style.setProperty('--altura-rodape', `${rodape.getBoundingClientRect().height}px`)).observe(rodape);
})();
