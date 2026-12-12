(function () {
  const tools = document.querySelector('.map-tools'); if (!tools) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'map-lbl map-hide'; b.id = 'map-toggle';
  const f = document.createElement('button'); f.type = 'button'; f.className = 'map-lbl map-full-btn'; f.id = 'map-full';
  tools.insertBefore(f, tools.firstChild);
  tools.insertBefore(b, tools.firstChild);
  let hidden = false; try { hidden = localStorage.getItem('tripMapHidden') === '1'; } catch (e) {}
  let full = false;
  function refit() {
    requestAnimationFrame(() => { try { map.invalidateSize(); const d = curDay; curDay = null; showDay(d, { instant: true }); } catch (e) {} });
  }
  function paint() {
    document.body.classList.toggle('map-hidden', hidden && !full);
    document.body.classList.toggle('map-full', full);
    b.textContent = hidden ? '显示地图' : '隐藏地图';
    b.setAttribute('aria-pressed', String(hidden));
    b.hidden = full;
    f.textContent = full ? '退出全屏' : '全屏地图';
    f.setAttribute('aria-pressed', String(full));
  }
  b.addEventListener('click', () => {
    hidden = !hidden; try { localStorage.setItem('tripMapHidden', hidden ? '1' : '0'); } catch (e) {}
    paint();
    if (!hidden) refit();
  });
  f.addEventListener('click', () => {
    full = !full;
    if (full && hidden) { hidden = false; try { localStorage.setItem('tripMapHidden', '0'); } catch (e) {} }
    paint(); refit();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && full) { full = false; paint(); refit(); } });
  paint();
})();
