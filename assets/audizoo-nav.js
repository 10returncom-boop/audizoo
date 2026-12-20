/* ============================================================
   audizoo nav — 導覽資料驅動層
   ------------------------------------------------------------
   要新增站台／調整導覽，只要改下面的 AUDIZOO_NAV：
   - stations 陣列多一筆 → megamenu 自動分欄、sidebar 自動長出來
   - 不動任何 HTML 結構、不動任何 slug 路徑
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 唯一資料來源（可系統延展） ---------- */
  var AUDIZOO_NAV = {
    brand: 'audizoo 音樂動物園',
    tagline: '用玩、用看、用找，重新愛上音樂',
    explore: [
      { label: '怎麼玩', href: 'audizoo_ways', desc: '三種入園方式' },
      { label: '音樂之旅', href: 'audizoo_journey', desc: '六站依序走完' },
      { label: 'BLOG 專欄', href: 'blog/', desc: '音樂裡的大小事' },
      { label: '關於動物園', href: 'audizoo_about', desc: '這是什麼樣的地方' },
      { label: '聯絡我們', href: 'audizoo_contact', desc: '合作與回饋' },
      { label: '網站地圖', href: 'audizoo_sites', desc: '全部站台索引' }
    ],
    /* 旗艦站：新增時直接往陣列加，選單欄位自動重算 */
    stations: [
      { no: '01', label: '曾侯乙編鐘', href: 'zeng-hou-yi-bells/', desc: '兩千五百年前的禮樂之聲' },
      { no: '02', label: '音樂家都很怪', href: 'EccentricMusicians/', desc: '200 位音樂家的真實怪癖' },
      { no: '03', label: '音樂就是數學', href: 'MusicMath/', desc: '音符化作幾何與序列' },
      { no: '04', label: '音樂遊戲場', href: 'MusicGames20/', desc: '節奏、聽辨與反應力' },
      { no: '05', label: '用音訊找音樂家', href: 'ComposerId/', desc: '聲紋辨識作曲家' },
      { no: '06', label: '音樂製作實驗室', href: 'MusicProdLab/', desc: '60 合 1 的聲音工廠' }
    ],
    feature: {
      kicker: 'FLAGSHIP JOURNEY',
      title: '用耳朵去冒險',
      desc: '從青銅編鐘的第一聲，走到聲紋辨識的最後一站。六座旗艦站串成一條完整路線。',
      href: 'audizoo_journey',
      cta: '展開音樂之旅'
    },
    /* 麵包屑對照：路徑片段 → 顯示名稱（未列到的會自動用資料夾名） */
    crumbMap: {
      'audizoo_ways': '怎麼玩',
      'audizoo_journey': '音樂之旅',
      'audizoo_about': '關於動物園',
      'audizoo_contact': '聯絡我們',
      'audizoo_sites': '網站地圖',
      'blog': 'BLOG 專欄',
      'zeng-hou-yi-bells': '曾侯乙編鐘',
      'EccentricMusicians': '音樂家都很怪',
      'MusicMath': '音樂就是數學',
      'MusicGames20': '音樂遊戲場',
      'ComposerId': '用音訊找音樂家',
      'MusicProdLab': '音樂製作實驗室',
      'shop': '商店'
    }
  };
  window.AUDIZOO_NAV = AUDIZOO_NAV;

  /* 自動推導站台根目錄前綴：由 header 品牌連結反推（根目錄 '' / 子目錄 '../'） */
  var base = '';
  (function () {
    /* 子站（多層目錄）用 <body data-base="/"> 直接指定站台根，優先於自動推導 */
    var db = document.body && document.body.getAttribute('data-base');
    if (db !== null) { base = db; return; }
    var b = document.querySelector('.topbar .brand') || document.querySelector('.side-head .brand');
    var hr = b && b.getAttribute('href');
    if (hr && hr.indexOf('audizoo_') > 0) base = hr.split('audizoo_')[0];
    else if (hr && hr.indexOf('../') === 0) base = '../';
  })();
  function url(href) {
    if (!href) return base || './';
    if (/^(https?:|mailto:|#|\/)/.test(href)) return href;
    return base + href;
  }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  /* ---------- 0. 補齊 drop 容器（讓沒寫 drop 的頁面也能用 megamenu） ---------- */
  var CARET = '<svg class="caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  function ensureDrop() {
    var nav = document.querySelector('.nav');
    if (!nav || nav.querySelector('.drop-menu')) return;
    var link = null;
    Array.prototype.forEach.call(nav.querySelectorAll('a'), function (a) {
      if (!link && /audizoo_journey/.test(a.getAttribute('href') || '')) link = a;
    });
    if (!link) return;
    var drop = el('div', 'drop');
    nav.insertBefore(drop, link);
    drop.appendChild(link);
    link.classList.add('drop-link');
    if (!link.querySelector('svg')) link.insertAdjacentHTML('beforeend', CARET);
    drop.appendChild(el('div', 'drop-menu'));
  }

  /* ---------- 0. 品牌列正規化（全站同一個 logo 與站名） ---------- */
  var LOGO_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 17V7a5 5 0 0 1 10 0v4"/><circle cx="8" cy="18" r="2"/><circle cx="18" cy="14" r="2"/></svg>';
  function normalizeBrand() {
    var b = document.querySelector('.topbar .brand');
    if (!b || b.dataset.azBrand === '1') return;
    b.innerHTML = '<span class="logo">' + LOGO_SVG + '</span><span>' + AUDIZOO_NAV.brand + '</span>';
    b.dataset.azBrand = '1';
  }

  /* ---------- 0a. 頂部主選單：一律由資料重建（全站一致、可系統延展） ---------- */
  function buildTopNav() {
    var nav = document.querySelector('.topbar .nav') || document.querySelector('.nav');
    if (!nav || nav.dataset.azNav === '1') return;
    var btns = Array.prototype.slice.call(nav.querySelectorAll('button'));
    nav.innerHTML = '';

    var E = AUDIZOO_NAV.explore;
    function plain(it, label) {
      var a = el('a', null, label || it.label);
      a.href = url(it.href);
      return a;
    }
    /* 左：怎麼玩 */
    if (E[0]) nav.appendChild(plain(E[0]));
    /* 中：音樂之旅（megamenu 容器） */
    if (E[1]) {
      var drop = el('div', 'drop');
      var link = el('a', 'drop-link', E[1].label + CARET);
      link.href = url(E[1].href);
      drop.appendChild(link);
      drop.appendChild(el('div', 'drop-menu'));
      nav.appendChild(drop);
    }
    /* 右：BLOG、聯絡 */
    if (E[2]) nav.appendChild(plain(E[2]));
    if (E[4]) nav.appendChild(plain(E[4], '聯絡'));

    btns.forEach(function (b) { nav.appendChild(b); });
    nav.dataset.azNav = '1';
  }

  /* ---------- 0b. Footer：整塊由資料重建（可系統延展） ---------- */
  function buildFoot() {
    var foot = document.querySelector('footer');
    if (!foot || foot.dataset.azFoot === '1') return;
    function col(title, items) {
      var d = el('div', null, '<h4>' + title + '</h4>');
      items.forEach(function (it) {
        var a = el('a', null, it.label);
        a.href = url(it.href);
        d.appendChild(a);
      });
      return d;
    }
    var cols = el('div', 'foot-cols');
    cols.appendChild(col('六座互動站', AUDIZOO_NAV.stations.map(function (s) {
      return { label: s.label, href: s.href };
    })));
    cols.appendChild(col('逛園區', AUDIZOO_NAV.explore.slice(0, 3).concat([
      { label: '網站地圖', href: 'audizoo_sites' }
    ]).map(function (it) {
      return { label: it.label, href: it.href };
    })));
    cols.appendChild(col('關於', [
      { label: '關於動物園', href: 'audizoo_about' },
      { label: '聯絡我們', href: 'audizoo_contact' },
      { label: '10return.com@gmail.com', href: 'mailto:10return.com@gmail.com' }
    ]));

    var brand = el('div', 'foot-brand',
      '<a class="brand" href="' + url('') + '"><span class="logo">' + LOGO_SVG + '</span><span>' + AUDIZOO_NAV.brand + '</span></a>' +
      '<p>' + AUDIZOO_NAV.tagline + '。六座互動站，一條可以走完的音樂探險路線。</p>');

    var top = el('div', 'foot-top');
    top.appendChild(brand);
    top.appendChild(cols);

    var bottom = el('div', 'foot-bottom',
      '<span>© 2026 audizoo 音樂動物園 · 全站靜態頁面，不含任何訪客追蹤碼</span>' +
      '<span class="credit">規劃 | 設計 | 開發：<b>舒安境工作室</b> · Line 331.today · 0968-222201</span>');

    var inner = el('div', 'foot-in');
    inner.appendChild(top);
    inner.appendChild(bottom);

    foot.innerHTML = '';
    foot.appendChild(inner);
    foot.dataset.azFoot = '1';
  }

  /* ---------- 1. Megamenu ---------- */
  function buildMega() {
    var menu = document.querySelector('.nav .drop-menu');
    if (!menu || menu.dataset.azMega === '1') return;
    var stationCols = Math.max(1, Math.min(3, Math.ceil(AUDIZOO_NAV.stations.length / 3)));
    var perCol = Math.ceil(AUDIZOO_NAV.stations.length / stationCols);

    var mega = el('div', 'mega');
    mega.setAttribute('role', 'menu');

    /* 第一欄：園區導覽 */
    var c1 = el('div', 'mega-col');
    c1.appendChild(el('h6', null, '逛園區<span>EXPLORE</span>'));
    AUDIZOO_NAV.explore.slice(0, 3).forEach(function (it) {
      var a = el('a', null, '<b>' + it.label + '</b>' + (it.desc ? '<i>' + it.desc + '</i>' : ''));
      a.href = url(it.href);
      c1.appendChild(a);
    });
    mega.appendChild(c1);

    /* 旗艦站：自動分欄 */
    for (var i = 0; i < stationCols; i++) {
      var part = AUDIZOO_NAV.stations.slice(i * perCol, (i + 1) * perCol);
      if (!part.length) continue;
      var col = el('div', 'mega-col');
      col.appendChild(el('h6', null, '旗艦站<span>' + part[0].no + '–' + part[part.length - 1].no + '</span>'));
      part.forEach(function (s) {
        var a = el('a', null, '<b>' + s.no + '　' + s.label + '</b><i>' + s.desc + '</i>');
        a.href = url(s.href);
        col.appendChild(a);
      });
      mega.appendChild(col);
    }

    /* 次要連結：面板底欄 */
    var foot = el('div', 'mega-foot');
    AUDIZOO_NAV.explore.slice(3).forEach(function (it) {
      var a = el('a', null, it.label);
      a.href = url(it.href);
      foot.appendChild(a);
    });
    mega.appendChild(foot);

    /* 精選卡 */
    var f = AUDIZOO_NAV.feature;
    var feat = el('div', 'mega-feature');
    feat.innerHTML =
      '<div><div class="mf-k">' + f.kicker + '</div>' +
      '<div class="mf-t">' + f.title + '</div>' +
      '<div class="mf-d">' + f.desc + '</div></div>' +
      '<a class="mf-a" href="' + url(f.href) + '">' + f.cta + ARROW + '</a>';
    mega.appendChild(feat);

    menu.innerHTML = '';
    menu.appendChild(mega);
    menu.dataset.azMega = '1';
  }

  /* ---------- 2. Sidebar ---------- */
  function buildSide() {
    var nav = document.querySelector('.side-nav');
    if (!nav || nav.dataset.azSide === '1') return;
    var html = '';
    AUDIZOO_NAV.explore.slice(0, 3).forEach(function (it) {
      html += '<a href="' + url(it.href) + '">' + it.label + '</a>';
    });
    html += '<div class="side-group"><span class="side-group-title">音樂之旅 · 六站</span>';
    AUDIZOO_NAV.stations.forEach(function (s) {
      html += '<a href="' + url(s.href) + '">' + s.no + '　' + s.label + '</a>';
    });
    html += '</div>';
    AUDIZOO_NAV.explore.slice(3).forEach(function (it) {
      html += '<a href="' + url(it.href) + '">' + it.label + '</a>';
    });
    nav.innerHTML = html;
    nav.dataset.azSide = '1';
  }

  /* ---------- 3. 現在位置高亮 ---------- */
  function markActive() {
    var path = location.pathname.replace(/index\.html$/, '');
    document.querySelectorAll('.nav a, .side-nav a, .mega-col a').forEach(function (a) {
      var hr = a.getAttribute('href') || '';
      var clean = hr.replace(/^(\.\.\/|\.\/|\/)+/, '').replace(/index\.html$/, '');
      if (!clean || clean === '' || clean === '/') return;
      if (path.indexOf(clean) >= 0) {
        a.classList.add('on');
        a.setAttribute('aria-current', 'page');
      }
    });
  }

  /* ---------- 4. 鍵盤可用性：Esc 關閉 mega ---------- */
  function escClose() {
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var menu = document.querySelector('.nav .drop-menu');
      if (menu) menu.style.visibility = 'hidden';
      setTimeout(function () { if (menu) menu.style.visibility = ''; }, 260);
    });
  }

  /* ---------- 5. 本機預覽補丁（file:// 不支援無副檔名 pretty URL） ---------- */
  function fileFallback() {
    if (location.protocol !== 'file:') return;
    function fix(href) {
      if (!href) return href;
      if (/^(#|https?:|mailto:|tel:|javascript:|data:|\/\/)/i.test(href)) return href;
      var m = href.match(/^([^?#]*)([\s\S]*)$/);
      var path = m[1] || '', rest = m[2] || '';
      if (!path) return href;
      if (/\/$/.test(path)) return path + 'index.html' + rest;
      var seg = path.split('/').pop();
      if (seg.indexOf('.') === -1) return path + '.html' + rest;
      return href;
    }
    var as = document.querySelectorAll('a[href]');
    for (var i = 0; i < as.length; i++) {
      var raw = as[i].getAttribute('href');
      var fixed = fix(raw);
      if (fixed !== raw) as[i].setAttribute('href', fixed);
    }
  }

  function init() {
    normalizeBrand();
    buildTopNav();
    buildFoot();
    ensureDrop();
    buildMega();
    buildSide();
    markActive();
    escClose();
    fileFallback();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
