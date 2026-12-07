(function () {
  const D = __DICT__;
  const CJK = /[㐀-鿿]/;
  const PH = [['OpenStreetMap 贡献者', 'OpenStreetMap contributors'], ['贡献者', 'contributors'], ['及数据提供方', 'and data providers'],
    ['卫星图', 'Satellite'], ['底图', 'Base map'], ['数据', 'Data'], ['路线', 'Routes'], ['海岸', 'Coastline']];
  const dur = s => s.replace(/(\d+) 小时 (\d+) 分(?:钟)?/g, '$1 h $2 min').replace(/([\d.–-]+) 小时/g, '$1 h')
    .replace(/([\d–-]+) 分钟/g, '$1 min').replace(/([\d,]+) 公里/g, '$1 km');
  function core(s) {
    if (D[s] != null) return D[s];
    let m;
    if ((m = s.match(/^([\s\S]*?)第 (\d+) 张照片：([\s\S]*)$/))) return tr(m[1]) + ' photo ' + m[2] + ': ' + tr(m[3]);
    if (s.includes(' · ')) return s.split(' · ').map(tr).join(' · ');
    if ((m = s.match(/^🚗 开车 约 (.*)$/))) return '🚗 Drive ~' + dur(m[1]);
    if ((m = s.match(/^约 (.*)$/))) return '~' + dur(m[1]);
    let r = dur(s);
    if (!CJK.test(r)) return r;
    for (const [a, b] of PH) r = r.split(a).join(b);
    return r;
  }
  function tr(s) {
    const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!m[2] || (!CJK.test(m[2]) && D[m[2]] == null)) return s;
    return m[1] + core(m[2]) + m[3];
  }
  window.__tripTr = tr;

  let lang = 'zh';
  try { if (localStorage.getItem('tripLang') === 'en') lang = 'en'; } catch (e) {}
  const origText = new Map(), origAttr = new Map(), ATTRS = ['alt', 'title', 'aria-label'];
  const skip = n => { const el = n.nodeType === 1 ? n : n.parentElement; return !el || el.closest('script,style,[data-notr]'); };
  function doText(n) {
    if (skip(n)) return;
    const v = n.nodeValue;
    if (CJK.test(v) || D[v.trim()] != null) origText.set(n, v);
    const z = origText.get(n); if (z == null) return;
    const want = lang === 'en' ? tr(z) : z;
    if (n.nodeValue !== want) n.nodeValue = want;
  }
  function doEl(el) {
    if (skip(el)) return;
    for (const a of ATTRS) {
      const v = el.getAttribute(a); if (v == null) continue;
      let rec = origAttr.get(el); if (CJK.test(v)) { if (!rec) origAttr.set(el, rec = {}); rec[a] = v; }
      const z = rec && rec[a]; if (z == null) continue;
      const want = lang === 'en' ? tr(z) : z;
      if (v !== want) el.setAttribute(a, want);
    }
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    doEl(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n; while ((n = w.nextNode())) n.nodeType === 3 ? doText(n) : doEl(n);
  }
  const btns = [];
  function paint() {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    for (const b of btns) { b.textContent = lang === 'en' ? '中文' : 'EN'; b.setAttribute('aria-label', lang === 'en' ? '切换到中文' : 'Switch to English'); }
  }
  function apply() {
    walk(document.documentElement);
    paint();
    try { if (typeof placeLabels === 'function') placeLabels(); } catch (e) {}
  }
  function setLang(l) { lang = l; try { localStorage.setItem('tripLang', l); } catch (e) {} apply(); }
  function makeBtn(cls) {
    const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.dataset.notr = '';
    b.addEventListener('click', () => setLang(lang === 'en' ? 'zh' : 'en')); btns.push(b); return b;
  }
  document.querySelector('.hero')?.appendChild(makeBtn('lang-toggle'));
  document.querySelector('.map-tools')?.appendChild(makeBtn('map-lbl lang-mini'));
  new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type === 'childList') m.addedNodes.forEach(walk);
      else if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doEl(m.target);
    }
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  apply();
})();
