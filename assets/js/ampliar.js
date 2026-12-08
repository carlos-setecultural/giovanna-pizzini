// Clicar numa foto de obra abre ela em tela cheia, sobre fundo escuro, com a
// legenda embaixo. Esc, o × ou um clique fora fecham; as setas do teclado
// passam de uma obra para a outra na mesma página.
//
// Sem JavaScript nada disso existe e a página continua inteira: as fotos
// seguem aparecendo no lugar delas, só não ampliam.
(function () {
  var figuras = [];

  document.querySelectorAll('figure.obra').forEach(function (fig) {
    var img = fig.querySelector('img');
    if (!img || img.closest('a')) return;

    // O que recebe o clique é um botão, não a imagem: assim a foto também
    // abre pelo teclado e o leitor de tela anuncia que ali há uma ação.
    var botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'ampliar';
    botao.setAttribute('aria-label', 'Ver em tela cheia: ' + (img.getAttribute('alt') || 'imagem da obra'));
    img.parentNode.insertBefore(botao, img);
    botao.appendChild(img);

    var legenda = fig.querySelector('figcaption');
    var i = figuras.length;
    figuras.push({ src: img.getAttribute('src'), alt: img.getAttribute('alt') || '', legenda: legenda ? legenda.innerHTML : '', botao: botao });
    botao.addEventListener('click', function () { abre(i); });
  });

  if (!figuras.length) return;

  // ---- o visor ----------------------------------------------------------
  var visor = document.createElement('div');
  visor.className = 'visor';
  visor.setAttribute('role', 'dialog');
  visor.setAttribute('aria-modal', 'true');
  visor.setAttribute('aria-label', 'Imagem em tela cheia');
  visor.hidden = true;
  visor.innerHTML =
    '<button type="button" class="visor__fechar" aria-label="Fechar">' +
      '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
    '</button>' +
    '<button type="button" class="visor__passo visor__passo--antes" aria-label="Imagem anterior">' +
      '<svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true"><path d="M15 4L7 12l8 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    '</button>' +
    '<button type="button" class="visor__passo visor__passo--depois" aria-label="Próxima imagem">' +
      '<svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true"><path d="M9 4l8 8-8 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
    '</button>' +
    '<figure class="visor__quadro">' +
      '<img class="visor__img" src="" alt="">' +
      '<figcaption class="visor__legenda"></figcaption>' +
    '</figure>';
  document.body.appendChild(visor);

  var img = visor.querySelector('.visor__img');
  var legenda = visor.querySelector('.visor__legenda');
  var fechar = visor.querySelector('.visor__fechar');
  var antes = visor.querySelector('.visor__passo--antes');
  var depois = visor.querySelector('.visor__passo--depois');
  var atual = 0;
  var voltarPara = null;

  // Com uma foto só na página, as setas não têm para onde ir.
  if (figuras.length < 2) {
    antes.hidden = true;
    depois.hidden = true;
  }

  function mostra(i) {
    atual = (i + figuras.length) % figuras.length;
    var f = figuras[atual];
    img.setAttribute('src', f.src);
    img.setAttribute('alt', f.alt);
    legenda.innerHTML = f.legenda;
    legenda.hidden = !f.legenda;
  }

  function abre(i) {
    voltarPara = figuras[i].botao;
    mostra(i);
    visor.hidden = false;
    document.body.classList.add('com-visor');
    fechar.focus();
  }

  function fecha() {
    visor.hidden = true;
    document.body.classList.remove('com-visor');
    if (voltarPara) voltarPara.focus(); // o foco volta para a foto de onde saiu
  }

  fechar.addEventListener('click', fecha);
  antes.addEventListener('click', function () { mostra(atual - 1); });
  depois.addEventListener('click', function () { mostra(atual + 1); });

  // Clique no fundo — fora da imagem e dos botões — fecha.
  visor.addEventListener('click', function (e) {
    if (e.target === visor || e.target.classList.contains('visor__quadro')) fecha();
  });

  document.addEventListener('keydown', function (e) {
    if (visor.hidden) return;
    if (e.key === 'Escape') { fecha(); return; }
    if (figuras.length > 1 && e.key === 'ArrowLeft') { mostra(atual - 1); return; }
    if (figuras.length > 1 && e.key === 'ArrowRight') { mostra(atual + 1); return; }
    // Enquanto o visor está aberto, o Tab não escapa para a página atrás.
    if (e.key === 'Tab') {
      var paradas = [fechar, antes, depois].filter(function (b) { return !b.hidden; });
      var pos = paradas.indexOf(document.activeElement);
      var proximo = e.shiftKey ? pos - 1 : pos + 1;
      if (pos === -1) proximo = 0;
      e.preventDefault();
      paradas[(proximo + paradas.length) % paradas.length].focus();
    }
  });
})();
