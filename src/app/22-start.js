/* ---------- start ---------- */
const hot = window.claude?.hot,
  go = (d) => {
    if (d?.cur) {
      cur = d.cur;
      if (d.note != null) {
        $('note').value = $('jnote').value = d.note;
        noteT = setTimeout(function w() {
          ready() ? saveNote() : (noteT = setTimeout(w, 800));
        }, 800);
      }
    }
    route();
    requestAnimationFrame(loop);
    openScene();
    boot();
  };
hot?.snapshot?.(() => ({ cur, note: noteT ? $(view === 'page' ? 'jnote' : 'note').value : null }));
hot?.ready ? hot.ready(go) : go(hot?.data);
setInterval(tickDay, 60000);

/* If something breaks, say so once and point at the backup. The days themselves are untouched. */
let told = false;
addEventListener('error', (e) => {
  if (told || !e.error) return;
  told = true;
  warn('Something on this page stopped working. Your days are safe. Reload to carry on.');
});
