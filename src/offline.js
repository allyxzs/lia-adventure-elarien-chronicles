'use strict';
(() => {
  const download = $('download'),
    hint = $('offline-hint');
  if (!isSecureContext || !('serviceWorker' in navigator)) {
    download.hidden = true;
    hint.textContent =
      ptBR.offline_para_preparar_o_modo_offline;
    return;
  }
  const installed = () => {
    download.disabled = true;
    download.textContent = ptBR.offline_disponivel_offline;
    hint.textContent =
      ptBR.offline_voce_ja_pode_jogar_sem;
  };
  if (navigator.serviceWorker.controller?.scriptURL === new URL('sw.js', location.href).href) installed();
  download.onclick = async () => {
    download.disabled = true;
    download.textContent = ptBR.offline_baixando_a_aventura;
    try {
      const reg = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
      const worker = reg.installing || reg.waiting || reg.active;
      const check = () => {
        if (worker.state === 'redundant') {
          download.disabled = false;
          download.textContent = ptBR.offline_falha_ao_baixar_tentar_novamente;
        } else if (worker.state === 'activated') installed();
        else if (worker.state === 'installed' && reg.active)
          hint.textContent = ptBR.offline_feche_as_outras_abas_do;
      };
      worker.addEventListener('statechange', check);
      check();
    } catch {
      download.disabled = false;
      download.textContent = ptBR.offline_verifique_a_conexao_e_tente;
    }
  };
})();
