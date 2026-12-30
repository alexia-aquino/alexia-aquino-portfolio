# Portfólio — Alexia Aquino

Site estático em HTML, CSS e JavaScript puros, sem instalação nem etapa de build.

## Como abrir

Na pasta do projeto:

    python -m http.server 5510

Depois acesse http://localhost:5510.

## Estrutura

    index.html            página inicial
    sobre.html            trajetória
    projetos/
      index.html          galeria, com filtro por área
      projeto.html        página de um projeto (?p=id)
    css/styles.css        estilos de todo o site
    js/
      flores-hero.js      animação das flores e brilho no cursor
      alinha-flores.js    tamanho e posição das flores em relação ao nome
      revela-cards.js     entrada do título e das capas
      revela-sobre.js     entradas da seção "sobre mim"
      filtro.js           filtro da galeria
      transicao.js        troca de página esmaecida
      linha-tempo.js      linha do tempo de "minha experiência"
      contato.js          envio do formulário de contato
      barra.js            barra de rolagem personalizada
      ferramentas.js      "ver mais" de software e habilidades
      alinha-colunas.js   alinha o fim das duas colunas no computador
      rolagem.js          rolagem suave e seções que deslizam
    fonts/                Fira Code, Mea Culpa e Work Sans (declaradas no início do styles.css)
    assets/img/
      marca/              logos e favicon
      capas/              imagens dos projetos
      fotos/              retratos
      fundos/             texturas
    arquivo/              materiais guardados que o site não usa (não publicar)

## Convenções

- Nomes em minúsculas, sem acentos nem espaços, com hífen: `capa-ux.webp`.
- Caminhos relativos ao arquivo que os usa (em `projetos/`, comece com `../`).
- Ao alterar um CSS ou JS, aumente o `?v=` no HTML para o navegador não usar a versão antiga.

## Galeria de eventos

Os cards e os pop-ups da página "sobre mim" são montados por `js/galeria.js` a partir de `data/eventos.json`.
Para acrescentar um evento, copie um item do arquivo e preencha: `ano`, `ordem` (data de início `aaaa-mm-dd`, define a ordem do mais novo ao mais antigo), `tipo`, `instituicao`, `titulo`, `resumo` (curadoria e sua atuação entram aqui), `data`, `local`, `imagem` (16:9) e `alt`.
Sem `data` (`""`), a ficha mostra o ano. A página precisa ser servida por um servidor (não funciona abrindo o arquivo direto).
