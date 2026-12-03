(function () {
  var routes = {
    '01-login.html': '/login',
    '02-esqueci-senha.html': '/esqueci-senha',
    '03-nova-senha.html': '/nova-senha',
    '04-inicio.html': '/inicio',
    '05-acervo.html': '/acervo',
    '06-minha-lista.html': '/minha-lista',
    '07-continuar-lendo.html': '/continuar-lendo',
    '08-detalhes-livro.html': '/acervo',
    '09-leitura.html': '/acervo',
    '10-meu-perfil.html': '/meu-perfil',
    '11-configuracoes.html': '/configuracoes',
    '12-preferencias-leitura.html': '/preferencias-leitura',
    '13-melhores-avaliados.html': '/melhores-avaliados',
    'index.html': '/inicio'
  };
  var link = document.createElement('a');
  link.href = routes[location.pathname.split('/').pop()] || '/inicio';
  link.textContent = 'Abrir versão React';
  link.setAttribute('aria-label', 'Abrir esta página na versão React');
  link.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:9999;padding:12px 18px;border-radius:24px;background:#53613f;color:#fff;font:600 14px Arial,sans-serif;text-decoration:none;box-shadow:0 3px 14px #0004';
  document.body.appendChild(link);
}());
