(function () {
  const tools = document.querySelector('.map-tools'); if (!tools) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'map-lbl map-hide'; b.id = 'map-toggle';
  tools.insertBefore(b, tools.firstChild);
  let hidden = false; try { hidden = localStorage.getItem('tripMapHidden') === '1'; } catch (e) {}
  function paint() {
    document.body.classList.toggle('map-hidden', hidden);
    b.textContent = hidden ? '显示地图' : '隐藏地图';
    b.setAttribute('aria-pressed', String(hidden));
  }
  b.addEventListener('click', () => {
    hidden = !hidden; try { localStorage.setItem('tripMapHidden', hidden ? '1' : '0'); } catch (e) {}
    paint();
    if (!hidden) requestAnimationFrame(() => { try { map.invalidateSize(); const d = curDay; curDay = null; showDay(d, { instant: true }); } catch (e) {} });
  });
  paint();
})();
