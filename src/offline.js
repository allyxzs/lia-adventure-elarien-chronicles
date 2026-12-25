'use strict';
(() => {
  const download = $('download'),
    hint = $('offline-hint');
  if (!isSecureContext || !('serviceWorker' in navigator)) {
    download.hidden = true;
    hint.textContent =
      'Para preparar o modo offline, abra o jogo por HTTPS ou em localhost num navegador compatível.';
    return;
  }
  const installed = () => {
    download.disabled = true;
    download.textContent = 'Disponível offline ✓';
    hint.textContent =
      'Você já pode jogar sem rede. Para instalar, use o menu do navegador ou Adicionar à Tela de Início.';
  };
  if (navigator.serviceWorker.controller?.scriptURL === new URL('sw.js', location.href).href) installed();
  download.onclick = async () => {
    download.disabled = true;
    download.textContent = 'Baixando jogo e galeria…';
    try {
      const reg = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
      const worker = reg.installing || reg.waiting || reg.active;
      const check = () => {
        if (worker.state === 'redundant') {
          download.disabled = false;
          download.textContent = 'Falha ao baixar • Tentar novamente';
        } else if (worker.state === 'activated') installed();
        else if (worker.state === 'installed' && reg.active)
          hint.textContent = 'Feche as outras abas do jogo para atualizar.';
      };
      worker.addEventListener('statechange', check);
      check();
    } catch {
      download.disabled = false;
      download.textContent = 'Verifique a conexão e tente novamente';
    }
  };
})();
