/* Librárvore - Recuperação de senha (02-esqueci-senha.html e 03-nova-senha.html)
   Estados de 02: preenchimento -> (e-mail inválido) -> confirmação.

   BACK-END: os formulários têm o atributo data-demo, que impede o envio real e apenas
   demonstra os estados da interface. Para integrar: remova data-demo, defina action/method
   e deixe o servidor responder. A confirmação deve aparecer SEMPRE que o formato for válido
   (sem revelar se o e-mail existe). Para a validação de formato, este script já cobre. */
(function () {
  'use strict';

  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  var f1 = document.getElementById('form-esqueci');
  if (f1) {
    var campo = f1.querySelector('[data-campo]');
    var input = f1.querySelector('input[type="email"]');
    var erro = document.getElementById('lg-erro-email');
    function mostrarErro(sim) {
      campo.classList.toggle('lg-campo--erro', sim);
      erro.hidden = !sim;
      input.setAttribute('aria-invalid', sim ? 'true' : 'false');
    }
    input.addEventListener('input', function () { if (!erro.hidden) mostrarErro(!EMAIL.test(input.value.trim())); });
    f1.addEventListener('submit', function (e) {
      var ok = EMAIL.test(input.value.trim());
      if (!ok) { e.preventDefault(); mostrarErro(true); input.focus(); return; }
      mostrarErro(false);
      if (f1.hasAttribute('data-demo')) {
        e.preventDefault();
        document.querySelector('[data-estado="preenchimento"]').hidden = true;
        document.querySelector('[data-estado="confirmacao"]').hidden = false;
      }
    });
    var reenviar = document.querySelector('[data-acao="reenviar"]');
    if (reenviar) reenviar.addEventListener('click', function () { reenviar.textContent = 'Link reenviado (exemplo)'; });
  }

  var f2 = document.getElementById('form-nova-senha');
  if (f2 && f2.hasAttribute('data-demo')) {
    f2.addEventListener('submit', function (e) { e.preventDefault(); window.location.href = '01-login.html'; });
  }
})();
