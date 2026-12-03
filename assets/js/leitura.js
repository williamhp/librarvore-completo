/* Librárvore - Tela de leitura (09-leitura.html)
   - passa entre as páginas do livro (botões Anterior/Próximo e setas do teclado)
   - atualiza indicador de página/capítulo e barra de progresso
   - botão "Baixar livro (.txt)"

   BACK-END: cada página do livro é uma <section class="us-pagina-livro"> com
   data-capitulo, data-numero (nº da página) e data-pct (% lido). Os valores atuais são EXEMPLOS.
   Download: se o botão tiver data-download-url="..." o arquivo vem do servidor;
   sem esse atributo, este script gera um .txt de demonstração com o texto da tela. */
(function () {
  'use strict';

  var raiz = document.querySelector('[data-leitura]');
  if (!raiz) return;

  var paginas = Array.prototype.slice.call(raiz.querySelectorAll('.us-pagina-livro'));
  var anterior = document.querySelector('[data-leitura-anterior]');
  var proximo = document.querySelector('[data-leitura-proximo]');
  var texto = document.querySelector('[data-leitura-texto]');
  var barra = document.querySelector('[data-leitura-barra]');
  var numero = document.querySelector('[data-leitura-numero]');
  var total = Number(raiz.getAttribute('data-total-paginas')) || 240;
  var totalCap = Number(raiz.getAttribute('data-total-capitulos')) || 12;
  var atual = 0;

  function mostrar(i) {
    if (i < 0 || i >= paginas.length) return;
    atual = i;
    paginas.forEach(function (p, k) { p.hidden = k !== i; });
    var p = paginas[i];
    var pct = Number(p.getAttribute('data-pct')) || 0;
    var n = p.getAttribute('data-numero');
    texto.textContent = 'Capítulo ' + p.getAttribute('data-capitulo') + ' de ' + totalCap + '  ·  Página ' + n + ' de ' + total + '  ·  ' + pct + '% lido (exemplo)';
    numero.textContent = 'Página ' + n + ' de ' + total + ' (exemplo)';
    barra.style.width = pct + '%';
    barra.parentNode.setAttribute('aria-valuenow', pct);
    anterior.disabled = i === 0;
    proximo.disabled = i === paginas.length - 1;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  anterior.addEventListener('click', function () { mostrar(atual - 1); });
  proximo.addEventListener('click', function () { mostrar(atual + 1); });
  document.addEventListener('keydown', function (e) {
    if (e.target.matches && e.target.matches('input, textarea, select')) return;
    if (e.key === 'ArrowLeft') mostrar(atual - 1);
    if (e.key === 'ArrowRight') mostrar(atual + 1);
  });

  // ----- download -----
  var aviso = document.querySelector('[data-aviso-download]');
  var avisoTimer;
  function avisar(nome) {
    if (!aviso) return;
    aviso.querySelector('[data-aviso-texto]').textContent = 'Download iniciado: ' + nome;
    aviso.classList.add('is-visivel');
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(function () { aviso.classList.remove('is-visivel'); }, 2500);
  }
  document.querySelectorAll('[data-acao="baixar-livro"]').forEach(function (b) {
    b.addEventListener('click', function () {
      var url = b.getAttribute('data-download-url');
      var nome = (b.getAttribute('data-download-nome') || 'nome-do-livro') + '.txt';
      var a = document.createElement('a');
      if (url) { a.href = url; }
      else {
        var linhas = [raiz.getAttribute('data-titulo') || 'Nome do Livro', raiz.getAttribute('data-autor') || 'Escritor do livro', 'ISBN ' + (raiz.getAttribute('data-isbn') || ''), '', '(texto de demonstração)', ''];
        paginas.forEach(function (p) { linhas.push(p.innerText.trim(), ''); });
        a.href = URL.createObjectURL(new Blob([linhas.join('\n')], { type: 'text/plain;charset=utf-8' }));
      }
      a.download = nome;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      avisar(nome);
    });
  });

  mostrar(0);
})();
