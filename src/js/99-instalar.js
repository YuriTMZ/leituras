
{
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  const box = document.getElementById('inst'), b = document.getElementById('inst-b'); let ask = null;
  const app = matchMedia('(display-mode:standalone)').matches || navigator.standalone;
  if (!app && /iPhone|iPad/.test(navigator.userAgent)) { box.hidden = false; b.hidden = true; document.getElementById('inst-t').textContent = 'No Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.'; }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; box.hidden = false; });
  b.addEventListener('click', async () => { if (!ask) return; ask.prompt(); await ask.userChoice; ask = null; box.hidden = true; });
  addEventListener('appinstalled', () => box.hidden = true);
}
