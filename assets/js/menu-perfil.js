/* Librárvore - Menu do perfil do usuário
   Abre/fecha o painel ao clicar na foto, fora do painel ou com a tecla Esc.
   A animação (opacidade + deslize) é feita no CSS (.us-perfil-menu.is-aberto).
   Markup esperado: veja partials/cabecalho.html (data-perfil-menu / data-perfil-botao). */
(function () {
  'use strict';

  var menus = document.querySelectorAll('[data-perfil-menu]');
  if (!menus.length) return;

  function alternar(menu, abrir) {
    var botao = menu.querySelector('[data-perfil-botao]');
    menu.classList.toggle('is-aberto', abrir);
    botao.setAttribute('aria-expanded', abrir ? 'true' : 'false');
  }

  menus.forEach(function (menu) {
    var botao = menu.querySelector('[data-perfil-botao]');
    botao.addEventListener('click', function (e) {
      e.stopPropagation();
      alternar(menu, !menu.classList.contains('is-aberto'));
    });
    document.addEventListener('click', function (e) {
      if (!menu.contains(e.target)) alternar(menu, false);   // clique fora fecha
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-aberto')) { alternar(menu, false); botao.focus(); }
    });
  });
})();
