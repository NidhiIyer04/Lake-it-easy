if ('serviceWorker' in navigator && isSecureContext) {
  const base = document.currentScript.src.replace(/offline\.js.*$/, '');
  addEventListener('load', () => navigator.serviceWorker.register(base + 'sw.js').catch(() => {}));
}
